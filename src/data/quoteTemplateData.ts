// Quote template data based on the BW Interiors PDF sample

export interface QuoteLineItem {
  id: string;
  itemCode: string;
  description: string;
  unitPrice: number;
  qty: number;
  unit: string;
  total: number;
  isOptional?: boolean;
  isTBC?: boolean;
  isFree?: boolean;
  note?: string;
}

export interface QuoteSection {
  id: string;
  title: string;
  titleEn?: string;
  isOptional: boolean;
  isExpanded: boolean;
  items: QuoteLineItem[];
}

export interface QuoteCompanyInfo {
  name: string;
  nameCn?: string;
  address: string;
  tel: string;
  attn: string;
  logo?: string;
}

export interface QuoteProjectInfo {
  quoteNumber: string;
  date: string;
  projectManager: string;
  pmTel: string;
  projectAddress: string;
  projectTitle: string;
  projectSubtitle: string;
}

export interface QuoteDiscount {
  type: "percentage" | "fixed";
  label: string;
  value: number;
}

export interface QuoteTerms {
  id: string;
  title: string;
  content: string;
}

export interface PaymentSchedule {
  id: string;
  description: string;
  percentage: number;
  amount: number;
}

export interface FullQuote {
  companyInfo: QuoteCompanyInfo;
  clientInfo: QuoteCompanyInfo;
  projectInfo: QuoteProjectInfo;
  sections: QuoteSection[];
  discount: QuoteDiscount | null;
  terms: QuoteTerms[];
  paymentSchedule: PaymentSchedule[];
}

// Default template based on the BW Interiors PDF
export const DEFAULT_COMPANY_INFO: QuoteCompanyInfo = {
  name: "BW Interiors",
  nameCn: "Brand Story Asia Limited",
  address: "",
  tel: "6930 1185",
  attn: "",
};

export const DEFAULT_CLIENT_INFO: QuoteCompanyInfo = {
  name: "CR15G - Tung Lee Joint Venture",
  address: "Unit 605, 6/F., Unit 09-18, 10/F., One North, 8 Hong Yip Street, Yuen Long District, New Territories",
  tel: "6335 8900",
  attn: "Galadys Wong",
};

export const DEFAULT_PROJECT_INFO: QuoteProjectInfo = {
  quoteNumber: "QMC20250328_V3",
  date: new Date().toISOString().split("T")[0],
  projectManager: "Maggie Chan",
  pmTel: "6930 1185",
  projectAddress: "Unit 605, 6/F., Unit 09-18, 10/F., One North, 8 Hong Yip Street, Yuen Long District, New Territories",
  projectTitle: "Office build budget estimation V3",
  projectSubtitle: "San Tin Technopole Phase 1 Stage 1 (West)",
};

let _uid = 100;
const uid = () => String(++_uid);

