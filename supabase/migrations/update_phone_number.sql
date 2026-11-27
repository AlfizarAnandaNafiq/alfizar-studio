-- Update nomor telepon di database Supabase
UPDATE public.site_contents
SET metadata = jsonb_set(
  jsonb_set(metadata, '{phone}', '"+62 895-6160-74556"'),
  '{whatsapp_number}', '"62895616074556"'
)
WHERE section = 'settings' AND content_key = 'general';
