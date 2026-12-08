import { expect, test } from "bun:test";
import { postImages } from "../src/lib/posts";

test("mantém a imagem de capa e mostra as demais somente na página da postagem", () => {
  const images = postImages({ image_url: "posts/capa.jpg", image_paths: ["posts/capa.jpg", "posts/detalhe.jpg", "posts/resultado.jpg"] });
  expect(images).toEqual(["posts/capa.jpg", "posts/detalhe.jpg", "posts/resultado.jpg"]);
  expect(images[0]).toBe("posts/capa.jpg");
});

test("recupera a galeria mesmo quando a capa antiga não foi preenchida", () => {
  expect(postImages({ image_url: null, image_paths: ["posts/foto.jpg"] })).toEqual(["posts/foto.jpg"]);
});
