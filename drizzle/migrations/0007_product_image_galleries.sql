ALTER TABLE public.products ADD COLUMN image_paths text[] NOT NULL DEFAULT '{}';
UPDATE public.products SET image_paths = ARRAY[image_path] WHERE image_path IS NOT NULL;