import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getSignedImageUrl } from "@/lib/site-content";
import ShareButton from "@/components/ShareButton";

type Item = { id: string; title: string; subtitle: string; body: string; image_url: string | null };

const OtherServices = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("other_services").select("id,title,subtitle,body,image_url").eq("published", true).order("created_at", { ascending: false });
      const list = (data as Item[]) ?? [];
      setItems(list);
      const e = await Promise.all(list.filter((i) => i.image_url).map(async (i) => [i.id, await getSignedImageUrl("site-images", i.image_url)] as const));
      setUrls(Object.fromEntries(e.filter(([, u]) => u)) as Record<string, string>);
    })();
  }, []);
  if (items.length === 0) return null;
  return (
    <div className="mb-16">
      <h2 className="text-3xl md:text-4xl font-bold text-primary text-center mb-10">OUTROS SERVIÇOS</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((i) => (
          <article key={i.id} id={`servico-${i.id}`} className="rounded-lg overflow-hidden border border-border bg-card shadow-soft scroll-mt-24">
            {urls[i.id] && <img src={urls[i.id]} alt={i.title} className="w-full h-56 object-cover" loading="lazy" />}
            <div className="p-6">
              <h3 className="text-xl font-bold text-primary">{i.title}</h3>
              {i.subtitle && <p className="font-medium text-foreground mt-1">{i.subtitle}</p>}
              {i.body && <p className="text-foreground mt-3 whitespace-pre-line">{i.body}</p>}
              <div className="mt-4"><ShareButton path={`/#servico-${i.id}`} title={i.title} text={[i.subtitle, i.body].filter(Boolean).join("\n")} imageUrl={urls[i.id]} /></div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
export default OtherServices;
