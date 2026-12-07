import { useEffect, useState } from "react";
import { Copy, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FacebookIcon, InstagramIcon, TelegramIcon, WhatsAppIcon, XIcon } from "@/components/BrandIcons";
import { publicPageUrl, sharingText, socialShareUrl } from "@/lib/sharing";
import { toast } from "sonner";

type Props = { postId?: string; path?: string; title: string; text?: string; imageUrl?: string | null };
const ShareButton = ({ postId, path, title, text = "", imageUrl }: Props) => {
  const url = publicPageUrl(path ?? (postId ? `/post/${postId}` : "/#servicos"));
  const fullText = sharingText(title, text, url);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setFile(null);
    if (!imageUrl) return;
    const abort = new AbortController();
    fetch(imageUrl, { signal: abort.signal }).then(async (response) => {
      if (!response.ok) return;
      const blob = await response.blob();
      if (blob.type.startsWith("image/") && !abort.signal.aborted) setFile(new File([blob], `rp-servicos.${blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg"}`, { type: blob.type }));
    }).catch(() => {});
    return () => abort.abort();
  }, [imageUrl]);
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
  const copy = async () => {
    try { await navigator.clipboard.writeText(fullText); toast.success("Texto e link copiados."); return true; }
    catch { toast.error("Não foi possível copiar o texto neste navegador."); return false; }
  };
  const nativeShare = async () => {
    if (!navigator.share) { await copy(); toast.info("Use Baixar imagem e cole o texto na rede social desejada."); return; }
    setBusy(true);
    try {
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ title, text: fullText, files: [file] });
      else { await navigator.share({ title, text, url }); if (imageUrl) toast.info("Este navegador compartilha apenas texto e link. A imagem está em Baixar imagem."); }
    } catch (error) { if (!(error instanceof Error && error.name === "AbortError")) toast.error("Não foi possível compartilhar neste navegador."); }
    finally { setBusy(false); }
  };
  const download = () => {
    if (!file) { toast.error("A imagem ainda não está disponível para baixar."); return; }
    const objectUrl = URL.createObjectURL(file);
    const anchor = document.createElement("a"); anchor.href = objectUrl; anchor.download = file.name; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  };
  const shareImage = async (fallback: () => void) => {
    if (file && navigator.canShare?.({ files: [file] })) { await nativeShare(); return; }
    fallback();
    if (imageUrl) toast.info("Neste computador a rede social mostra apenas o link. Use Baixar imagem para anexar a foto.");
  };
  const options = [
    { label: "Instagram", icon: InstagramIcon, action: async () => { if (await copy()) open("https://www.instagram.com/"); } },
    { label: "Facebook", icon: FacebookIcon, action: () => shareImage(() => open(socialShareUrl("Facebook", url, `${title}\n${text}`))) },
    { label: "Telegram", icon: TelegramIcon, action: () => shareImage(() => open(socialShareUrl("Telegram", url, `${title}\n${text}`))) },
    { label: "X", icon: XIcon, action: () => shareImage(() => open(socialShareUrl("X", url, `${title}\n${text}`))) },
    { label: "WhatsApp", icon: WhatsAppIcon, action: () => shareImage(() => open(socialShareUrl("WhatsApp", url, `${title}\n${text}`))) },
  ];
  return <div onClick={(event) => { event.preventDefault(); event.stopPropagation(); }}>
    <Popover><PopoverTrigger asChild><Button size="sm" className="gap-2 font-bold"><Share2 className="w-4 h-4" /> COMPARTILHA</Button></PopoverTrigger>
      <PopoverContent className="w-60 p-2" onClick={(event) => event.stopPropagation()}>
        <div className="flex flex-col gap-1">
          <Button variant="ghost" className="justify-start" disabled={busy || (!!imageUrl && !file)} onClick={nativeShare}><Share2 className="w-5 h-5" />{imageUrl ? "Imagem + texto" : "Compartilhar no aparelho"}</Button>
          {imageUrl && <Button variant="ghost" className="justify-start" disabled={!file} onClick={download}><Download className="w-5 h-5" />Baixar imagem</Button>}
          <Button variant="ghost" className="justify-start" onClick={copy}><Copy className="w-5 h-5" />Copiar texto e link</Button>
          <div className="border-t border-border my-1" />
          {options.map((option) => <Button key={option.label} variant="ghost" className="justify-start gap-3" onClick={option.action}><option.icon className="h-5 w-5" />{option.label}</Button>)}
        </div>
      </PopoverContent>
    </Popover>
  </div>;
};
export default ShareButton;
