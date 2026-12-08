import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders as cors } from "npm:@supabase/supabase-js@2/cors";
const PATH_RE = /^[A-Za-z0-9._\/-]{1,300}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const { path } = await req.json().catch(() => ({}));
    if (typeof path !== "string" || !PATH_RE.test(path) || path.includes("..")) return json({ error: "invalid" }, 400);
    const serviceUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!serviceUrl || !serviceKey) return json({ error: "server_error" }, 500);
    const admin = createClient(serviceUrl, serviceKey);
    const [prod, post, hero, other, gallery, postGallery] = await Promise.all([
      admin.from("products").select("id").eq("image_path", path).limit(1),
      admin.from("posts").select("id").eq("image_url", path).eq("published", true).limit(1),
      admin.from("site_settings").select("key").eq("key", "hero").eq("value->>image_path", path).limit(1),
      admin.from("other_services").select("id").eq("image_url", path).eq("published", true).limit(1),
      admin.from("products").select("id").contains("image_paths", [path]).limit(1),
      admin.from("posts").select("id").contains("image_paths", [path]).eq("published", true).limit(1),
    ]);
    const used = (prod.data?.length ?? 0) + (post.data?.length ?? 0) + (hero.data?.length ?? 0) + (other.data?.length ?? 0) + (gallery.data?.length ?? 0) + (postGallery.data?.length ?? 0) > 0;
    if (!used) return json({ error: "not_found" }, 404);
    const { data, error } = await admin.storage.from("site-images").createSignedUrl(path, 3600);
    if (error || !data) return json({ error: "not_found" }, 404);
    return json({ signedUrl: data.signedUrl });
  } catch {
    return json({ error: "server_error" }, 500);
  }
});
