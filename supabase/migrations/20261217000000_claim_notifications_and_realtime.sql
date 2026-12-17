-- =============================================================================
-- Notify the item reporter automatically when someone submits a claim,
-- and enable Realtime updates on public.notifications.
-- =============================================================================

create or replace function public.notify_reporter_on_claim()
returns trigger as $$
declare
  target_item record;
begin
  select id, ref_code, title, reporter_id
  into target_item
  from public.items
  where id = new.item_id;

  if target_item.reporter_id is not null
     and target_item.reporter_id <> new.claimant_id then
    insert into public.notifications (user_id, text, read)
    values (
      target_item.reporter_id,
      'Someone claimed ' || target_item.ref_code || ' (' || target_item.title || '). Check My Reports or coordinate with the Student Services Desk.',
      false
    );
  end if;

  return new;
end;
$$ language plpgsql security definer set search_path = '';

drop trigger if exists notify_reporter_on_claim_trigger on public.claims;
create trigger notify_reporter_on_claim_trigger
  after insert on public.claims
  for each row execute function public.notify_reporter_on_claim();

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object then null;
end $$;
