ALTER TABLE public.posts ADD COLUMN image_paths text[] NOT NULL DEFAULT '{}'::text[];

UPDATE public.posts
SET image_paths = ARRAY[image_url]
WHERE image_url IS NOT NULL AND image_paths = '{}'::text[];

COMMENT ON COLUMN public.posts.image_url IS 'Imagem de capa mantida para compatibilidade; a galeria completa está em image_paths.';