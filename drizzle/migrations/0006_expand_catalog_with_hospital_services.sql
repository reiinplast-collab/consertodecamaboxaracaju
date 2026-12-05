ALTER TABLE public.products ADD COLUMN category text NOT NULL DEFAULT 'products' CHECK (category IN ('products', 'hospital'));
ALTER TABLE public.products DROP CONSTRAINT products_slot_check;
ALTER TABLE public.products ADD CONSTRAINT products_slot_positive CHECK (slot >= 1);
ALTER TABLE public.products DROP CONSTRAINT products_slot_key;
ALTER TABLE public.products ADD CONSTRAINT products_category_slot_key UNIQUE (category, slot);