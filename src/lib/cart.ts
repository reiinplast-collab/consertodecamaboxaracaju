import { formatPrice, productPath, type Buyer, type Product } from "./products";

export const CART_SESSION_KEY = "rp-catalog-cart";
export type CartItem = { id: string; quantity: number };
export type CartLine = { product: Product; quantity: number; subtotalCents: number };
export const priceCents = (price: number) => Math.round(price * 100);

export function changeCartQuantity(items: CartItem[], id: string, quantity: number): CartItem[] {
  if (!Number.isSafeInteger(quantity) || quantity < 0) return items;
  const remaining = items.filter((item) => item.id !== id);
  if (quantity === 0) return remaining;
  const existing = items.findIndex((item) => item.id === id);
  if (existing < 0) return [...remaining, { id, quantity }];
  return items.map((item) => item.id === id ? { id, quantity } : item);
}

export function readCart(): CartItem[] {
  try {
    const items: unknown = JSON.parse(sessionStorage.getItem(CART_SESSION_KEY) || "[]");
    if (!Array.isArray(items)) return [];
    const seen = new Set<string>();
    return items.filter((item): item is CartItem => {
      if (!item || typeof item.id !== "string" || !Number.isSafeInteger(item.quantity) || item.quantity <= 0 || seen.has(item.id)) return false;
      seen.add(item.id); return true;
    });
  } catch { return []; }
}

export function cartLines(items: CartItem[], products: Product[]): CartLine[] {
  return items.flatMap((item) => {
    const product = products.find((product) => product.id === item.id);
    return product ? [{ product, quantity: item.quantity, subtotalCents: priceCents(product.price) * item.quantity }] : [];
  });
}
export const cartTotalCents = (lines: CartLine[]) => lines.reduce((total, line) => total + line.subtotalCents, 0);

export function cartPurchaseUrl(lines: CartLine[], buyer: Buyer, origin: string) {
  const message = [
    "Gostaria de comprar esses produtos solicito mais informações",
    "",
    ...lines.flatMap(({ product, quantity, subtotalCents }) => [
      `${product.category === "hospital" ? "Serviço hospitalar" : "Produto"}: ${product.title}`,
      ...(product.description ? [`Descrição: ${product.description}`] : []),
      `Quantidade: ${quantity}`,
      `Valor unitário: ${formatPrice(product.price)}`,
      `Subtotal: ${formatPrice(subtotalCents / 100)}`,
      `Referência: ${product.id}`,
      `Link: ${origin}${productPath(product)}`,
      "",
    ]),
    `Valor total: ${formatPrice(cartTotalCents(lines) / 100)}`,
    "",
    `Nome: ${buyer.full_name}`,
    `Telefone cadastrado: ${buyer.phone}`,
    `Bairro: ${buyer.neighborhood}`,
    `Cidade: ${buyer.city}`,
  ].join("\n");
  return `https://wa.me/5579988392252?text=${encodeURIComponent(message)}`;
}