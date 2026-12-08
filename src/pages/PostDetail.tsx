import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getSignedImageUrl } from "@/lib/site-content";
import { postImages, type Post } from "@/lib/posts";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteHeader from "@/components/SiteHeader";
import ShareButton from "@/components/ShareButton";

const PostDetail = () => {
  const { id } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [urls, setUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    supabase.from("posts").select("*").eq("id", id).eq("published", true).maybeSingle().then(async ({ data }) => {
      setPost(data);
      if (data) {
        const signed = await Promise.all(postImages(data).map((path) => getSignedImageUrl("site-images", path)));
        setUrls(signed.filter((url): url is string => !!url));
      }
      setLoading(false);
    });
  }, [id]);

  return <div className="min-h-screen bg-background">
    <SiteHeader />
    <main className="container mx-auto px-4 py-12 max-w-3xl">
      <Link to="/"><Button variant="ghost" size="sm" className="gap-2 mb-6"><ArrowLeft className="w-4 h-4" /> Voltar</Button></Link>
      {loading ? <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div> : !post ? <p className="text-foreground">Postagem não encontrada.</p> : <article className="space-y-6">
        <div className="text-xs uppercase tracking-wide text-primary font-semibold">{new Date(post.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}</div>
        <h1 className="text-3xl md:text-5xl font-bold text-primary leading-tight">{post.title}</h1>
        {urls[0] && <img src={urls[0]} alt={post.title} className="w-full rounded-2xl shadow-comfort" />}
        <div className="prose prose-lg max-w-none text-foreground whitespace-pre-wrap leading-relaxed">{post.body}</div>
        {urls.length > 1 && <section aria-label="Mais imagens da postagem" className="space-y-4">
          <h2 className="text-2xl font-bold text-primary">Mais imagens</h2>
          <div className="grid sm:grid-cols-2 gap-4">{urls.slice(1).map((url, index) => <img key={url} src={url} alt={`${post.title} — imagem ${index + 2}`} loading="lazy" className="w-full rounded-xl border border-border object-cover" />)}</div>
        </section>}
        <ShareButton postId={post.id} title={post.title} text={post.body} imageUrl={urls[0]} />
      </article>}
    </main>
  </div>;
};

export default PostDetail;
