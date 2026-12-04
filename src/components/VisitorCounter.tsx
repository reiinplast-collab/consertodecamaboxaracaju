import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const KEY = "rp_visitor_counted";

/** Total visitor counter: increments once per browser session, otherwise just reads. */
const VisitorCounter = () => {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    (async () => {
      if (!sessionStorage.getItem(KEY)) {
        sessionStorage.setItem(KEY, "1");
        const { data, error } = await supabase.rpc("increment_visitor_count");
        if (!error && data != null) return setCount(Number(data));
      }
      const { data } = await supabase.from("visitor_counter").select("visitor_count").eq("id", "count").maybeSingle();
      if (data) setCount(Number(data.visitor_count));
    })();
  }, []);
  if (count === null) return null;
  return (
    <div className="flex items-center justify-center gap-2 py-4 text-sm text-foreground">
      <Users className="w-4 h-4 text-primary" /> Visitantes: <span id="visitor_counter" className="font-bold text-primary">{count.toLocaleString("pt-BR")}</span>
    </div>
  );
};
export default VisitorCounter;
