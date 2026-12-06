import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { BUYER_SESSION_KEY, validBuyer, type Buyer } from "@/lib/products";
import { toast } from "sonner";

export default function BuyerRegistration({ buyer, open, onClose, onSave, requestUrl }: { buyer: Buyer | null; open: boolean; onClose: () => void; onSave: (buyer: Buyer) => void; requestUrl?: (buyer: Buyer) => string }) {
  const [form, setForm] = useState<Buyer>(buyer ?? { full_name: "", phone: "", neighborhood: "", city: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Buyer | null>(null);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!validBuyer(form)) { toast.error("Preencha nome completo, telefone com DDD, bairro e cidade."); return; }
    setSaving(true);
    const contact = { full_name: form.full_name.trim(), phone: form.phone.replace(/\D/g, ""), neighborhood: form.neighborhood.trim(), city: form.city.trim() };
    try {
      const { error } = await supabase.from("purchase_registrations").insert(contact);
      if (error) throw error;
      sessionStorage.setItem(BUYER_SESSION_KEY, JSON.stringify(contact));
      onSave(contact); setSaved(contact); toast.success("Cadastro salvo!");
    } catch { toast.error("Não foi possível salvar o cadastro. Tente novamente."); }
    finally { setSaving(false); }
  };
  return <Dialog open={open} onOpenChange={(value) => { if (!value && !saving) onClose(); }}>
    <DialogContent className="max-w-lg w-[calc(100%-2rem)] max-h-[90dvh] overflow-y-auto rounded-lg" onInteractOutside={(event) => { if (saving) event.preventDefault(); }}>
      <DialogHeader><DialogTitle className="text-primary leading-snug">CADASTRO PARA ORÇAMENTO</DialogTitle><DialogDescription>Seus dados de contato para atendimento sobre produtos e serviços.</DialogDescription></DialogHeader>
      <form onSubmit={save} onChange={() => setSaved(null)} className="space-y-4">
        <div><Label htmlFor="buyer-name">Nome completo</Label><Input id="buyer-name" autoComplete="name" required maxLength={120} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
        <div><Label htmlFor="buyer-phone">Telefone com DDD</Label><Input id="buyer-phone" type="tel" autoComplete="tel-national" placeholder="(79) 98839-2252" required maxLength={16} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div><Label htmlFor="buyer-neighborhood">Bairro</Label><Input id="buyer-neighborhood" required maxLength={120} value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} /></div>
        <div><Label htmlFor="buyer-city">Cidade</Label><Input id="buyer-city" autoComplete="address-level2" required maxLength={120} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
        <p className="text-xs text-muted-foreground">Seus dados serão incluídos na solicitação. O envio usa a conta do WhatsApp aberta no seu aparelho.</p>
        {saved && requestUrl ? <Button asChild className="w-full"><a href={requestUrl(saved)} target="_blank" rel="noopener noreferrer">ENVIAR PARA WHATSAPP</a></Button> : <Button type="submit" disabled={saving} className="w-full">{saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}{requestUrl ? "SALVAR E CONTINUAR" : "INICIAR"}</Button>}
      </form>
    </DialogContent>
  </Dialog>;
}