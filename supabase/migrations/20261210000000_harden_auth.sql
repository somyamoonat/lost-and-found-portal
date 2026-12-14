-- =============================================================================
-- Harden Supabase Auth profile provisioning and role authorization
-- =============================================================================

-- Never trust role data supplied through signup/user metadata. Demote existing
-- roles as well: verify and explicitly promote legitimate staff accounts after
-- applying this migration.
create or replace function public.handle_new_user()
returns trigger as $$
declare
  allowed_domains text[] := array['svyasa-sas.edu.in', 'bosscoderschool.com', 'bosscoderacademy.com'];
  extracted_domain text;
begin
  extracted_domain := lower(split_part(new.email, '@', 2));
  if not (extracted_domain = any(allowed_domains)) then
    raise exception 'Signups are restricted to official @svyasa-sas.edu.in, @bosscoderschool.com, or @bosscoderacademy.com email addresses.';
  end if;

  insert into public.profiles (id, name, role, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'student',
    new.email
  );
  return new;
end;
$$ language plpgsql security definer set search_path = '';

create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer set search_path = '';

create or replace function public.enforce_profile_role_change()
returns trigger as $$
begin
  if auth.uid() is not null
    and new.role is distinct from old.role
    and not public.is_admin() then
    raise exception 'Only a campus administrator can change profile roles.';
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = '';

-- Earlier versions accepted a caller-supplied role during signup. Do not retain
-- any role that may have been self-assigned that way. Trusted migrations run
-- with no end-user auth.uid() and may perform this normalization.
update public.profiles set role = 'student' where role <> 'student';

drop trigger if exists enforce_profile_role_change on public.profiles;
create trigger enforce_profile_role_change
  before update on public.profiles
  for each row execute function public.enforce_profile_role_change();

-- A student can update their own profile, but cannot change their role to admin.
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (public.is_admin() or (auth.uid() = id and role = 'student'));
