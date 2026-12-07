import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, Loader2, Pencil, Plus, Save, Trash2, Upload, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { catalogSlots, nextProductSlot, productImages, formatPrice, loadProducts, type Product, type CatalogCategory } from "@/lib/products";
import { toast } from "sonner";

type Draft = { slot: number; title: string; description: string; price: string; image_paths: string[]; supplier_url: string };
const AdmProductsEditor = ({ category = "products" }: { category?: CatalogCategory }) => {
  const hospital = category === "hospital";
  const [products, setProducts] = useState<Product[]>([]);
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [images, setImages] = useState<Record<string, string | null>>({});
  const [suppliers, setSuppliers] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const load = async () => {
    setLoading(true); setFailed(false);
    try { const result = await loadProducts(category); setProducts(result.products); setUrls(result.urls); setImages(result.images);
      const { data } = await supabase.from("product_suppliers").select("product_id, supplier_url");
      setSuppliers(Object.fromEntries((data ?? []).map((row) => [row.product_id, row.supplier_url]))); }
    catch { setFailed(true); toast.error("Não foi possível carregar o catálogo."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [category]);
  useEffect(() => {
    const list = files.map((file) => URL.createObjectURL(file)); setPreviews(list);
    return () => list.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);
  const edit = (slot: number, product?: Product) => {
    setFiles([]);
    setDraft({ slot, title: product?.title ?? "", description: product?.description ?? "", price: product ? String(product.price).replace(".", ",") : "", image_paths: product ? productImages(product) : [], supplier_url: product ? suppliers[product.id] ?? "" : "" });
  };
  const save = async (event: FormEvent) => {
    event.preventDefault(); if (!draft) return;
    const price = Number(draft.price.replace(",", "."));
    if (!draft.title.trim() || !draft.price.trim() || !Number.isFinite(price) || price < 0) { toast.error("Informe o nome e um preço válido."); return; }
    setSaving(true);
    const uploaded: string[] = [];
    let committed = false;
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) throw new Error("Escolha arquivos de imagem.");
        const path = `products/${crypto.randomUUID()}.${file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "jpg"}`;
        const { error } = await supabase.storage.from("site-images").upload(path, file, { contentType: file.type });
        if (error) throw error;
        uploaded.push(path);
      }
      const paths = [...draft.image_paths, ...uploaded];
      const existing = products.find((product) => product.slot === draft.slot);
      const { data: saved, error } = await supabase.from("products").upsert({ ...(existing ? { id: existing.id } : {}), category, slot: draft.slot, title: draft.title.trim(), description: draft.description.trim(), price, image_path: paths[0] ?? null, image_paths: paths }, { onConflict: "category,slot" }).select("id").single();
      if (error) throw error;
      const supplier = draft.supplier_url.trim();
      if (supplier && !/^https?:\/\//i.test(supplier)) throw new Error("O link do fornecedor deve começar com http:// ou https://");
      const { error: supplierError } = await supabase.from("product_suppliers").upsert({ product_id: saved.id, supplier_url: supplier, updated_at: new Date().toISOString() });
      if (supplierError) throw supplierError;
      committed = true; setDraft(null); setFiles([]); toast.success(hospital ? "Serviço salvo!" : "Produto salvo!"); await load();
    } catch (error) {
      if (!committed && uploaded.length) await supabase.storage.from("site-images").remove(uploaded);
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally { setSaving(false); }
  };
  const remove = async (product: Product) => {
    if (!window.confirm(`Excluir “${product.title}”? O espaço ficará disponível novamente.`)) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("products").delete().eq("id", product.id);
      if (error) throw error;
      toast.success("Item excluído."); await load();
    } catch { toast.error("Não foi possível excluir."); }
    finally { setSaving(false); }
  };
  return <section className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-primary">{hospital ? "Manutenção Hospitalar" : "Loja de produtos"}</h2><span className="text-sm text-muted-foreground">{products.length} {hospital ? "serviços" : "produtos"} cadastrados</span></div><Button disabled={loading || failed || saving} onClick={() => edit(nextProductSlot(products))}><Plus className="w-4 h-4" />{hospital ? "Adicionar serviço" : "Adicionar produto"}</Button></div>
    {loading ? <Loader2 className="w-7 h-7 animate-spin text-primary mx-auto" /> : failed ? <Button onClick={load} variant="outline">Tentar novamente</Button> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {catalogSlots(products).map((slot) => {
        const product = products.find((item) => item.slot === slot);
        return <article key={slot} className="border border-border rounded-lg overflow-hidden bg-card flex flex-col">
          <div className="aspect-[4/3] bg-muted flex items-center justify-center">{product && urls[product.id] ? <img src={urls[product.id] ?? undefined} alt={product.title} className="w-full h-full object-contain" /> : <ImagePlus className="w-9 h-9 text-muted-foreground" />}</div>
          <div className="p-4 flex flex-col flex-1 gap-3"><span className="text-xs text-muted-foreground">Espaço {String(slot).padStart(2, "0")}{product ? ` · ${productImages(product).length} fotos` : ""}</span><h3 className="font-semibold break-words">{product?.title ?? "Disponível"}</h3><p className="font-bold mt-auto">{product ? formatPrice(product.price) : "—"}</p>
            <div className="flex gap-2"><Button variant="outline" size="sm" className="flex-1" disabled={saving} onClick={() => edit(slot, product)}>{product ? <Pencil className="w-4 h-4" /> : <ImagePlus className="w-4 h-4" />}{product ? "Editar" : "Adicionar"}</Button>{product && <Button variant="ghost" size="icon" aria-label={`Excluir ${product.title}`} title="Excluir item" disabled={saving} onClick={() => remove(product)}><Trash2 className="w-4 h-4 text-destructive" /></Button>}</div>
          </div>
        </article>;
      })}
    </div>}
    <Dialog open={!!draft} onOpenChange={(open) => { if (!open && !saving) { setDraft(null); setFiles([]); } }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-xl max-h-[90dvh] overflow-y-auto rounded-lg" onInteractOutside={(event) => { if (saving) event.preventDefault(); }}>
        <DialogHeader><DialogTitle className="text-primary">{hospital ? "Serviço" : "Produto"} — espaço {draft?.slot}</DialogTitle><DialogDescription>Imagens, informações e preço.</DialogDescription></DialogHeader>
        {draft && <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {draft.image_paths.map((path, index) => <div key={path} className="space-y-1"><img src={images[path] ?? undefined} alt={`Foto ${index + 1}`} className="aspect-square w-full object-contain bg-muted rounded-md" /><div className="flex items-center justify-between gap-1"><Button type="button" variant="ghost" size="icon" title={index === 0 ? "Imagem de capa" : "Definir como capa"} aria-label={`Definir foto ${index + 1} como capa`} disabled={saving || index === 0} onClick={() => setDraft({ ...draft, image_paths: [path, ...draft.image_paths.filter((item) => item !== path)] })}><Star className={`w-4 h-4 ${index === 0 ? "fill-primary text-primary" : ""}`} /></Button><Button type="button" variant="ghost" size="icon" title="Remover foto" aria-label={`Remover foto ${index + 1}`} disabled={saving} onClick={() => setDraft({ ...draft, image_paths: draft.image_paths.filter((item) => item !== path) })}><Trash2 className="w-4 h-4 text-destructive" /></Button></div></div>)}
            {previews.map((url, index) => <div key={url} className="space-y-1"><img src={url} alt={`Nova foto ${index + 1}`} className="aspect-square w-full object-contain bg-muted rounded-md" /><Button type="button" variant="ghost" size="sm" disabled={saving} onClick={() => setFiles(files.filter((_, i) => i !== index))}><Trash2 className="w-4 h-4" />Remover</Button></div>)}
          </div>
          <input ref={input} type="file" multiple accept="image/*" aria-label="Imagens do produto" className="hidden" onChange={(event) => { const selected = Array.from(event.target.files ?? []); if (selected.some((file) => !file.type.startsWith("image/"))) { toast.error("Escolha arquivos de imagem."); return; } setFiles((items) => [...items, ...selected]); event.target.value = ""; }} />
          <Button type="button" variant="outline" onClick={() => input.current?.click()} disabled={saving}><Upload className="w-4 h-4" /> Adicionar imagens</Button>
          <div><Label htmlFor="product-title">{hospital ? "Nome do serviço" : "Nome do produto"}</Label><Input id="product-title" required disabled={saving} maxLength={160} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></div>
          <div><Label htmlFor="product-description">{hospital ? "Descrição do serviço" : "Informações do produto"}</Label><Textarea id="product-description" rows={4} disabled={saving} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></div>
          <div><Label htmlFor="product-price">Preço (R$)</Label><Input id="product-price" inputMode="decimal" placeholder="0,00" required disabled={saving} value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} /></div>
          <div><Label htmlFor="product-supplier">Link do fornecedor (visível só no ADM)</Label><Input id="product-supplier" type="url" placeholder="https://..." maxLength={1000} disabled={saving} value={draft.supplier_url} onChange={(event) => setDraft({ ...draft, supplier_url: event.target.value })} />{draft.supplier_url.trim() && /^https?:\/\//i.test(draft.supplier_url.trim()) && <a href={draft.supplier_url.trim()} target="_blank" rel="noreferrer" className="text-sm text-primary underline">Abrir fornecedor</a>}</div>
          <div className="flex flex-wrap gap-2"><Button type="submit" disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{hospital ? "Salvar serviço" : "Salvar produto"}</Button><Button type="button" variant="ghost" disabled={saving} onClick={() => { setDraft(null); setFiles([]); }}>Cancelar</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
  </section>;
};
export default AdmProductsEditor;
