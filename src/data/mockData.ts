export const PROJECT_TYPES = [
  "辦公室", "醫美診所", "餐廳", "零售店舖", "酒店大堂", "健身中心",
  "美容院", "牙科診所", "律師樓", "會計師樓", "銀行分行", "保險公司",
  "教育中心", "補習社", "幼稚園", "展覽廳", "畫廊", "咖啡廳",
  "酒吧/lounge", "日式餐廳", "西餐廳", "火鍋店", "甜品店", "烘焙店",
  "藥房", "便利店", "時裝店", "珠寶店", "電子產品店", "書店",
  "花店", "寵物店", "攝影工作室", "錄音室", "瑜伽/普拉提", "游泳學校",
  "桌球室", "網吧", "共享工作空間", "政府辦公室", "非牟利機構", "廟宇/宗教場所"
];

export const WORK_CATEGORIES = [
  { id: "1", name: "預備工作", nameEn: "Preparation Works" },
  { id: "2", name: "清拆工程", nameEn: "Demolition Works" },
  { id: "3", name: "間隔工程", nameEn: "Partition Works" },
  { id: "4", name: "牆身飾面工程", nameEn: "Wall Finishing Works" },
  { id: "5", name: "門裝工程", nameEn: "Door & Frame Works" },
  { id: "6", name: "天花工程", nameEn: "Ceiling Works" },
  { id: "7", name: "地板工程", nameEn: "Flooring Works" },
  { id: "8", name: "訂製傢俱", nameEn: "Custom Furniture" },
  { id: "9", name: "電力工程", nameEn: "Electrical Works" },
  { id: "10", name: "水務工程", nameEn: "Plumbing Works" },
  { id: "11", name: "網路工程", nameEn: "Network Works" },
  { id: "12", name: "招牌/貼紙/窗簾", nameEn: "Signage/Stickers/Curtains" },
  { id: "13", name: "冷氣工程", nameEn: "Air-Conditioning Works" },
];

export interface PriceItem {
  id: string;
  categoryId: string;
  name: string;
  nameEn: string;
  unit: string;
  lowPrice: number;
  midPrice: number;
  highPrice: number;
  lastUpdated: string;
  updatedBy: string;
}

