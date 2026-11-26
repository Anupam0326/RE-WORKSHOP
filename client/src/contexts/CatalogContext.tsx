/**
 * Live catalogue from Supabase with an instant first paint:
 * 1) last good copy from localStorage, else the bundled PDF catalogue; 2) fresh data from the database.
 * The public site always reads anonymously, so products hidden by the admin never leak to shoppers.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fallbackCategories, fallbackProducts, legacyCategorySlugs, type Category, type Product } from "@/data/catalog";
import type { SiteMedia } from "@/data/media";
import { rest } from "@/lib/supabase";
import { readOrigin } from "@/data/grainTrack";

type Status = "fallback" | "cached" | "live" | "error";
type CatalogData = { categories: Category[]; products: Product[]; media: Record<string, SiteMedia>; copy: Record<string, string> };
type CatalogValue = CatalogData & {
  status: Status;
  featured: Product[];
  getProduct: (slug?: string) => Product | undefined;
  getCategory: (slug?: string) => Category | undefined;
  getMedia: (key: string) => SiteMedia | undefined;
  getCopy: (key: string, fallback?: string) => string;
  refresh: () => Promise<void>;
};

const CACHE_KEY = "rw-catalog-v2";
const CatalogContext = createContext<CatalogValue | null>(null);

type CategoryRow = { id: string; slug: string; name: string; short_name: string; eyebrow: string; description: string };
type ProductRow = {
  id: string;
  slug: string;
  name: string;
  group_label: string;
  pack_size: string;
  price_inr: number | string | null;
  availability_note: string | null;
  description: string;
  details: string[] | null;
  featured: boolean;
  category: { slug: string } | null;
  origin: unknown;
  product_images: { url: string; url_small: string | null; sort_order: number }[] | null;
};
type MediaRow = { key: string; url: string; url_small: string | null; alt: string; caption: string };
type CopyRow = { key: string; value: string };

/** Site photos are optional: if they can't be loaded the slots simply show their defaults. */
async function fetchMedia(): Promise<Record<string, SiteMedia>> {
  try {
    const rows = await rest<MediaRow[]>("site_media?select=key,url,url_small,alt,caption", { anonymous: true });
    return Object.fromEntries(rows.map((row) => [row.key, { key: row.key, url: row.url, urlSmall: row.url_small, alt: row.alt, caption: row.caption }]));
  } catch {
    return {};
  }
}

/** Website copy is optional: if empty or unreached the site falls back to brand.ts. */
async function fetchCopy(): Promise<Record<string, string>> {
  try {
    const rows = await rest<CopyRow[]>("site_copy?select=key,value", { anonymous: true });
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  } catch {
    return {};
  }
}

export async function fetchCatalog(): Promise<CatalogData> {
  const [categoryRows, productRows, media, copy] = await Promise.all([
    rest<CategoryRow[]>("categories?select=id,slug,name,short_name,eyebrow,description&order=sort_order.asc,name.asc", { anonymous: true }),
    rest<ProductRow[]>(
      "products?select=id,slug,name,group_label,pack_size,price_inr,availability_note,description,details,featured,origin,category:categories(slug),product_images(url,url_small,sort_order)&is_active=eq.true&order=sort_order.asc,name.asc",
      { anonymous: true },
    ),
    fetchMedia(),
    fetchCopy(),
  ]);
  const categories: Category[] = categoryRows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name || row.name,
    eyebrow: row.eyebrow,
    description: row.description,
  }));
  const categoryOrder = new Map(categories.map((category, index) => [category.slug, index]));
  const products: Product[] = productRows
    .filter((row) => row.category)
    .map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      categorySlug: row.category!.slug,
      group: row.group_label,
      packSize: row.pack_size,
      priceInr: row.price_inr == null || row.price_inr === "" ? null : Number(row.price_inr),
      availabilityNote: row.availability_note ?? "",
      description: row.description ?? "",
      details: row.details ?? [],
      featured: row.featured,
      origin: readOrigin(row.origin),
      images: (row.product_images ?? [])
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => ({ url: image.url, urlSmall: image.url_small })),
    }))
    .sort((a, b) => (categoryOrder.get(a.categorySlug) ?? 99) - (categoryOrder.get(b.categorySlug) ?? 99));
  // The storefront never shows a shelf without products (e.g. the emptied Millet Noodles & Pasta shelf, kept in the
  // database until it is removed in /admin). The admin loads its own full list, so it still sees and manages it.
  const stocked = categories.filter((category) => products.some((product) => product.categorySlug === category.slug));
  return { categories: stocked, products, media, copy };
}

function readCache(): CatalogData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CatalogData;
    return Array.isArray(parsed.products) && Array.isArray(parsed.categories)
      ? { ...parsed, media: parsed.media ?? {}, copy: parsed.copy ?? {} }
      : null;
  } catch {
    return null;
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ data: CatalogData; status: Status }>(() => {
    const cached = typeof window !== "undefined" ? readCache() : null;
    return cached
      ? { data: cached, status: "cached" }
      : { data: { categories: fallbackCategories, products: fallbackProducts, media: {}, copy: {} }, status: "fallback" };
  });

  const refresh = useCallback(async () => {
    try {
      const data = await fetchCatalog();
      setState({ data, status: "live" });
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {
        /* storage full or unavailable */
      }
    } catch {
      setState((current) => ({ ...current, status: current.status === "live" ? "live" : "error" }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<CatalogValue>(() => {
    const { categories, products, media, copy } = state.data;
    const bySlug = new Map(products.map((product) => [product.slug, product]));
    return {
      ...state.data,
      status: state.status,
      featured: products.filter((product) => product.featured),
      getProduct: (slug) => (slug ? bySlug.get(slug) : undefined),
      getCategory: (slug) => {
        if (!slug) return undefined;
        return categories.find((category) => category.slug === slug) ?? categories.find((category) => category.slug === legacyCategorySlugs[slug]);
      },
      getMedia: (key) => media[key],
      getCopy: (key, fallback) => (copy[key]?.trim() || fallback || ""),
      refresh,
    };
  }, [state, refresh]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error("useCatalog must be used within CatalogProvider");
  return context;
}

/** Convenience hook to get dynamic text from Supabase with a fallback to code */
export function useCopy(key: string, fallback?: string): string {
  const { getCopy } = useCatalog();
  return getCopy(key, fallback);
}
