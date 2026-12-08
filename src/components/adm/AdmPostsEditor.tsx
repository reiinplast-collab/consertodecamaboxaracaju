import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { getSignedImageUrl } from "@/lib/site-content";
import { postImages, type Post } from "@/lib/posts";
import { Edit, Loader2, Plus, Save, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

type PostDraft = Pick<Post, "id" | "title" | "body" | "image_url" | "image_paths" | "published" | "created_at">;

const AdmPostsEditor = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<PostDraft | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = async () => {
    const { data, error } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
    if (error) { toast.error("Não foi possível carregar as postagens."); return; }
    const list = data ?? [];
    setPosts(list);
    const paths = [...new Set(list.flatMap(postImages))];
    const entries = await Promise.all(paths.map(async (path) => [path, await getSignedImageUrl("site-images", path)] as const));
    setUrls(Object.fromEntries(entries.filter(([, url]) => url)) as Record<string, string>);
  };
  useEffect(() => { void load(); }, []);
  useEffect(() => {
    const list = files.map((file) => URL.createObjectURL(file));
    setPreviews(list);
    return () => list.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const startNew = () => {
    setFiles([]);
    setEditing({ id: "", title: "", body: "", image_url: null, image_paths: [], published: true, created_at: new Date().toISOString() });
  };
  const edit = (post: Post) => {
    setFiles([]);
    setEditing({ ...post, image_paths: postImages(post) });
  };
  const cancel = () => { if (!saving) { setEditing(null); setFiles([]); } };

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.title.trim()) { toast.error("Informe o título da postagem."); return; }
    setSaving(true);
    const uploaded: string[] = [];
    let committed = false;
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) throw new Error("Escolha arquivos de imagem.");
        const extension = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "jpg";
        const path = `posts/${crypto.randomUUID()}.${extension}`;
        const { error } = await supabase.storage.from("site-images").upload(path, file, { contentType: file.type });
        if (error) throw error;
        uploaded.push(path);
      }
      const paths = [...postImages(editing), ...uploaded];
      const values = { title: editing.title.trim(), body: editing.body, image_url: paths[0] ?? null, image_paths: paths, published: editing.published };
      const { error } = editing.id
        ? await supabase.from("posts").update(values).eq("id", editing.id)
        : await supabase.from("posts").insert(values);
      if (error) throw error;
      committed = true;
      toast.success("Postagem salva!");
      setEditing(null); setFiles([]);
      await load();
    } catch (error) {
      if (!committed && uploaded.length) await supabase.storage.from("site-images").remove(uploaded);
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar a postagem.");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Excluir esta postagem?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) { toast.error("Não foi possível excluir a postagem."); return; }
    toast.success("Postagem excluída");
    await load();
  };

  return <div className="space-y-4">
    <Card>
      <CardHeader className="flex flex-row justify-between items-center gap-3">
        <CardTitle>Postagens da página inicial</CardTitle>
        {!editing && <Button onClick={startNew} size="sm" className="gap-2"><Plus className="w-4 h-4" /> Nova postagem</Button>}
      </CardHeader>
      <CardContent>
        {editing ? <div className="space-y-4">
          <div><Label htmlFor="post-title">Título</Label><Input id="post-title" value={editing.title} disabled={saving} maxLength={200} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></div>
          <div><Label htmlFor="post-body">Texto</Label><Textarea id="post-body" value={editing.body} disabled={saving} onChange={(event) => setEditing({ ...editing, body: event.target.value })} rows={6} /></div>
          <div className="space-y-3">
            <Label>Imagens da postagem</Label>
            <p className="text-sm text-muted-foreground">A primeira imagem é a capa. As demais aparecem na página aberta pelo botão LER MAIS.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {postImages(editing).map((path, index) => <div key={path} className="space-y-1">
                <img src={urls[path]} alt={`Foto ${index + 1}`} className="aspect-square w-full object-cover bg-muted rounded-md" />
                <div className="flex items-center justify-between gap-1">
                  <Button type="button" variant="ghost" size="icon" title={index === 0 ? "Imagem de capa" : "Definir como capa"} aria-label={`Definir foto ${index + 1} como capa`} disabled={saving || index === 0} onClick={() => setEditing({ ...editing, image_url: path, image_paths: [path, ...postImages(editing).filter((item) => item !== path)] })}><Star className={`w-4 h-4 ${index === 0 ? "fill-primary text-primary" : ""}`} /></Button>
                  <Button type="button" variant="ghost" size="icon" title="Remover foto" aria-label={`Remover foto ${index + 1}`} disabled={saving} onClick={() => {
                    const remaining = postImages(editing).filter((item) => item !== path);
                    setEditing({ ...editing, image_url: remaining[0] ?? null, image_paths: remaining });
                  }}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </div>
              </div>)}
              {previews.map((url, index) => <div key={url} className="space-y-1">
                <img src={url} alt={`Nova foto ${index + 1}`} className="aspect-square w-full object-cover bg-muted rounded-md" />
                <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={() => setFiles(files.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="w-4 h-4" />Remover</Button>
              </div>)}
            </div>
            <input ref={input} type="file" multiple accept="image/*" aria-label="Imagens da postagem" className="hidden" onChange={(event) => {
              const selected = Array.from(event.target.files ?? []);
              if (selected.some((file) => !file.type.startsWith("image/"))) { toast.error("Escolha arquivos de imagem."); return; }
              setFiles((items) => [...items, ...selected]);
              event.target.value = "";
            }} />
            <Button type="button" variant="outline" disabled={saving} onClick={() => input.current?.click()}><Upload className="w-4 h-4" /> Adicionar imagens</Button>
          </div>
          <div className="flex items-center gap-2"><Switch checked={editing.published} disabled={saving} onCheckedChange={(published) => setEditing({ ...editing, published })} /><Label>Publicada</Label></div>
          <div className="flex gap-2"><Button onClick={handleSave} disabled={saving} className="gap-2">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Salvar</Button><Button variant="ghost" disabled={saving} onClick={cancel}>Cancelar</Button></div>
        </div> : <div className="space-y-3">
          {posts.length === 0 && <p className="text-muted-foreground">Nenhuma postagem ainda.</p>}
          {posts.map((post) => {
            const cover = postImages(post)[0];
            return <div key={post.id} className="flex gap-4 items-start p-3 border rounded-md">
              {cover && urls[cover] && <img src={urls[cover]} alt={post.title} className="w-20 h-20 object-cover rounded" />}
              <div className="flex-1 min-w-0"><div className="flex flex-wrap items-center gap-2"><h4 className="font-bold break-words">{post.title}</h4>{!post.published && <span className="text-xs bg-muted px-2 py-0.5 rounded">rascunho</span>}</div><p className="text-sm text-muted-foreground line-clamp-2">{post.body}</p><p className="text-xs text-muted-foreground mt-1">{postImages(post).length} fotos · {new Date(post.created_at).toLocaleString("pt-BR")}</p></div>
              <div className="flex gap-1"><Button size="icon" variant="ghost" aria-label={`Editar ${post.title}`} onClick={() => edit(post)}><Edit className="w-4 h-4" /></Button><Button size="icon" variant="ghost" aria-label={`Excluir ${post.title}`} onClick={() => handleDelete(post.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button></div>
            </div>;
          })}
        </div>}
      </CardContent>
    </Card>
  </div>;
};

export default AdmPostsEditor;