export const PRICE_DATABASE: PriceItem[] = [
  // 預備工作
  { id: "1-1", categoryId: "1", name: "地盤圍板及保護", nameEn: "Site Hoarding & Protection", unit: "項", lowPrice: 8000, midPrice: 12000, highPrice: 18000, lastUpdated: "2025-01-15", updatedBy: "Admin" },
  { id: "1-2", categoryId: "1", name: "廢料處理", nameEn: "Debris Disposal", unit: "項", lowPrice: 3000, midPrice: 5000, highPrice: 8000, lastUpdated: "2025-01-15", updatedBy: "Admin" },
  { id: "1-3", categoryId: "1", name: "升降機保護", nameEn: "Lift Protection", unit: "項", lowPrice: 1500, midPrice: 2500, highPrice: 4000, lastUpdated: "2025-01-10", updatedBy: "PM Lee" },

  // 清拆工程
  { id: "2-1", categoryId: "2", name: "拆除現有間隔牆", nameEn: "Demolish Existing Partition", unit: "sq.ft.", lowPrice: 18, midPrice: 25, highPrice: 38, lastUpdated: "2025-01-12", updatedBy: "Admin" },
  { id: "2-2", categoryId: "2", name: "拆除天花板", nameEn: "Demolish Ceiling", unit: "sq.ft.", lowPrice: 12, midPrice: 18, highPrice: 28, lastUpdated: "2025-01-12", updatedBy: "Admin" },
  { id: "2-3", categoryId: "2", name: "拆除地板", nameEn: "Demolish Floor", unit: "sq.ft.", lowPrice: 8, midPrice: 15, highPrice: 22, lastUpdated: "2025-01-08", updatedBy: "PM Chan" },
  { id: "2-4", categoryId: "2", name: "拆除門窗", nameEn: "Demolish Doors & Windows", unit: "扇", lowPrice: 300, midPrice: 500, highPrice: 800, lastUpdated: "2025-01-08", updatedBy: "PM Chan" },

  // 間隔工程
  { id: "3-1", categoryId: "3", name: "石膏板間隔 75mm", nameEn: "Gypsum Board Partition 75mm", unit: "sq.ft.", lowPrice: 55, midPrice: 65, highPrice: 100, lastUpdated: "2025-01-14", updatedBy: "Admin" },
  { id: "3-2", categoryId: "3", name: "石膏板間隔 100mm", nameEn: "Gypsum Board Partition 100mm", unit: "sq.ft.", lowPrice: 60, midPrice: 70, highPrice: 115, lastUpdated: "2025-01-14", updatedBy: "Admin" },
  { id: "3-3", categoryId: "3", name: "玻璃間隔 (框架)", nameEn: "Glass Partition (Framed)", unit: "sq.ft.", lowPrice: 120, midPrice: 160, highPrice: 250, lastUpdated: "2025-01-11", updatedBy: "PM Lee" },
  { id: "3-4", categoryId: "3", name: "玻璃間隔 (無框)", nameEn: "Glass Partition (Frameless)", unit: "sq.ft.", lowPrice: 180, midPrice: 240, highPrice: 380, lastUpdated: "2025-01-11", updatedBy: "PM Lee" },
  { id: "3-5", categoryId: "3", name: "磚牆間隔", nameEn: "Brick Partition Wall", unit: "sq.ft.", lowPrice: 80, midPrice: 110, highPrice: 160, lastUpdated: "2025-01-09", updatedBy: "Admin" },

  // 天花工程
  { id: "6-1", categoryId: "6", name: "石膏板假天花連油漆", nameEn: "Gypsum Board False Ceiling with Paint", unit: "sq.ft.", lowPrice: 35, midPrice: 42, highPrice: 95, lastUpdated: "2025-01-15", updatedBy: "Admin" },
  { id: "6-2", categoryId: "6", name: "礦棉板天花", nameEn: "Mineral Fibre Ceiling Tile", unit: "sq.ft.", lowPrice: 28, midPrice: 38, highPrice: 60, lastUpdated: "2025-01-13", updatedBy: "PM Chan" },
  { id: "6-3", categoryId: "6", name: "鋁扣板天花", nameEn: "Aluminium Strip Ceiling", unit: "sq.ft.", lowPrice: 45, midPrice: 60, highPrice: 95, lastUpdated: "2025-01-13", updatedBy: "PM Chan" },
  { id: "6-4", categoryId: "6", name: "造型天花", nameEn: "Feature Ceiling Design", unit: "sq.ft.", lowPrice: 80, midPrice: 120, highPrice: 220, lastUpdated: "2025-01-10", updatedBy: "Admin" },

  // 地板工程
  { id: "7-1", categoryId: "7", name: "地磚 (600x600)", nameEn: "Floor Tiles (600x600)", unit: "sq.ft.", lowPrice: 38, midPrice: 55, highPrice: 90, lastUpdated: "2025-01-14", updatedBy: "Admin" },
  { id: "7-2", categoryId: "7", name: "木地板 (SPC)", nameEn: "SPC Vinyl Flooring", unit: "sq.ft.", lowPrice: 30, midPrice: 45, highPrice: 75, lastUpdated: "2025-01-14", updatedBy: "Admin" },
  { id: "7-3", categoryId: "7", name: "木地板 (實木)", nameEn: "Solid Wood Flooring", unit: "sq.ft.", lowPrice: 65, midPrice: 95, highPrice: 180, lastUpdated: "2025-01-10", updatedBy: "PM Lee" },
  { id: "7-4", categoryId: "7", name: "地氈", nameEn: "Carpet Tile", unit: "sq.ft.", lowPrice: 18, midPrice: 28, highPrice: 55, lastUpdated: "2025-01-10", updatedBy: "PM Lee" },
  { id: "7-5", categoryId: "7", name: "環氧樹脂地板", nameEn: "Epoxy Flooring", unit: "sq.ft.", lowPrice: 25, midPrice: 38, highPrice: 65, lastUpdated: "2025-01-08", updatedBy: "Admin" },

  // 電力工程
  { id: "9-1", categoryId: "9", name: "全場配電、燈具", nameEn: "Full Electrical & Lighting", unit: "全場", lowPrice: 185000, midPrice: 220000, highPrice: 450000, lastUpdated: "2025-01-15", updatedBy: "Admin" },
  { id: "9-2", categoryId: "9", name: "LED筒燈 (供應及安裝)", nameEn: "LED Downlight (Supply & Install)", unit: "個", lowPrice: 280, midPrice: 380, highPrice: 650, lastUpdated: "2025-01-12", updatedBy: "PM Chan" },
  { id: "9-3", categoryId: "9", name: "電源插座", nameEn: "Power Socket", unit: "個", lowPrice: 180, midPrice: 250, highPrice: 420, lastUpdated: "2025-01-12", updatedBy: "PM Chan" },
  { id: "9-4", categoryId: "9", name: "電制箱", nameEn: "Distribution Board", unit: "個", lowPrice: 3500, midPrice: 5000, highPrice: 8500, lastUpdated: "2025-01-09", updatedBy: "Admin" },

  // 冷氣工程
  { id: "13-1", categoryId: "13", name: "壁掛式冷氣 (1.5匹)", nameEn: "Wall Mounted AC (1.5HP)", unit: "台", lowPrice: 6500, midPrice: 8500, highPrice: 14000, lastUpdated: "2025-01-15", updatedBy: "Admin" },
  { id: "13-2", categoryId: "13", name: "天花嵌入式冷氣 (2匹)", nameEn: "Ceiling Cassette AC (2HP)", unit: "台", lowPrice: 9500, midPrice: 13000, highPrice: 22000, lastUpdated: "2025-01-14", updatedBy: "Admin" },
  { id: "13-3", categoryId: "13", name: "VRV系統", nameEn: "VRV System", unit: "全場", lowPrice: 120000, midPrice: 180000, highPrice: 320000, lastUpdated: "2025-01-11", updatedBy: "PM Lee" },
];

