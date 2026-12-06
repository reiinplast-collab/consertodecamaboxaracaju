import { describe, expect, test } from "bun:test";
import { normalizeServiceVideos, nextVideoSlot, SERVICE_VIDEO_SLOTS } from "../src/lib/service-videos";

describe("Vídeos de serviços", () => {
  test("oferece cinco espaços iniciais", () => {
    expect(SERVICE_VIDEO_SLOTS).toEqual([1, 2, 3, 4, 5]);
    expect(normalizeServiceVideos([]).map((video) => video.slot)).toEqual([1, 2, 3, 4, 5]);
  });
  test("permite adicionar e preservar vídeos além dos cinco iniciais", () => {
    const videos = normalizeServiceVideos([{ slot: 6, title: "Novo serviço", path: "novo.mp4" }]);
    expect(videos).toHaveLength(6);
    expect(videos[5].path).toBe("novo.mp4");
    expect(nextVideoSlot(videos)).toBe(7);
  });
  test("edição preserva o vídeo no espaço correspondente", () => {
    const videos = normalizeServiceVideos([{ slot: 3, title: "Reforma", path: "reforma.mp4" }]);
    expect(videos[2]).toEqual({ slot: 3, title: "Reforma", path: "reforma.mp4" });
    expect(videos[0].path).toBeNull();
  });
});