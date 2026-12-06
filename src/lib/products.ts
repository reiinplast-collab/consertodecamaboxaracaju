import type { Tables } from "@/integrations/supabase/types";

export type Product = Tables<"products">;
export function productImages(product: Pick<Product, "image_path" | "image_paths">) {
  return [...new Set([...(product.image_path ? [product.image_path] : []), ...product.image_paths])];
}
export type CatalogCategory = "products" | "hospital";
export type Buyer = { full_name: string; phone: string; neighborhood: string; city: string };
export const PRODUCT_SLOTS = Array.from({ length: 10 }, (_, index) => index + 1);
export function catalogSlots(products: Pick<Product, "slot">[]) {
  return [...new Set([...PRODUCT_SLOTS, ...products.map((product) => product.slot)])].sort((a, b) => a - b);
}
export function nextProductSlot(products: Pick<Product, "slot">[]) {
  return Math.max(10, ...products.map((product) => product.slot)) + 1;
}
export const catalogPath = (category: CatalogCategory) => category === "hospital" ? "/manutencao-hospitalar" : "/produtos";
export const productPath = (product: Pick<Product, "id" | "category">) => `${catalogPath(product.category === "hospital" ? "hospital" : "products")}/${product.id}`;
export const BUYER_SESSION_KEY = "rp-purchase-contact";
export const formatPrice = (price: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(price);

export function validBuyer(buyer: Buyer) {
  return buyer.full_name.trim().split(/\s+/).length >= 2 && /^\d{10,11}$/.test(buyer.phone.replace(/\D/g, "")) && !!buyer.neighborhood.trim() && !!buyer.city.trim();
}

export function readBuyer(): Buyer | null {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(BUYER_SESSION_KEY) || "null");
    if (!parsed || ![parsed.full_name, parsed.phone, parsed.neighborhood, parsed.city].every((value) => typeof value === "string")) return null;
    return validBuyer(parsed) ? parsed : null;
  } catch { return null; }
}

export function purchaseUrl(product: Pick<Product, "title" | "price" | "id">, buyer: Buyer, origin: string) {
  const message = [
    "Quero saber mais sobre esse produto",
    `Produto: ${product.title}`,
    `Preço: ${formatPrice(product.price)}`,
    `Referência: ${product.id}`,
    `Link: ${origin}/produtos#produto-${product.id}`,
    "",
    `Nome: ${buyer.full_name}`,
    `Telefone cadastrado: ${buyer.phone}`,
    `Bairro: ${buyer.neighborhood}`,
    `Cidade: ${buyer.city}`,
  ].join("\n");
  return `https://wa.me/5579988392252?text=${encodeURIComponent(message)}`;
}

export async function loadProducts(category: CatalogCategory | "all" = "products") {
  const [{ supabase }, { getSignedImageUrl }] = await Promise.all([import("@/integrations/supabase/client"), import("@/lib/site-content")]);
  let query = supabase.from("products").select("*").order("slot");
  if (category !== "all") query = query.eq("category", category);
  const { data, error } = await query;
  if (error) throw error;
  const products = data ?? [];
  const paths = [...new Set(products.flatMap(productImages))];
  const images = Object.fromEntries(await Promise.all(paths.map(async (path) => [path, await getSignedImageUrl("site-images", path)] as const))) as Record<string, string | null>;
  const urls = Object.fromEntries(products.map((product) => [product.id, images[productImages(product)[0]] ?? null])) as Record<string, string | null>;
  return { products, urls, images };
}