export const TEMPLATE_SECTIONS: QuoteSection[] = [
  {
    id: "sec-prep",
    title: "預備工作",
    titleEn: "Preparation",
    isOptional: false,
    isExpanded: true,
    items: [
      { id: uid(), itemCode: "a", description: "Design fee, including floor plan, electricity plan and combined ceiling plan", unitPrice: 10000, qty: 1, unit: "job", total: 10000 },
      { id: uid(), itemCode: "b", description: "Public Liability (sum insured HK 10,000,000) & Employees' Compensation insurance", unitPrice: 18000, qty: 1, unit: "job", total: 18000 },
      { id: uid(), itemCode: "c", description: "Public area protection - as request by management office", unitPrice: 8000, qty: 1, unit: "job", total: 8000 },
      { id: uid(), itemCode: "d", description: "Setting out", unitPrice: 6000, qty: 1, unit: "job", total: 6000 },
      { id: uid(), itemCode: "e", description: "Debris removal and waste during construction period", unitPrice: 9000, qty: 1, unit: "job", total: 9000 },
      { id: uid(), itemCode: "f", description: "Temporary electricity and lighting set-up during construction period", unitPrice: 5000, qty: 1, unit: "job", total: 5000 },
      { id: uid(), itemCode: "g", description: "General pre-handover cleaning", unitPrice: 9000, qty: 1, unit: "job", total: 9000 },
      { id: uid(), itemCode: "h", description: "Weekly on-site meeting / administration Support", unitPrice: 0, qty: 1, unit: "job", total: 0, isFree: true },
      { id: uid(), itemCode: "i", description: "NSC Project Coordination Fee 10% (including MVAC, Fire Service, P&D, Main Cable)", unitPrice: 0, qty: 1, unit: "job", total: 0, isFree: true },
      { id: uid(), itemCode: "j", description: "VOC removal", unitPrice: 0, qty: 1, unit: "job", total: 0, isTBC: true },
      { id: uid(), itemCode: "k", description: "Apply energy efficiency index (for 10/F office over 5000sqft)", unitPrice: 0, qty: 1, unit: "job", total: 0, isTBC: true },
    ],
  },
  {
    id: "sec-1",
    title: "Section 1 (10/F office) - 5500sqft",
    titleEn: "Main Office Fit-out",
    isOptional: false,
    isExpanded: true,
    items: [
      { id: uid(), itemCode: "a", description: "Partition Wall (75mm thickness with rock wool) - till false ceiling 3100mmH", unitPrice: 390, qty: 600, unit: "m2", total: 234000 },
      { id: uid(), itemCode: "b", description: "Apply wall paint on new partition wall (not for existing wall)", unitPrice: 180, qty: 1200, unit: "m2", total: 216000 },
      { id: uid(), itemCode: "c", description: "800x2200 Door c/w Key Lock", unitPrice: 8500, qty: 16, unit: "nr", total: 136000 },
      { id: uid(), itemCode: "d", description: "Carpet Tile (Install only, material offer by management office)", unitPrice: 130, qty: 700, unit: "m2", total: 91000 },
      { id: uid(), itemCode: "e", description: "Blinds to all Window", unitPrice: 35000, qty: 1, unit: "Sum", total: 35000 },
      { id: uid(), itemCode: "f", description: "Reception Counter (1500-1800mmW)", unitPrice: 19000, qty: 1, unit: "Sum", total: 19000 },
      { id: uid(), itemCode: "g", description: "Sliding Door (double)", unitPrice: 13500, qty: 1, unit: "nr", total: 13500, note: "if change foldable sliding door - extra cost $4000" },
      { id: uid(), itemCode: "h", description: "Pantry: Double Sink", unitPrice: 1800, qty: 2, unit: "nr", total: 3600 },
      { id: uid(), itemCode: "i", description: "Pantry: Faucet", unitPrice: 1000, qty: 2, unit: "nr", total: 2000 },
      { id: uid(), itemCode: "j", description: "Pantry: Connect Water Pipe and Drain Pipe", unitPrice: 5500, qty: 1, unit: "Sum", total: 5500 },
      { id: uid(), itemCode: "k", description: "Pantry: Counter top c/w Cabinet (6000mmW) - Low cabinet only", unitPrice: 45000, qty: 1, unit: "Sum", total: 45000 },
      { id: uid(), itemCode: "l", description: "Lay Ducting (incl. Power Plug and Socket for Internet)", unitPrice: 280, qty: 140, unit: "nr", total: 39200 },
      { id: uid(), itemCode: "m", description: "Data line cabling", unitPrice: 650, qty: 140, unit: "nr", total: 91000 },
      { id: uid(), itemCode: "n", description: "Wiring from Meter Box to Socket Plug (single socket)", unitPrice: 850, qty: 140, unit: "nr", total: 119000 },
      { id: uid(), itemCode: "o", description: "MCB (100M, TPN) with WR1 certificate", unitPrice: 18000, qty: 1, unit: "nr", total: 18000 },
      { id: uid(), itemCode: "p", description: "Provide cement base, apply water proof material and testing for pantry sink area", unitPrice: 8000, qty: 1, unit: "nr", total: 8000 },
      { id: uid(), itemCode: "q", description: "Movable partition in meeting room (5840mmW*2200mmH)", unitPrice: 38000, qty: 1, unit: "nr", total: 38000 },
      { id: uid(), itemCode: "r", description: "Movable partition in manager room (4500mmW*2200mmH)", unitPrice: 28000, qty: 1, unit: "nr", total: 28000 },
      { id: uid(), itemCode: "s", description: "LAN conduit and cabling in meeting room", unitPrice: 1500, qty: 2, unit: "nr", total: 3000 },
      { id: uid(), itemCode: "t", description: "HDMI conduit and cabling in meeting room", unitPrice: 1800, qty: 2, unit: "nr", total: 3600 },
      { id: uid(), itemCode: "u", description: "Single socket for cleaning machine", unitPrice: 850, qty: 4, unit: "nr", total: 3400 },
      { id: uid(), itemCode: "v", description: "Flooring skirting", unitPrice: 35000, qty: 1, unit: "Sum", total: 35000 },
      { id: uid(), itemCode: "w", description: "Lighting switch", unitPrice: 850, qty: 25, unit: "nr", total: 21250 },
      { id: uid(), itemCode: "x", description: "Lighting panel reconnection", unitPrice: 15000, qty: 1, unit: "Sum", total: 15000 },
      { id: uid(), itemCode: "y", description: "Access control machine at main entrance (fingerprint, face and password)", unitPrice: 5000, qty: 1, unit: "nr", total: 5000 },
      { id: uid(), itemCode: "z", description: "Provide powerpoint for fire services equipment", unitPrice: 600, qty: 15, unit: "nr", total: 9000 },
      { id: uid(), itemCode: "z1", description: "Provide powerpoint for air conditioning equipment", unitPrice: 800, qty: 12, unit: "nr", total: 9600 },
      { id: uid(), itemCode: "z2", description: "Provide pantry water pump", unitPrice: 25000, qty: 1, unit: "nr", total: 25000 },
      { id: uid(), itemCode: "z3", description: "Provide trunking for electricity and LAN cabling", unitPrice: 15000, qty: 1, unit: "nr", total: 15000 },
      { id: uid(), itemCode: "z4", description: "Apply electricity bill from CLP", unitPrice: 5000, qty: 1, unit: "Sum", total: 5000 },
    ],
  },
  {
    id: "sec-2",
    title: "Section 2 (6/F office) - 600 sqft",
    titleEn: "Secondary Office",
    isOptional: true,
    isExpanded: true,
    items: [
      { id: uid(), itemCode: "a", description: "Partition Wall (75mm thickness with rock wool) - till false ceiling 3100mmH", unitPrice: 390, qty: 50, unit: "m2", total: 19500 },
      { id: uid(), itemCode: "b", description: "Apply wall paint on new partition wall (not for existing wall)", unitPrice: 180, qty: 100, unit: "m2", total: 18000 },
      { id: uid(), itemCode: "c", description: "800x2200 Door C/w Key Lock", unitPrice: 8500, qty: 1, unit: "nr", total: 8500 },
      { id: uid(), itemCode: "d", description: "Carpet Tile (Install only, material offer by management office)", unitPrice: 130, qty: 80, unit: "m2", total: 10400 },
      { id: uid(), itemCode: "e", description: "Blinds to all Window", unitPrice: 10000, qty: 1, unit: "Sum", total: 10000 },
      { id: uid(), itemCode: "f", description: "Lay Ducting (incl. Power Plug and Socket for Internet)", unitPrice: 280, qty: 20, unit: "nr", total: 5600 },
      { id: uid(), itemCode: "g", description: "Data line cabling", unitPrice: 650, qty: 20, unit: "nr", total: 13000 },
      { id: uid(), itemCode: "h", description: "Wiring from Meter Box to Socket Plug", unitPrice: 850, qty: 20, unit: "nr", total: 17000 },
      { id: uid(), itemCode: "i", description: "Flooring skirting", unitPrice: 5000, qty: 1, unit: "Sum", total: 5000 },
      { id: uid(), itemCode: "j", description: "Lighting switch", unitPrice: 850, qty: 3, unit: "nr", total: 2550 },
    ],
  },
  {
    id: "sec-other",
    title: "其他費用",
    titleEn: "Other Costs",
    isOptional: true,
    isExpanded: true,
    items: [
      { id: uid(), itemCode: "3.1", description: "Air conditioning modification cost", unitPrice: 150000, qty: 1, unit: "sum", total: 150000 },
      { id: uid(), itemCode: "3.2a", description: "Server room - Daikin 2hp wall-mounted split type unit (Model: FTKD50)", unitPrice: 42800, qty: 1, unit: "sum", total: 42800 },
      { id: uid(), itemCode: "3.2b", description: "Panasonic silent exhaust fan, air duct connection and power supply connection", unitPrice: 17500, qty: 1, unit: "sum", total: 17500 },
      { id: uid(), itemCode: "3.4", description: "NSC Fire Services modification cost", unitPrice: 0, qty: 1, unit: "sum", total: 0, isTBC: true, note: "by NSC" },
      { id: uid(), itemCode: "3.5", description: "NSC Plumbing and drainage cost (for public area)", unitPrice: 0, qty: 1, unit: "sum", total: 0, isTBC: true, note: "by NSC" },
    ],
  },
];

