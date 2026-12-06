export const PUBLIC_SITE_ORIGIN = "https://consertodecamaboxaracaju.lovable.app";
export function publicPageUrl(path: string) {
  const safePath = path.startsWith("/") && !path.startsWith("//") ? path : "/";
  return new URL(safePath, PUBLIC_SITE_ORIGIN).href;
}
export const sharingText = (title: string, text: string, url: string) => [title, text, url].filter(Boolean).join("\n\n");
export function socialShareUrl(platform: "Facebook" | "Telegram" | "X" | "WhatsApp", url: string, text: string) {
  const u = encodeURIComponent(url), t = encodeURIComponent(text);
  if (platform === "Facebook") return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
  if (platform === "Telegram") return `https://t.me/share/url?url=${u}&text=${t}`;
  if (platform === "X") return `https://twitter.com/intent/tweet?url=${u}&text=${t}`;
  return `https://wa.me/?text=${encodeURIComponent(`${text}\n\n${url}`)}`;
}