-- =============================================================================
-- Grant explicit table/sequence privileges to authenticated users
-- (RLS policies still enforce row-level ownership and admin-only actions, and
-- column-level SELECT on public.items keeps private_detail hidden.)
-- =============================================================================

grant usage on schema public to anon, authenticated;

-- Profiles: authenticated users can read/update their own row via RLS
grant select, update on public.profiles to authenticated;

-- Items: public_items view is already granted to anon, authenticated;
-- grant column-safe SELECT (excluding private_detail) + INSERT/UPDATE/DELETE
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
) on public.items to authenticated;

grant insert, update, delete on public.items to authenticated;
grant usage, select on sequence public.item_ref_seq to authenticated;

-- Claims & notifications (enforced by RLS)
grant select, insert, update on public.claims to authenticated;
grant select, insert, update on public.notifications to authenticated;
