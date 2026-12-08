import type { Tables } from "@/integrations/supabase/types";

export type Post = Tables<"posts">;

export function postImages(post: Pick<Post, "image_url" | "image_paths">) {
  return [...new Set([...(post.image_url ? [post.image_url] : []), ...post.image_paths])];
}
