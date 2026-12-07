import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Save, Edit, CalendarX } from "lucide-react";
import { toast } from "sonner";

type Appt = { id: string; name: string; phone: string; service_type: string; scheduled_date: string; address: string };
const empty: Appt = { id: "", name: "", phone: "", service_type: "", scheduled_date: "", address: "" };
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const fmt = (d: string) => d.split("-").reverse().join("/");

const AdmAppointments = () => {
  const [items, setItems] = useState<Appt[]>([]);
  const [editing, setEditing] = useState<Appt | null>(null);
  const [cutoff, setCutoff] = useState("");

  const load = async () => {
    const { data, error } = await supabase.from("appointments").select("*").order("scheduled_date");
    if (error) toast.error(error.message);
    setItems((data as Appt[]) ?? []);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing) return;
    if (!editing.name.trim() || !editing.phone.trim() || !editing.scheduled_date) return toast.error("Preencha nome, telefone e data");
    const { id, ...row } = editing;
    const { error } = id ? await supabase.from("appointments").update(row).eq("id", id) : await supabase.from("appointments").insert(row);
    if (error) return toast.error(error.message);
    toast.success("Agendamento salvo!"); setEditing(null); load();
  };
  const remove = async (id: string) => {
    if (!confirm("Excluir este agendamento?")) return;
    await supabase.from("appointments").delete().eq("id", id); toast.success("Excluído"); load();
  };
  const removeAfter = async () => {
    if (!cutoff) return toast.error("Digite uma data");
    const n = items.filter((i) => i.scheduled_date > cutoff).length;
    if (!n) return toast.info("Nenhum agendamento após essa data");
    if (!confirm(`Excluir ${n} agendamento(s) após ${fmt(cutoff)}?`)) return;
    const { error } = await supabase.from("appointments").delete().gt("scheduled_date", cutoff);
    if (error) return toast.error(error.message);
    toast.success(`${n} agendamento(s) excluído(s)`); load();
  };
  const set = (k: keyof Appt, v: string) => editing && setEditing({ ...editing, [k]: v });

  return (
    <Card>
      <CardHeader className="flex flex-row justify-between items-center">
        <div className="flex flex-wrap items-center justify-between gap-2"><CardTitle>Serviços agendados ({items.length})</CardTitle><Button variant="outline" size="sm" onClick={() => window.open("https://premium-dash-pro.lovable.app/", "_blank", "noopener,noreferrer")}>Abrir painel administrativo</Button></div>
        {!editing && <Button size="sm" className="gap-2" onClick={() => setEditing({ ...empty, scheduled_date: today() })}><Plus className="w-4 h-4" /> Novo agendamento</Button>}
      </CardHeader>
      <CardContent className="space-y-4">
        {editing ? (
          <div className="grid md:grid-cols-2 gap-4">
            <div><Label>Nome</Label><Input value={editing.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div><Label>Telefone</Label><Input value={editing.phone} placeholder="(79) 99999-9999" onChange={(e) => set("phone", e.target.value)} /></div>
            <div><Label>Tipo de serviço</Label><Input value={editing.service_type} placeholder="Conserto de cama box" onChange={(e) => set("service_type", e.target.value)} /></div>
            <div><Label>Data</Label><Input type="date" value={editing.scheduled_date} onChange={(e) => set("scheduled_date", e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Endereço</Label><Input value={editing.address} onChange={(e) => set("address", e.target.value)} /></div>
            <div className="flex gap-2 md:col-span-2">
              <Button onClick={save} className="gap-2"><Save className="w-4 h-4" /> Salvar</Button>
              <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end gap-2 p-3 border rounded-md">
              <div><Label htmlFor="cutoff">Excluir agendamentos após a data</Label><Input id="cutoff" type="date" value={cutoff} onChange={(e) => setCutoff(e.target.value)} className="w-44" /></div>
              <Button variant="destructive" size="sm" className="gap-2" onClick={removeAfter}><CalendarX className="w-4 h-4" /> Excluir</Button>
            </div>
            {items.length === 0 && <p className="text-muted-foreground">Nenhum agendamento ainda.</p>}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left"><th className="py-2 pr-3">Data</th><th className="pr-3">Nome</th><th className="pr-3">Telefone</th><th className="pr-3">Serviço</th><th className="pr-3">Endereço</th><th></th></tr></thead>
                <tbody>
                  {items.map((a) => (
                    <tr key={a.id} className="border-b border-border/50">
                      <td className="py-2 pr-3 whitespace-nowrap font-semibold">{fmt(a.scheduled_date)}</td>
                      <td className="pr-3">{a.name}</td><td className="pr-3 whitespace-nowrap">{a.phone}</td>
                      <td className="pr-3">{a.service_type || "—"}</td><td className="pr-3">{a.address || "—"}</td>
                      <td className="whitespace-nowrap">
                        <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => setEditing(a)}><Edit className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => remove(a.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
export default AdmAppointments;
