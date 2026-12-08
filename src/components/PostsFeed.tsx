import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { getSignedImageUrl } from "@/lib/site-content";
import { postImages, type Post } from "@/lib/posts";
import { ArrowRight } from "lucide-react";
import ShareButton from "@/components/ShareButton";

const PostsFeed = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase.from("posts").select("*").eq("published", true).order("created_at", { ascending: false }).then(async ({ data }) => {
      const list = data ?? [];
      setPosts(list);
      const entries = await Promise.all(list.map(async (post) => {
        const cover = postImages(post)[0];
        return [post.id, cover ? await getSignedImageUrl("site-images", cover) : null] as const;
      }));
      setUrls(Object.fromEntries(entries.filter(([, url]) => url)) as Record<string, string>);
    });
  }, []);

  if (posts.length === 0) return null;
  const [latest, ...rest] = posts;

  return <section className="py-12 bg-background border-b border-border">
    <div className="container mx-auto px-4">
      <h2 className="text-2xl md:text-3xl font-bold text-primary mb-6">Novidades</h2>
      <Card className="border-0 shadow-comfort overflow-hidden bg-card">
        <div className="grid md:grid-cols-2">
          {urls[latest.id] && <Link to={`/post/${latest.id}`} className="block group overflow-hidden" aria-label={`LER MAIS sobre ${latest.title}`}><img src={urls[latest.id]} alt={latest.title} className="w-full h-64 md:h-full object-cover group-hover:scale-105 transition-transform duration-500" /></Link>}
          <CardContent className={`p-8 ${!urls[latest.id] ? "md:col-span-2" : ""}`}>
            <div className="text-xs uppercase tracking-wide text-primary font-semibold mb-2">{new Date(latest.created_at).toLocaleDateString("pt-BR")}</div>
            <Link to={`/post/${latest.id}`} className="hover:underline"><h3 className="text-2xl font-bold text-primary mb-3">{latest.title}</h3></Link>
            <p className="text-foreground line-clamp-4">{latest.body}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <Link to={`/post/${latest.id}`} className="inline-flex items-center gap-2 text-primary font-semibold group">LER MAIS <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></Link>
              <ShareButton postId={latest.id} title={latest.title} text={latest.body} imageUrl={urls[latest.id]} />
            </div>
          </CardContent>
        </div>
      </Card>
      {rest.length > 0 && <div className="grid md:grid-cols-3 gap-4 mt-6">{rest.slice(0, 6).map((post) => <Card key={post.id} className="border-0 shadow-soft overflow-hidden h-full hover:shadow-comfort transition-shadow">
        {urls[post.id] && <Link to={`/post/${post.id}`} aria-label={`LER MAIS sobre ${post.title}`}><img src={urls[post.id]} alt={post.title} className="w-full h-40 object-cover" /></Link>}
        <CardContent className="p-5">
          <div className="text-xs text-foreground mb-1">{new Date(post.created_at).toLocaleDateString("pt-BR")}</div>
          <Link to={`/post/${post.id}`} className="hover:underline"><h3 className="font-bold text-primary mb-1">{post.title}</h3></Link>
          <p className="text-sm text-foreground line-clamp-3">{post.body}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><Link to={`/post/${post.id}`} className="inline-flex items-center gap-1 text-sm text-primary font-semibold">LER MAIS <ArrowRight className="w-4 h-4" /></Link><ShareButton postId={post.id} title={post.title} text={post.body} imageUrl={urls[post.id]} /></div>
        </CardContent>
      </Card>)}</div>}
    </div>
  </section>;
};

export default PostsFeed;
