import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProductGallery({ title, urls }: { title: string; urls: string[] }) {
  const [active, setActive] = useState(0);
  const selected = urls[active] ?? urls[0];
  return <div className="space-y-3" aria-label={`Imagens de ${title}`}>
    <div className="aspect-[4/3] max-h-[32rem] bg-muted flex items-center justify-center overflow-hidden">{selected ? <img src={selected} alt={title} className="w-full h-full object-contain" /> : <ImagePlus className="w-9 h-9 text-muted-foreground" />}</div>
    {urls.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1">{urls.map((url, index) => <Button key={url} variant="outline" className={`w-16 h-16 p-1 shrink-0 ${index === active ? "ring-2 ring-primary" : ""}`} aria-label={`Ver imagem ${index + 1} de ${title}`} aria-pressed={index === active} onClick={() => setActive(index)}><img src={url} alt={`${title} — foto ${index + 1}`} className="w-full h-full object-contain" /></Button>)}</div>}
  </div>;
}