import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DEFAULTS, fetchSettings, saveSettings, type SocialSettings } from "@/lib/site-content";
import { Save, Loader2, Plus, Trash2 } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/BrandIcons";
import { toast } from "sonner";

const AdmSocialEditor = () => {
  const [data, setData] = useState<SocialSettings>(DEFAULTS.social);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchSettings<SocialSettings>("social", DEFAULTS.social).then(setData); }, []);
  const upd = (p: Partial<SocialSettings>) => setData((d) => ({ ...d, ...p }));

  const handleSave = async () => {
    setSaving(true);
    try { await saveSettings("social", data); toast.success("Redes sociais salvas!"); }
    catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const fields = [
    { icon: WhatsAppIcon, label: "WhatsApp (link completo)", ph: "https://wa.me/5579988392252", key: "whatsapp_url" as const },
    { icon: YouTubeIcon, label: "YouTube", ph: "https://youtube.com/@seucanal", key: "youtube_url" as const },
    { icon: FacebookIcon, label: "Facebook", ph: "https://facebook.com/suapagina", key: "facebook_url" as const },
    { icon: InstagramIcon, label: "Instagram", ph: "https://instagram.com/seuperfil", key: "instagram_url" as const },
  ];

  return (
    <Card>
      <CardHeader><CardTitle>Redes sociais (botões no cabeçalho)</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {fields.map((f) => (
          <div key={f.key}>
            <Label className="flex items-center gap-2"><f.icon className="w-4 h-4" /> {f.label}</Label>
            <Input value={data[f.key]} onChange={(e) => upd({ [f.key]: e.target.value } as any)} placeholder={f.ph} />
          </div>
        ))}
        <div className="space-y-2 border-t border-border pt-4">
          <Label>Outras redes sociais</Label>
          {(data.extra ?? []).map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input aria-label={`Nome da rede ${index + 1}`} placeholder="Nome (ex.: TikTok)" value={item.label} onChange={(e) => upd({ extra: (data.extra ?? []).map((x, i) => i === index ? { ...x, label: e.target.value } : x) })} />
              <Input aria-label={`Link da rede ${index + 1}`} placeholder="https://..." value={item.url} onChange={(e) => upd({ extra: (data.extra ?? []).map((x, i) => i === index ? { ...x, url: e.target.value } : x) })} />
              <Button type="button" variant="ghost" size="icon" aria-label="Remover rede" onClick={() => upd({ extra: (data.extra ?? []).filter((_, i) => i !== index) })}><Trash2 className="w-4 h-4 text-destructive" /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => upd({ extra: [...(data.extra ?? []), { label: "", url: "" }] })}><Plus className="w-4 h-4" /> Adicionar rede social</Button>
        </div>
        <p className="text-sm text-foreground">Deixe em branco para ocultar o botão.</p>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Salvar
        </Button>
      </CardContent>
    </Card>
  );
};

export default AdmSocialEditor;
