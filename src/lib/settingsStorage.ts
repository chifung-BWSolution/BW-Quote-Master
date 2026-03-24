// ── settingsStorage.ts ──────────────────────────────────────────────────────
// Central localStorage helper for QuoteMaster PMS settings.
// Key: "qm_settings"
// Structure is versioned so future backend migration is straightforward.
// ---------------------------------------------------------------------------

export interface CompanySettings {
  name: string;
  nameCn: string;
  address: string;
  tel: string;
  email: string;
  logoDataUrl: string; // base64 data URL or ""
}

export interface MarkupRow {
  label: string;
  min: number;
  max: number;
}

export interface TcTemplate {
  projectType: string;
  content: string;
}

export interface SystemSettings {
  ocrEngine: "google" | "aws" | "azure";
  spreadThreshold: number; // %
}

export interface Supplier {
  id: string;
  name: string;
  nameCn: string;
  contactPerson: string;
  phone: string;
  email: string;
  categories: string[]; // work category IDs they specialize in
  notes: string;
  createdAt: string;
}

export interface QmSettings {
  _version: number;
  company: CompanySettings;
  markup: MarkupRow[];
  system: SystemSettings;
  tcTemplates: TcTemplate[];
  suppliers: Supplier[];
}

const STORAGE_KEY = "qm_settings";
const CURRENT_VERSION = 1;

export const DEFAULT_SUPPLIERS: Supplier[] = [
  {
    id: "sup-1",
    name: "Kin Hing Engineering Ltd",
    nameCn: "建興工程有限公司",
    contactPerson: "陳生",
    phone: "9123 4567",
    email: "kh@example.hk",
    categories: ["3", "6", "9"],
    notes: "辦公室專項，交期穩定",
    createdAt: "2025-01-01",
  },
  {
    id: "sup-2",
    name: "Hong Tat Renovation",
    nameCn: "宏達裝修工程",
    contactPerson: "李先生",
    phone: "9234 5678",
    email: "ht@example.hk",
    categories: ["3", "7", "2"],
    notes: "報價較低，施工品質中等",
    createdAt: "2025-01-05",
  },
  {
    id: "sup-3",
    name: "Gold Horse Engineering",
    nameCn: "金馬工程公司",
    contactPerson: "黃小姐",
    phone: "9345 6789",
    email: "gm@example.hk",
    categories: ["9", "13", "10"],
    notes: "電氣及冷氣專門，報價稍高但質量好",
    createdAt: "2025-01-08",
  },
];

export const DEFAULT_SETTINGS: QmSettings = {
  _version: CURRENT_VERSION,
  company: {
    name: "BW Interiors",
    nameCn: "Brand Story Asia Limited",
    address: "",
    tel: "6930 1185",
    email: "",
    logoDataUrl: "",
  },
  markup: [
    { label: "辦公室", min: 15, max: 25 },
    { label: "醫美診所", min: 20, max: 35 },
    { label: "餐廳", min: 18, max: 30 },
    { label: "零售店舖", min: 15, max: 28 },
  ],
  system: {
    ocrEngine: "google",
    spreadThreshold: 40,
  },
  tcTemplates: [
    {
      projectType: "辦公室",
      content:
        "1. 報價有效期為30天。\n2. 確認報價後需繳付50%訂金。\n3. 工程完成後需繳付尾數50%。",
    },
    {
      projectType: "醫美診所",
      content:
        "1. 報價有效期為30天。\n2. 確認報價後需繳付50%訂金。\n3. 醫療級設備需額外報價。",
    },
    {
      projectType: "餐廳",
      content:
        "1. 報價有效期為14天。\n2. 廚房設備不包括在內。\n3. 確認報價後需繳付50%訂金。",
    },
  ],
  suppliers: DEFAULT_SUPPLIERS,
};

export function loadSettings(): QmSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<QmSettings>;
    // Merge with defaults to handle new fields added in future versions
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      company: { ...DEFAULT_SETTINGS.company, ...parsed.company },
      system: { ...DEFAULT_SETTINGS.system, ...parsed.system },
      markup: parsed.markup ?? DEFAULT_SETTINGS.markup,
      tcTemplates: parsed.tcTemplates ?? DEFAULT_SETTINGS.tcTemplates,
      suppliers: parsed.suppliers ?? DEFAULT_SETTINGS.suppliers,
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(settings: QmSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...settings, _version: CURRENT_VERSION }));
}

export function getCompanySettings(): CompanySettings {
  return loadSettings().company;
}

export function getSuppliers(): Supplier[] {
  return loadSettings().suppliers;
}

export function saveSuppliers(suppliers: Supplier[]): void {
  const settings = loadSettings();
  saveSettings({ ...settings, suppliers });
}
