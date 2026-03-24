import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Extract text from a PDF by scanning for readable text streams.
 * No external API needed — works for text-based PDFs.
 */
function extractTextFromPDFBytes(bytes: Uint8Array): string {
  const decoder = new TextDecoder("latin1");
  const raw = decoder.decode(bytes);

  const lines: string[] = [];

  // Extract text from PDF BT...ET blocks (standard PDF text objects)
  const btEtRegex = /BT([\s\S]*?)ET/g;
  let match: RegExpExecArray | null;
  while ((match = btEtRegex.exec(raw)) !== null) {
    const block = match[1];
    // Tj and ' operators
    const tjRegex = /\(([^)]*)\)\s*(?:Tj|'|")/g;
    let tjMatch: RegExpExecArray | null;
    while ((tjMatch = tjRegex.exec(block)) !== null) {
      const text = decodePDFString(tjMatch[1]);
      if (text.trim().length > 0) lines.push(text.trim());
    }
    // TJ array format: [(text) num (text) num ...]
    const tjArrayRegex = /\[([^\]]*)\]\s*TJ/g;
    let tjArrMatch: RegExpExecArray | null;
    while ((tjArrMatch = tjArrayRegex.exec(block)) !== null) {
      const arr = tjArrMatch[1];
      const strRegex = /\(([^)]*)\)/g;
      let strMatch: RegExpExecArray | null;
      const parts: string[] = [];
      while ((strMatch = strRegex.exec(arr)) !== null) {
        const t = decodePDFString(strMatch[1]);
        if (t.trim().length > 0) parts.push(t);
      }
      if (parts.length > 0) lines.push(parts.join(" ").trim());
    }
  }

  // Fallback: extract all printable sequences longer than 3 chars
  if (lines.length === 0) {
    const asciiRegex = /[ -~]{3,}/g;
    let aMatch: RegExpExecArray | null;
    while ((aMatch = asciiRegex.exec(raw)) !== null) {
      const t = aMatch[0].trim();
      if (t.length >= 3 && !t.startsWith("%") && !t.startsWith("/") && !t.startsWith("<<")) {
        lines.push(t);
      }
    }
  }

  // Deduplicate consecutive identical lines
  const deduped: string[] = [];
  for (const l of lines) {
    if (deduped.length === 0 || deduped[deduped.length - 1] !== l) {
      deduped.push(l);
    }
  }

  return deduped.join("\n");
}

function decodePDFString(s: string): string {
  return s
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}

function extractTextFromCSV(bytes: Uint8Array): string {
  const decoder = new TextDecoder("utf-8");
  return decoder.decode(bytes);
}

const WORK_CATEGORIES = [
  { id: "1", name: "預備工作", keywords: ["地盤", "圍板", "保護", "廢料", "清理", "運走", "準備", "site", "hoarding", "protection", "debris", "disposal"] },
  { id: "2", name: "拆除工程", keywords: ["拆", "demolish", "remove", "removal", "knock", "破壞"] },
  { id: "3", name: "間隔工程", keywords: ["間隔", "partition", "隔牆", "gypsum", "石膏板", "玻璃間隔", "glass partition"] },
  { id: "4", name: "門窗工程", keywords: ["門", "窗", "door", "window", "frame", "框", "hinges"] },
  { id: "5", name: "油漆工程", keywords: ["油漆", "paint", "塗", "emulsion", "乳膠漆", "牆身漆"] },
  { id: "6", name: "天花工程", keywords: ["天花", "ceiling", "假天花", "false ceiling", "board ceiling"] },
  { id: "7", name: "地板工程", keywords: ["地板", "地磚", "floor", "tile", "木地板", "vinyl", "spc", "carpet", "地氈"] },
  { id: "8", name: "木工傢俬", keywords: ["木工", "傢俬", "joinery", "furniture", "cabinet", "櫃", "counter", "檯", "shelf", "書架"] },
  { id: "9", name: "電力工程", keywords: ["電", "electric", "power", "light", "燈", "插座", "socket", "switch", "掣", "wiring", "電線"] },
  { id: "10", name: "水喉工程", keywords: ["水", "plumb", "pipe", "tap", "龍頭", "toilet", "廁所", "bathroom", "sink"] },
  { id: "11", name: "消防工程", keywords: ["消防", "fire", "sprinkler", "smoke", "detector", "alarm"] },
  { id: "12", name: "機電工程", keywords: ["機電", "mechanical", "electrical", "fan", "vent", "exhaust", "抽氣", "通風"] },
  { id: "13", name: "冷氣工程", keywords: ["冷氣", "air", "con", "ac", "aircon", "vrv", "fccu", "split", "cassette", "duct"] },
];

function matchCategory(text: string): string {
  const lower = text.toLowerCase();
  let bestMatch = "8";
  let bestScore = 0;
  for (const cat of WORK_CATEGORIES) {
    const score = cat.keywords.filter(k => lower.includes(k)).length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = cat.id;
    }
  }
  return bestMatch;
}

