import { useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProductGallery({ title, urls }: { title: string; urls: string[] }) {
  const [active, setActive] = useState(0);
  const selected = urls[active] ?? urls[0];
  const move = (direction: number) => setActive((current) => (current + direction + urls.length) % urls.length);
  return <div className="space-y-3" aria-label={`Imagens de ${title}`}>
    <div className="relative aspect-[4/3] max-h-[32rem] bg-muted flex items-center justify-center overflow-hidden rounded-lg">
      {selected ? <img src={selected} alt={`${title} — imagem ${active + 1}`} className="w-full h-full object-contain" /> : <ImagePlus className="w-9 h-9 text-muted-foreground" />}
      {urls.length > 1 && <>
        <Button variant="secondary" size="icon" className="absolute left-3 top-1/2 -translate-y-1/2 shadow-soft" aria-label="Imagem anterior" onClick={() => move(-1)}><ChevronLeft className="w-5 h-5" /></Button>
        <Button variant="secondary" size="icon" className="absolute right-3 top-1/2 -translate-y-1/2 shadow-soft" aria-label="Próxima imagem" onClick={() => move(1)}><ChevronRight className="w-5 h-5" /></Button>
        <span className="absolute bottom-3 right-3 rounded-md bg-background/90 px-2 py-1 text-xs text-foreground">{active + 1} de {urls.length}</span>
      </>}
    </div>
    {urls.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1">{urls.map((url, index) => <Button key={url} variant="outline" className={`w-16 h-16 p-1 shrink-0 ${index === active ? "ring-2 ring-primary" : ""}`} aria-label={`Ver imagem ${index + 1} de ${title}`} aria-pressed={index === active} onClick={() => setActive(index)}><img src={url} alt={`${title} — foto ${index + 1}`} className="w-full h-full object-contain" /></Button>)}</div>}
  </div>;
}
