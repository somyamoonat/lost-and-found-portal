-- =============================================================================
-- Allow @svyasa-sas.edu.in student emails alongside Bosscoder staff domains
-- =============================================================================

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
    coalesce(
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    ),
    'student',
    new.email
  );
  return new;
end;
$$ language plpgsql security definer set search_path = '';
