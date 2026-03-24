// ── categoryStorage.ts ──────────────────────────────────────────────────────
// Per-project-type categories and items with localStorage persistence.
// Key: "qm_categories"
// ---------------------------------------------------------------------------

import { WORK_CATEGORIES, PRICE_DATABASE, PROJECT_TYPES } from "@/data/mockData";

export interface CategoryItem {
  id: string;
  categoryId: string;
  projectType: string;
  name: string;
  nameEn: string;
  unit: string;
  lowPrice: number;
  midPrice: number;
  highPrice: number;
  lastUpdated: string;
  updatedBy: string;
}

export interface Category {
  id: string;
  projectType: string;
  name: string;
  nameEn: string;
  order: number;
}

export interface CategoryStore {
  _version: number;
  projectTypes: string[];
  categories: Category[];
  items: CategoryItem[];
}

const STORAGE_KEY = "qm_categories";
const CURRENT_VERSION = 1;

function buildDefaultStore(): CategoryStore {
  const categories: Category[] = [];
  const items: CategoryItem[] = [];

  PROJECT_TYPES.forEach((pt: string) => {
    WORK_CATEGORIES.forEach((cat, idx) => {
      categories.push({
        id: `${pt}__${cat.id}`,
        projectType: pt,
        name: cat.name,
        nameEn: cat.nameEn,
        order: idx + 1,
      });
      // Seed items only for 辦公室 from PRICE_DATABASE
      if (pt === "辦公室") {
        PRICE_DATABASE.filter((p) => p.categoryId === cat.id).forEach((p) => {
          items.push({
            ...p,
            id: `${pt}__${p.id}`,
            categoryId: `${pt}__${cat.id}`,
            projectType: pt,
          });
        });
      }
    });
  });

  return {
    _version: CURRENT_VERSION,
    projectTypes: [...PROJECT_TYPES],
    categories,
    items,
  };
}

let _cache: CategoryStore | null = null;

export function loadCategoryStore(): CategoryStore {
  if (_cache) return _cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      _cache = JSON.parse(raw) as CategoryStore;
      return _cache;
    }
  } catch {
    /* ignore */
  }
  _cache = buildDefaultStore();
  saveCategoryStore(_cache);
  return _cache;
}

export function saveCategoryStore(store: CategoryStore): void {
  _cache = store;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...store, _version: CURRENT_VERSION }));
}

export function invalidateCache(): void {
  _cache = null;
}

// ── Pure helpers (take store as argument, return new store) ──────────────────

export function getCategoriesForType(store: CategoryStore, projectType: string): Category[] {
  return store.categories
    .filter((c) => c.projectType === projectType)
    .sort((a, b) => a.order - b.order);
}

export function getItemsForCategory(store: CategoryStore, categoryId: string): CategoryItem[] {
  return store.items.filter((i) => i.categoryId === categoryId);
}

export function addProjectType(store: CategoryStore, name: string): CategoryStore {
  if (store.projectTypes.includes(name)) return store;
  const newCats: Category[] = WORK_CATEGORIES.map((cat, idx) => ({
    id: `${name}__${cat.id}`,
    projectType: name,
    name: cat.name,
    nameEn: cat.nameEn,
    order: idx + 1,
  }));
  return {
    ...store,
    projectTypes: [...store.projectTypes, name],
    categories: [...store.categories, ...newCats],
  };
}

export function renameProjectType(store: CategoryStore, oldName: string, newName: string): CategoryStore {
  if (!store.projectTypes.includes(oldName)) return store;
  return {
    ...store,
    projectTypes: store.projectTypes.map((pt) => (pt === oldName ? newName : pt)),
    categories: store.categories.map((c) =>
      c.projectType === oldName
        ? { ...c, projectType: newName, id: c.id.replace(`${oldName}__`, `${newName}__`) }
        : c
    ),
    items: store.items.map((i) =>
      i.projectType === oldName
        ? {
            ...i,
            projectType: newName,
            id: i.id.replace(`${oldName}__`, `${newName}__`),
            categoryId: i.categoryId.replace(`${oldName}__`, `${newName}__`),
          }
        : i
    ),
  };
}

export function deleteProjectType(store: CategoryStore, name: string): CategoryStore {
  return {
    ...store,
    projectTypes: store.projectTypes.filter((pt) => pt !== name),
    categories: store.categories.filter((c) => c.projectType !== name),
    items: store.items.filter((i) => i.projectType !== name),
  };
}

export function addCategory(
  store: CategoryStore,
  projectType: string,
  name: string,
  nameEn: string
): CategoryStore {
  const existing = getCategoriesForType(store, projectType);
  const newCat: Category = {
    id: `${projectType}__custom_${Date.now()}`,
    projectType,
    name,
    nameEn,
    order: existing.length + 1,
  };
  return { ...store, categories: [...store.categories, newCat] };
}

export function renameCategory(
  store: CategoryStore,
  categoryId: string,
  name: string,
  nameEn: string
): CategoryStore {
  return {
    ...store,
    categories: store.categories.map((c) =>
      c.id === categoryId ? { ...c, name, nameEn } : c
    ),
  };
}

export function deleteCategory(store: CategoryStore, categoryId: string): CategoryStore {
  return {
    ...store,
    categories: store.categories.filter((c) => c.id !== categoryId),
    items: store.items.filter((i) => i.categoryId !== categoryId),
  };
}

export function addItem(
  store: CategoryStore,
  item: Omit<CategoryItem, "id" | "lastUpdated" | "updatedBy">
): CategoryStore {
  const newItem: CategoryItem = {
    ...item,
    id: `${item.projectType}__item_${Date.now()}`,
    lastUpdated: new Date().toISOString().split("T")[0],
    updatedBy: "Admin",
  };
  return { ...store, items: [...store.items, newItem] };
}

export function updateItem(
  store: CategoryStore,
  id: string,
  patch: Partial<CategoryItem>
): CategoryStore {
  return {
    ...store,
    items: store.items.map((i) =>
      i.id === id
        ? {
            ...i,
            ...patch,
            lastUpdated: new Date().toISOString().split("T")[0],
            updatedBy: "Admin",
          }
        : i
    ),
  };
}

export function deleteItem(store: CategoryStore, id: string): CategoryStore {
  return { ...store, items: store.items.filter((i) => i.id !== id) };
}