export interface SupplierQuote {
  id: string;
  supplier: string;
  projectType: string;
  uploadDate: string;
  status: "confirmed" | "pending" | "review";
  items: Array<{
    itemId: string;
    itemName: string;
    unit: string;
    price: number;
    category: string;
  }>;
}

export const SUPPLIER_QUOTES: SupplierQuote[] = [
  {
    id: "sq-1",
    supplier: "建興工程有限公司",
    projectType: "辦公室",
    uploadDate: "2025-01-14",
    status: "confirmed",
    items: [
      { itemId: "3-2", itemName: "石膏板間隔 100mm", unit: "sq.ft.", price: 62, category: "間隔工程" },
      { itemId: "6-1", itemName: "石膏板假天花連油漆", unit: "sq.ft.", price: 38, category: "天花工程" },
      { itemId: "9-1", itemName: "全場配電、燈具", unit: "全場", price: 195000, category: "電力工程" },
    ]
  },
  {
    id: "sq-2",
    supplier: "宏達裝修工程",
    projectType: "辦公室",
    uploadDate: "2025-01-13",
    status: "pending",
    items: [
      { itemId: "3-2", itemName: "石膏板間隔 100mm", unit: "sq.ft.", price: 58, category: "間隔工程" },
      { itemId: "6-1", itemName: "石膏板假天花連油漆", unit: "sq.ft.", price: 35, category: "天花工程" },
      { itemId: "9-1", itemName: "全場配電、燈具", unit: "全場", price: 185000, category: "電力工程" },
    ]
  },
  {
    id: "sq-3",
    supplier: "金馬工程公司",
    projectType: "辦公室",
    uploadDate: "2025-01-10",
    status: "review",
    items: [
      { itemId: "3-2", itemName: "石膏板間隔 100mm", unit: "sq.ft.", price: 75, category: "間隔工程" },
      { itemId: "6-1", itemName: "石膏板假天花連油漆", unit: "sq.ft.", price: 52, category: "天花工程" },
      { itemId: "9-1", itemName: "全場配電、燈具", unit: "全場", price: 260000, category: "電力工程" },
    ]
  },
];

export const KPI_DATA = {
  totalItems: 248,
  quotesThisMonth: 17,
  projectTypes: 42,
  pendingConfirmations: 8,
};
