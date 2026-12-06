import { describe, expect, test } from "bun:test";
import { cartLines, cartTotalCents, cartPurchaseUrl, changeCartQuantity } from "../src/lib/cart";
import type { Product } from "../src/lib/products";

const buyer = { full_name: "Cliente Teste", phone: "79912345678", neighborhood: "Centro", city: "Aracaju" };
const products: Product[] = [
  { id: "cama", title: "Cama box", price: 100.10, description: "Cama casal", category: "products", slot: 1, image_path: null, image_paths: [], updated_at: "2026-12-05" },
  { id: "maca", title: "Reforma de maca", price: 250.25, description: "Reforma hospitalar", category: "hospital", slot: 1, image_path: null, image_paths: [], updated_at: "2026-12-05" },
];
describe("Carrinho de produtos e serviços", () => {
  test("acumula os itens e quantidades escolhidos", () => {
    const items = changeCartQuantity(changeCartQuantity([], "cama", 1), "cama", 2);
    expect(items).toEqual([{ id: "cama", quantity: 2 }]);
    expect(changeCartQuantity(items, "maca", 1)).toHaveLength(2);
  });
  test("soma os subtotais e o valor total sem erro de arredondamento", () => {
    const lines = cartLines([{ id: "cama", quantity: 2 }, { id: "maca", quantity: 1 }], products);
    expect(lines[0].subtotalCents).toBe(20020);
    expect(cartTotalCents(lines)).toBe(45045);
  });
  test("remove um item selecionado", () => {
    expect(changeCartQuantity([{ id: "cama", quantity: 2 }], "cama", 0)).toEqual([]);
  });
  test("não envia itens excluídos e usa o preço atual do catálogo", () => {
    const lines = cartLines([{ id: "excluido", quantity: 1 }, { id: "cama", quantity: 1 }], [{ ...products[0], price: 120 }]);
    expect(lines).toHaveLength(1);
    expect(cartTotalCents(lines)).toBe(12000);
  });
  test("envia a frase solicitada para o WhatsApp do site", () => {
    const lines = cartLines([{ id: "cama", quantity: 2 }, { id: "maca", quantity: 1 }], products);
    const url = new URL(cartPurchaseUrl(lines, buyer, "https://rp.example"));
    expect(url.pathname).toBe("/5579988392252");
    const text = url.searchParams.get("text") ?? "";
    expect(text.split("\n")[0]).toBe("Gostaria de comprar esses produtos solicito mais informações");
    expect(text).toContain("Produto: Cama box");
    expect(text).toContain("Serviço hospitalar: Reforma de maca");
    expect(text).toContain("Quantidade: 2");
    expect(text.replace(/\u00a0/g, " ")).toContain("Valor total: R$ 450,45");
    expect(text).toContain("Nome: Cliente Teste");
    expect(text).toContain("Telefone cadastrado: 79912345678");
    expect(text).toContain("Bairro: Centro");
    expect(text).toContain("Cidade: Aracaju");
    expect(text).toContain("https://rp.example/manutencao-hospitalar/maca");
  });
});