function parseLineItems(rawText: string): Array<{
  originalName: string;
  unit: string;
  price: number;
  quantity: number;
}> {
  const lines = rawText.split(/\n|\r\n/).map(l => l.trim()).filter(l => l.length > 2);
  const items: Array<{ originalName: string; unit: string; price: number; quantity: number }> = [];
  
  const units = ['sq.ft.', 'sqft', 'sq ft', 'm2', '平方尺', '呎', '個', '項', '台', '組', '套', '條', '張', '塊', '支', '對', '位', '批', '式', 'pc', 'pcs', 'set', 'no.', 'nos', 'lot'];
  
  for (const line of lines) {
    if (line.length < 4 || line.match(/^[-=_*#]{3,}/)) continue;
    if (line.match(/^(total|合計|小計|grand|subtotal|amount|金額)/i)) continue;
    
    const pricePattern = /[\$HK]*\s*([0-9,]+(?:\.[0-9]{1,2})?)\s*$/;
    const priceMatch = line.match(pricePattern);
    if (!priceMatch) continue;
    
    const price = parseFloat(priceMatch[1].replace(/,/g, ''));
    if (isNaN(price) || price <= 0 || price > 10000000) continue;
    
    let foundUnit = '項';
    let foundQty = 1;
    
    for (const u of units) {
      const uPattern = new RegExp(`([0-9,]+(?:\\.[0-9]+)?)\\s*${u.replace('.', '\\.')}`, 'i');
      const uMatch = line.match(uPattern);
      if (uMatch) {
        foundQty = parseFloat(uMatch[1].replace(/,/g, '')) || 1;
        foundUnit = u === 'sqft' || u === 'sq ft' ? 'sq.ft.' : u;
        break;
      }
    }
    
    const namePart = line
      .replace(pricePattern, '')
      .replace(new RegExp(`[0-9,]+(?:\\.[0-9]+)?\\s*(${units.join('|')})`, 'gi'), '')
      .replace(/[0-9,]+(?:\.[0-9]+)?/, '')
      .trim();
    
    if (namePart.length >= 2 && namePart.length <= 100) {
      items.push({ originalName: namePart, unit: foundUnit, price, quantity: foundQty });
    }
  }
  
  return items;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders, status: 200 });
  }

  try {
    const contentType = req.headers.get('content-type') || '';
    
    if (!contentType.includes('multipart/form-data') && !contentType.includes('application/octet-stream') && !contentType.includes('application/pdf')) {
      return new Response(
        JSON.stringify({ error: 'Please send a file via multipart/form-data' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    let fileBytes: Uint8Array;
    let fileName = 'quote.pdf';
    let detectedMediaType = 'application/pdf';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      if (!file) {
        return new Response(
          JSON.stringify({ error: 'No file provided' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        );
      }
      fileName = file.name;
      const arrayBuf = await file.arrayBuffer();
      fileBytes = new Uint8Array(arrayBuf);

      const ext = fileName.toLowerCase().split('.').pop();
      if (file.type && file.type !== 'application/octet-stream') {
        detectedMediaType = file.type;
      } else if (ext === 'pdf') {
        detectedMediaType = 'application/pdf';
      } else if (ext === 'xlsx' || ext === 'xls') {
        detectedMediaType = 'spreadsheet';
      } else if (ext === 'csv') {
        detectedMediaType = 'text/csv';
      }
    } else {
      const arrayBuf = await req.arrayBuffer();
      fileBytes = new Uint8Array(arrayBuf);
    }

    // Extract text locally — no external API required
    let rawText = '';
    if (detectedMediaType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
      rawText = extractTextFromPDFBytes(fileBytes);
    } else if (detectedMediaType === 'text/csv' || fileName.toLowerCase().endsWith('.csv')) {
      rawText = extractTextFromCSV(fileBytes);
    } else {
      // Generic fallback: try UTF-8 decode
      rawText = extractTextFromCSV(fileBytes);
    }

    const lineItems = parseLineItems(rawText);
    
    const parsedItems = lineItems.map((item, i) => {
      const catId = matchCategory(item.originalName);
      return {
        id: `p-${Date.now()}-${i}`,
        originalName: item.originalName,
        name: item.originalName,
        nameEn: '',
        unit: item.unit,
        price: item.price,
        quantity: item.quantity,
        categoryId: catId,
        matchedDbId: null,
        matchConfidence: 'medium' as const,
        isEditing: false,
        confirmed: false,
      };
    });

    return new Response(
      JSON.stringify({
        success: true,
        fileName,
        itemCount: parsedItems.length,
        rawTextLength: rawText.length,
        rawText: rawText,
        rawTextSample: rawText.slice(0, 800),
        items: parsedItems,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message, stack: error.stack }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
