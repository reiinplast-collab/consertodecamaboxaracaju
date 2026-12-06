import { expect, test } from "bun:test";
import { publicPageUrl, sharingText, socialShareUrl } from "../src/lib/sharing";
test("compartilha um endereço público e não o endereço temporário da prévia", () => {
  expect(publicPageUrl("/produtos/123")).toBe("https://consertodecamaboxaracaju.lovable.app/produtos/123");
});
test("inclui texto e link ao compartilhar pelo WhatsApp", () => {
  const url = new URL(socialShareUrl("WhatsApp", publicPageUrl("/produtos/123"), "Cama box\nR$ 100,00"));
  expect(url.searchParams.get("text")).toBe("Cama box\nR$ 100,00\n\nhttps://consertodecamaboxaracaju.lovable.app/produtos/123");
  expect(sharingText("Cama box", "Reformada", "https://rp.example")).toBe("Cama box\n\nReformada\n\nhttps://rp.example");
});