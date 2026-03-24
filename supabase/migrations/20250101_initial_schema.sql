-- Project Types
CREATE TABLE IF NOT EXISTS project_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Work Categories (the 13 standard categories)
CREATE TABLE IF NOT EXISTS work_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_en TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Price Items (standard price database)
CREATE TABLE IF NOT EXISTS price_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES work_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_en TEXT,
  unit TEXT NOT NULL,
  low_price NUMERIC(12,2) DEFAULT 0,
  mid_price NUMERIC(12,2) DEFAULT 0,
  high_price NUMERIC(12,2) DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  updated_by TEXT DEFAULT 'Admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Suppliers
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Supplier Quotes (uploaded quote batches)
CREATE TABLE IF NOT EXISTS supplier_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  supplier_name TEXT NOT NULL,
  project_type TEXT,
  upload_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('confirmed', 'pending', 'review')),
  file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Supplier Quote Items (individual line items from each quote)
CREATE TABLE IF NOT EXISTS supplier_quote_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES supplier_quotes(id) ON DELETE CASCADE,
  price_item_id UUID REFERENCES price_items(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  unit TEXT,
  price NUMERIC(12,2),
  category TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Price Change Log (audit trail for inline edits)
CREATE TABLE IF NOT EXISTS price_change_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  price_item_id UUID NOT NULL REFERENCES price_items(id) ON DELETE CASCADE,
  field_changed TEXT NOT NULL CHECK (field_changed IN ('low_price', 'mid_price', 'high_price')),
  old_value NUMERIC(12,2),
  new_value NUMERIC(12,2),
  changed_by TEXT DEFAULT 'Admin',
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project Markup Settings
CREATE TABLE IF NOT EXISTS project_markup_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_type TEXT NOT NULL UNIQUE,
  markup_min NUMERIC(5,2) DEFAULT 15,
  markup_max NUMERIC(5,2) DEFAULT 30,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved Quotes (from Quick Quote Builder)
CREATE TABLE IF NOT EXISTS saved_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_name TEXT NOT NULL,
  project_type TEXT,
  price_tier TEXT DEFAULT 'mid' CHECK (price_tier IN ('low', 'mid', 'high')),
  total_cost NUMERIC(14,2),
  markup_pct NUMERIC(5,2),
  items JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Realtime on key tables
ALTER PUBLICATION supabase_realtime ADD TABLE price_items;
ALTER PUBLICATION supabase_realtime ADD TABLE supplier_quotes;
ALTER PUBLICATION supabase_realtime ADD TABLE saved_quotes;

-- Seed: Work Categories (13 standard)
INSERT INTO work_categories (name, name_en, sort_order) VALUES
  ('預備工作', 'Preparation Works', 1),
  ('清拆工程', 'Demolition Works', 2),
  ('間隔工程', 'Partition Works', 3),
  ('牆身飾面工程', 'Wall Finishing Works', 4),
  ('門裝工程', 'Door & Frame Works', 5),
  ('天花工程', 'Ceiling Works', 6),
  ('地板工程', 'Flooring Works', 7),
  ('訂製傢俱', 'Custom Furniture', 8),
  ('電力工程', 'Electrical Works', 9),
  ('水務工程', 'Plumbing Works', 10),
  ('網路工程', 'Network Works', 11),
  ('招牌/貼紙/窗簾', 'Signage/Stickers/Curtains', 12),
  ('冷氣工程', 'Air-Conditioning Works', 13)
ON CONFLICT DO NOTHING;

-- Seed: Project Types (42 types)
INSERT INTO project_types (name, sort_order) VALUES
  ('辦公室', 1), ('醫美診所', 2), ('餐廳', 3), ('零售店舖', 4),
  ('酒店大堂', 5), ('健身中心', 6), ('美容院', 7), ('牙科診所', 8),
  ('律師樓', 9), ('會計師樓', 10), ('銀行分行', 11), ('保險公司', 12),
  ('教育中心', 13), ('補習社', 14), ('幼稚園', 15), ('展覽廳', 16),
  ('畫廊', 17), ('咖啡廳', 18), ('酒吧/lounge', 19), ('日式餐廳', 20),
  ('西餐廳', 21), ('火鍋店', 22), ('甜品店', 23), ('烘焙店', 24),
  ('藥房', 25), ('便利店', 26), ('時裝店', 27), ('珠寶店', 28),
  ('電子產品店', 29), ('書店', 30), ('花店', 31), ('寵物店', 32),
  ('攝影工作室', 33), ('錄音室', 34), ('瑜伽/普拉提', 35), ('游泳學校', 36),
  ('桌球室', 37), ('網吧', 38), ('共享工作空間', 39), ('政府辦公室', 40),
  ('非牟利機構', 41), ('廟宇/宗教場所', 42)
ON CONFLICT DO NOTHING;

-- Seed: Price Items (populate from mock data)
WITH cats AS (SELECT id, name FROM work_categories)
INSERT INTO price_items (category_id, name, name_en, unit, low_price, mid_price, high_price, updated_by, last_updated)
SELECT c.id, v.name, v.name_en, v.unit, v.low_price, v.mid_price, v.high_price, v.updated_by, v.last_updated::TIMESTAMPTZ
FROM cats c
JOIN (VALUES
  ('預備工作', '地盤圍板及保護', 'Site Hoarding & Protection', '項', 8000, 12000, 18000, 'Admin', '2025-01-15'),
  ('預備工作', '廢料處理', 'Debris Disposal', '項', 3000, 5000, 8000, 'Admin', '2025-01-15'),
  ('預備工作', '升降機保護', 'Lift Protection', '項', 1500, 2500, 4000, 'PM Lee', '2025-01-10'),
  ('清拆工程', '拆除現有間隔牆', 'Demolish Existing Partition', 'sq.ft.', 18, 25, 38, 'Admin', '2025-01-12'),
  ('清拆工程', '拆除天花板', 'Demolish Ceiling', 'sq.ft.', 12, 18, 28, 'Admin', '2025-01-12'),
  ('清拆工程', '拆除地板', 'Demolish Floor', 'sq.ft.', 8, 15, 22, 'PM Chan', '2025-01-08'),
  ('清拆工程', '拆除門窗', 'Demolish Doors & Windows', '扇', 300, 500, 800, 'PM Chan', '2025-01-08'),
  ('間隔工程', '石膏板間隔 75mm', 'Gypsum Board Partition 75mm', 'sq.ft.', 55, 65, 100, 'Admin', '2025-01-14'),
  ('間隔工程', '石膏板間隔 100mm', 'Gypsum Board Partition 100mm', 'sq.ft.', 60, 70, 115, 'Admin', '2025-01-14'),
  ('間隔工程', '玻璃間隔 (框架)', 'Glass Partition (Framed)', 'sq.ft.', 120, 160, 250, 'PM Lee', '2025-01-11'),
  ('間隔工程', '玻璃間隔 (無框)', 'Glass Partition (Frameless)', 'sq.ft.', 180, 240, 380, 'PM Lee', '2025-01-11'),
  ('間隔工程', '磚牆間隔', 'Brick Partition Wall', 'sq.ft.', 80, 110, 160, 'Admin', '2025-01-09'),
  ('天花工程', '石膏板假天花連油漆', 'Gypsum Board False Ceiling with Paint', 'sq.ft.', 35, 42, 95, 'Admin', '2025-01-15'),
  ('天花工程', '礦棉板天花', 'Mineral Fibre Ceiling Tile', 'sq.ft.', 28, 38, 60, 'PM Chan', '2025-01-13'),
  ('天花工程', '鋁扣板天花', 'Aluminium Strip Ceiling', 'sq.ft.', 45, 60, 95, 'PM Chan', '2025-01-13'),
  ('天花工程', '造型天花', 'Feature Ceiling Design', 'sq.ft.', 80, 120, 220, 'Admin', '2025-01-10'),
  ('地板工程', '地磚 (600x600)', 'Floor Tiles (600x600)', 'sq.ft.', 38, 55, 90, 'Admin', '2025-01-14'),
  ('地板工程', '木地板 (SPC)', 'SPC Vinyl Flooring', 'sq.ft.', 30, 45, 75, 'Admin', '2025-01-14'),
  ('地板工程', '木地板 (實木)', 'Solid Wood Flooring', 'sq.ft.', 65, 95, 180, 'PM Lee', '2025-01-10'),
  ('地板工程', '地氈', 'Carpet Tile', 'sq.ft.', 18, 28, 55, 'PM Lee', '2025-01-10'),
  ('地板工程', '環氧樹脂地板', 'Epoxy Flooring', 'sq.ft.', 25, 38, 65, 'Admin', '2025-01-08'),
  ('電力工程', '全場配電、燈具', 'Full Electrical & Lighting', '全場', 185000, 220000, 450000, 'Admin', '2025-01-15'),
  ('電力工程', 'LED筒燈 (供應及安裝)', 'LED Downlight (Supply & Install)', '個', 280, 380, 650, 'PM Chan', '2025-01-12'),
  ('電力工程', '電源插座', 'Power Socket', '個', 180, 250, 420, 'PM Chan', '2025-01-12'),
  ('電力工程', '電制箱', 'Distribution Board', '個', 3500, 5000, 8500, 'Admin', '2025-01-09'),
  ('冷氣工程', '壁掛式冷氣 (1.5匹)', 'Wall Mounted AC (1.5HP)', '台', 6500, 8500, 14000, 'Admin', '2025-01-15'),
  ('冷氣工程', '天花嵌入式冷氣 (2匹)', 'Ceiling Cassette AC (2HP)', '台', 9500, 13000, 22000, 'Admin', '2025-01-14'),
  ('冷氣工程', 'VRV系統', 'VRV System', '全場', 120000, 180000, 320000, 'PM Lee', '2025-01-11')
) AS v(cat_name, name, name_en, unit, low_price, mid_price, high_price, updated_by, last_updated)
ON c.name = v.cat_name;
