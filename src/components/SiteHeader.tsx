import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Globe, Menu, ShieldCheck, X as CloseIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/BrandIcons";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULTS, fetchSettings, type SocialSettings } from "@/lib/site-content";
import logo from "@/assets/rp-logo.png.asset.json";

type MenuItem = { id: string; label: string; target: string; is_external: boolean; sort_order: number };

const SiteHeader = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [open, setOpen] = useState(false);
  const [social, setSocial] = useState<SocialSettings>(DEFAULTS.social);

  useEffect(() => {
    supabase.from("menu_items").select("*").order("sort_order").then(({ data }) => setItems((data as MenuItem[]) ?? []));
    fetchSettings<SocialSettings>("social", DEFAULTS.social).then(setSocial);
  }, []);

  const renderLink = (m: MenuItem) => {
    if (m.is_external || m.target.startsWith("http") || m.target.startsWith("#")) {
      return (
        <a key={m.id} href={m.target} target={m.is_external ? "_blank" : undefined} rel="noreferrer"
          className="text-foreground hover:text-primary transition-colors font-medium" onClick={() => setOpen(false)}>
          {m.label}
        </a>
      );
    }
    return (
      <Link key={m.id} to={m.target} className="text-foreground hover:text-primary transition-colors font-medium" onClick={() => setOpen(false)}>
        {m.label}
      </Link>
    );
  };

  const socialLinks = [
    { url: social.whatsapp_url, icon: WhatsAppIcon, label: "WhatsApp" },
    { url: social.youtube_url, icon: YouTubeIcon, label: "YouTube" },
    { url: social.facebook_url, icon: FacebookIcon, label: "Facebook" },
    { url: social.instagram_url, icon: InstagramIcon, label: "Instagram" },
    ...(social.extra ?? []).filter((s) => /^https?:\/\//i.test(s.url.trim())).map((s) => ({ url: s.url.trim(), label: s.label.trim() || "Rede social", icon: ({ className }: { className?: string }) => <Globe className={`${className} text-primary`} /> })),
  ].filter((s) => s.url);

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img src={logo.url} alt="RP Serviços" className="h-14 w-14 object-contain" />
          <div className="hidden sm:block leading-tight">
            <div className="font-bold text-lg text-primary tracking-tight">RP SERVIÇOS</div>
            <div className="text-[10px] text-foreground uppercase tracking-widest">Manutenção &amp; Reparos</div>
          </div>
        </Link>

        <nav className="hidden xl:flex flex-wrap justify-end items-center gap-3 text-sm">
          {items.map(renderLink)}
          <div className="flex items-center gap-2 border-l border-border pl-4">
            {socialLinks.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label}
                className="transition-transform hover:-translate-y-0.5 hover:scale-110">
                <s.icon className="h-6 w-6" />
              </a>
            ))}
          </div>
          <Link to="/adm/login">
            <Button variant="outline" size="sm" className="gap-2">
              <ShieldCheck className="w-4 h-4" /> ADM
            </Button>
          </Link>
        </nav>

        <Button variant="ghost" size="icon" className="xl:hidden shrink-0" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <CloseIcon className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {open && (
        <div className="xl:hidden border-t border-border bg-background">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
            {items.map(renderLink)}
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-4 pt-2 border-t border-border">
                {socialLinks.map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label}
                    className="transition-transform hover:scale-110">
                    <s.icon className="h-7 w-7" />
                  </a>
                ))}
              </div>
            )}
            <Link to="/adm/login" onClick={() => setOpen(false)}>
              <Button variant="outline" size="sm" className="gap-2 w-full">
                <ShieldCheck className="w-4 h-4" /> ADM
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default SiteHeader;
