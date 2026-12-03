CREATE TABLE public.micropigmentation_transformations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_path text NOT NULL,
  after_image_path text,
  category text NOT NULL CHECK (category IN ('sobrancelha', 'labial')),
  caption text CHECK (caption IS NULL OR char_length(caption) <= 160),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.micropigmentation_transformations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.micropigmentation_transformations TO authenticated;
GRANT ALL ON public.micropigmentation_transformations TO service_role;

ALTER TABLE public.micropigmentation_transformations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read visible transformations"
ON public.micropigmentation_transformations
FOR SELECT
TO anon
USING (visible = true);

CREATE POLICY "Admins can manage transformations"
ON public.micropigmentation_transformations
FOR ALL
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE INDEX micropigmentation_transformations_public_order_idx
ON public.micropigmentation_transformations (visible, sort_order, created_at);

CREATE POLICY "Public can read visible transformation images"
ON storage.objects
FOR SELECT
TO anon
USING (
  bucket_id = 'transformacoes'
  AND EXISTS (
    SELECT 1
    FROM public.micropigmentation_transformations t
    WHERE t.visible = true
      AND t.id::text = (storage.foldername(name))[1]
  )
);

CREATE POLICY "Admins can manage transformation images"
ON storage.objects
FOR ALL
TO authenticated
USING (
  bucket_id = 'transformacoes'
  AND (select public.has_role((select auth.uid()), 'admin'))
)
WITH CHECK (
  bucket_id = 'transformacoes'
  AND (select public.has_role((select auth.uid()), 'admin'))
);