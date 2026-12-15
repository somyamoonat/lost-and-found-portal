-- =============================================================================
-- Grant explicit table/sequence privileges to anon & authenticated users
-- (RLS policies still enforce row-level ownership and admin-only actions, and
-- column-level SELECT on public.items keeps private_detail hidden.)
-- =============================================================================

grant usage on schema public to anon, authenticated;

-- Profiles: authenticated users can read/update their own row via RLS
grant select, update on public.profiles to authenticated;

-- Items: public_items view + column-safe SELECT (excluding private_detail) for anon & authenticated
grant select (
  id,
  ref_code,
  type,
  title,
  description,
  category,
  location,
  occurred_at,
  status,
  photo_path,
  reporter_id,
  held_at,
  created_at
) on public.items to anon, authenticated;

grant select on public.public_items to anon, authenticated;
grant insert, update, delete on public.items to authenticated;
grant usage, select on sequence public.item_ref_seq to authenticated;

-- Claims & notifications (enforced by RLS)
grant select, insert, update on public.claims to authenticated;
grant select, insert, update on public.notifications to authenticated;
