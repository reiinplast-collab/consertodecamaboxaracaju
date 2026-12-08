import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Film, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getSignedImageUrl } from "@/lib/site-content";
import { normalizeServiceVideos, SERVICE_VIDEO_BUCKET, SERVICE_VIDEO_KEY, type ServiceVideo } from "@/lib/service-videos";

const ServiceReels = () => {
  const [videos, setVideos] = useState<ServiceVideo[]>(() => normalizeServiceVideos([]));
  const [urls, setUrls] = useState<Record<number, string | null>>({});
  const [failed, setFailed] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  const load = async () => {
    try {
      const { data, error } = await supabase.from("site_settings").select("value").eq("key", SERVICE_VIDEO_KEY).maybeSingle();
      if (error) throw error;
      const list = normalizeServiceVideos(data?.value as unknown as ServiceVideo[] ?? []);
      const entries = await Promise.all(list.map(async (video) => [video.slot, await getSignedImageUrl(SERVICE_VIDEO_BUCKET, video.path)] as const));
      setVideos(list); setUrls(Object.fromEntries(entries)); setFailed(false);
    } catch { setFailed(true); }
  };
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => { void load(); }, 50 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const updateNavigation = () => {
    const element = track.current;
    if (!element) return;
    setCanPrev(element.scrollLeft > 2);
    setCanNext(element.scrollLeft + element.clientWidth < element.scrollWidth - 2);
  };
  useEffect(() => {
    const frame = window.requestAnimationFrame(updateNavigation);
    window.addEventListener("resize", updateNavigation);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("resize", updateNavigation); };
  }, [videos, urls]);
  const move = (direction: number) => {
    const element = track.current;
    if (element) element.scrollBy({ left: direction * element.clientWidth, behavior: "smooth" });
  };

  return <div className="mb-16" aria-label="Vídeos dos serviços">
    <div className="flex items-center justify-between gap-4 mb-6">
      <h3 className="text-2xl font-bold text-primary">Serviços em vídeo</h3>
      <div className="flex gap-2">
        <Button variant="outline" size="icon" aria-label="Ver vídeos anteriores" title="Vídeos anteriores" aria-controls="service-video-carousel" disabled={!canPrev} onClick={() => move(-1)}><ChevronLeft className="w-5 h-5" /></Button>
        <Button variant="outline" size="icon" aria-label="Ver próximos vídeos" title="Próximos vídeos" aria-controls="service-video-carousel" disabled={!canNext} onClick={() => move(1)}><ChevronRight className="w-5 h-5" /></Button>
      </div>
    </div>
    {failed && <div className="flex flex-wrap items-center gap-3 mb-4"><p className="text-sm">Não foi possível carregar os vídeos.</p><Button variant="outline" size="sm" onClick={load}><RefreshCw className="w-4 h-4 mr-2" /> Tentar novamente</Button></div>}
    <div id="service-video-carousel" ref={track} onScroll={updateNavigation} className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {videos.map((video) => <figure key={video.slot} className="min-w-0 shrink-0 snap-start basis-[calc(50%_-_0.5rem)] md:basis-[calc(33.333%_-_0.67rem)] lg:basis-[calc(20%_-_0.8rem)]">
        <div className="aspect-[9/16] rounded-lg border border-border bg-muted overflow-hidden">
          {urls[video.slot] ? <video src={urls[video.slot] ?? undefined} controls playsInline preload="metadata" aria-label={video.title || `Vídeo ${video.slot}`} className="w-full h-full object-contain" onPlay={(event) => { document.querySelectorAll("video").forEach((other) => { if (other !== event.currentTarget) other.pause(); }); }} /> : <div className="h-full flex flex-col items-center justify-center gap-3 text-muted-foreground"><Film className="w-8 h-8" /><span className="text-sm text-center px-2">{video.path ? "Vídeo indisponível" : `Vídeo ${video.slot} em breve`}</span></div>}
        </div>
        {video.title && <figcaption className="font-medium text-foreground text-sm mt-3 break-words">{video.title}</figcaption>}
      </figure>)}
    </div>
    {videos.length > 5 && <p className="text-sm text-muted-foreground mt-2">Use as setas para ver os vídeos seguintes.</p>}
  </div>;
};
export default ServiceReels;
