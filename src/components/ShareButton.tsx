import { useEffect, useState } from "react";
import { Copy, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FacebookIcon, GoogleIcon, InstagramIcon, TelegramIcon, WhatsAppIcon, XIcon } from "@/components/BrandIcons";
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

  const open = (href: string) => {
    if (!window.open(href, "_blank", "noopener,noreferrer")) toast.error("O navegador bloqueou a nova aba. Permita novas janelas para continuar.");
  };
  const copy = async (notify = true) => {
    try {
      await navigator.clipboard.writeText(fullText);
      if (notify) toast.success("Texto e link copiados.");
      return true;
    } catch {
      if (notify) toast.error("Não foi possível copiar o texto neste navegador.");
      return false;
    }
  };
  const download = (notify = true) => {
    if (!file) { if (notify) toast.error("A imagem ainda não está disponível para baixar."); return false; }
    const objectUrl = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = objectUrl; anchor.download = file.name; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return true;
  };
  const nativeShare = async () => {
    if (!navigator.share) {
      const copied = await copy(false);
      if (file) download(false);
      toast.info(copied ? "Texto e link copiados; a imagem foi baixada. Cole o texto e anexe a foto na rede social." : "Use Baixar imagem e Copiar texto e link para compartilhar.");
      return;
    }
    setBusy(true);
    try {
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ title, text: fullText, files: [file] });
      else {
        await navigator.share({ title, text, url });
        if (imageUrl) toast.info("Este navegador compartilha apenas texto e link. A imagem está em Baixar imagem.");
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) toast.error("Não foi possível compartilhar neste navegador.");
    } finally { setBusy(false); }
  };
  const shareImage = async (fallback: () => void) => {
    if (file && navigator.canShare?.({ files: [file] })) { await nativeShare(); return; }
    const copied = await copy(false);
    if (file) download(false);
    fallback();
    toast.info(copied ? "Texto e link copiados; a imagem foi baixada. Na rede social, cole o texto e anexe a foto." : "A rede social foi aberta. Use Baixar imagem e Copiar texto e link para concluir.");
  };
  const options = [
    { label: "Instagram", icon: InstagramIcon, action: async () => shareImage(() => open("https://www.instagram.com/")) },
    { label: "Facebook", icon: FacebookIcon, action: () => shareImage(() => open(socialShareUrl("Facebook", url, `${title}\n${text}`))) },
    { label: "Telegram", icon: TelegramIcon, action: () => shareImage(() => open(socialShareUrl("Telegram", url, `${title}\n${text}`))) },
    { label: "X", icon: XIcon, action: () => shareImage(() => open(socialShareUrl("X", url, `${title}\n${text}`))) },
    { label: "WhatsApp", icon: WhatsAppIcon, action: () => shareImage(() => open(socialShareUrl("WhatsApp", url, `${title}\n${text}`))) },
  ];

  return <div onClick={(event) => { event.preventDefault(); event.stopPropagation(); }}>
    <Popover><PopoverTrigger asChild><Button size="sm" className="gap-2 font-bold"><Share2 className="w-4 h-4" /> COMPARTILHA</Button></PopoverTrigger>
      <PopoverContent className="w-72 p-2" onClick={(event) => event.stopPropagation()}>
        <div className="flex flex-col gap-1">
          <Button variant="ghost" className="justify-start" disabled={busy || (!!imageUrl && !file)} onClick={nativeShare}><Share2 className="w-5 h-5" />{imageUrl ? "Imagem + texto + link" : "Compartilhar no aparelho"}</Button>
          {imageUrl && <Button variant="ghost" className="justify-start" disabled={!file} onClick={() => download()}><Download className="w-5 h-5" />Baixar imagem</Button>}
          <Button variant="ghost" className="justify-start" onClick={() => copy()}><Copy className="w-5 h-5" />Copiar texto e link</Button>
          <div className="border-t border-border my-1" />
          <Button variant="ghost" className="justify-start gap-3" onClick={() => open("https://accounts.google.com/ServiceLogin")}><GoogleIcon className="h-5 w-5" />Entrar com Gmail</Button>
          <p className="px-3 pb-2 text-xs text-muted-foreground">Acesso ao Google/YouTube pelo site oficial. As outras redes pedem seu próprio login.</p>
          <div className="border-t border-border my-1" />
          {options.map((option) => <Button key={option.label} variant="ghost" className="justify-start gap-3" disabled={busy} onClick={option.action}><option.icon className="h-5 w-5" />{option.label}</Button>)}
          <p className="px-3 pt-2 text-xs text-muted-foreground">O RP Serviços não recebe nem guarda sua senha.</p>
        </div>
      </PopoverContent>
    </Popover>
  </div>;
};
export default ShareButton;
