import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

export type WorkCategory = Database["public"]["Tables"]["work_categories"]["Row"];
export type PriceItem = Database["public"]["Tables"]["price_items"]["Row"];
export type ProjectType = Database["public"]["Tables"]["project_types"]["Row"];
export type SupplierQuote = Database["public"]["Tables"]["supplier_quotes"]["Row"];
export type SupplierQuoteItem = Database["public"]["Tables"]["supplier_quote_items"]["Row"];
export type SavedQuote = Database["public"]["Tables"]["saved_quotes"]["Row"];
export type PriceChangeLog = Database["public"]["Tables"]["price_change_log"]["Row"];
export type ProjectMarkupSetting = Database["public"]["Tables"]["project_markup_settings"]["Row"];
export type Supplier = Database["public"]["Tables"]["suppliers"]["Row"];