export const DEFAULT_TERMS: QuoteTerms[] = [
  {
    id: "t-1",
    title: "工程期",
    content: "Preparation works: prepare construction and fitting out diagrams, and submit to the building management office (\"BMO\") for approval within 12-21 days.\n\nDismantle period: generally 5-7 days (calculated based on the BMO's notification of the permit for decoration).\n\nConstruction period: 30-40 days (working hours: 9 am-5pm, excluding Sundays and public holidays) upon the receipt of the BMO's approval on all fitting out diagrams.\n\nFurniture production: 30 days upon confirmation of furniture drawings and the use of materials."
  },
  {
    id: "t-2",
    title: "Project Acceptance and Disclaimers",
    content: "Construction period is subject to ALL design drawings, fitting out diagrams and material schedules being approved fully and entirely by the Client and its authorized and appointed persons.\n\nBrand Story Asia Limited will not be responsible for any losses incurred and arisen from the delay of the construction period directly or indirectly caused by:\n\n(i) BMO and/or the Client cannot approve any shop drawings within 14 days upon submission.\n(ii) Any change of design and material used by the Client after commencement of work.\n(iii) Any variation order (V.O.) or additional order (A.O.) after commencement of the construction period.\n(iv) Project delays caused by any factors of other contractors.\n(v) Any delays resulting from the change of regulations and/or policies of any government authorities."
  },
  {
    id: "t-3",
    title: "Changes after commencement",
    content: "Brand Story Asia Limited will charge an additional construction fee including, but not limited to night time work, in case the Client requires completion ahead of time.\n\nAll predictable additional costs will be quoted in advance.\n\nBefore the construction of the variation order (V.O.) or additional order (A.O.), Brand Story Asia Limited will submit a quotation to the client for confirmation."
  },
  {
    id: "t-4",
    title: "Completion and handover standard",
    content: "Brand Story Asia Limited' handover standard refers to the completion of major partitioning and finishing works, plumbing & drainage and electrical works, installation of mechanical ventilation and air-conditioning system and general cleaning work being done.\n\nDefects are not deemed as incompletion of work and shall be dealt with before and continues after handover date."
  },
  {
    id: "t-5",
    title: "Others",
    content: "Extra cost would be advised to client if any other additional order or variation order.\n\nOverdue payments are subject to an administrative fee of $500 per day.\n\nA delay in payment for more than 3 days will result in BW being unable to arrange for workers to begin work and order materials from the manufacturer."
  },
];

export const DEFAULT_PAYMENT_SCHEDULE: PaymentSchedule[] = [
  { id: "p-1", description: "1st payment: 25% of the total contract amount to be paid upon client's signing of the contract", percentage: 25, amount: 0 },
  { id: "p-2", description: "2nd payment: 70% of the total contract amount to be paid on the handover date", percentage: 70, amount: 0 },
  { id: "p-3", description: "Final payment: 5% of the total contract amount to be paid upon completion of defect rectification works", percentage: 5, amount: 0 },
];
