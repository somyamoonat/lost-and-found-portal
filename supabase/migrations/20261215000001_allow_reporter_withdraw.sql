-- =============================================================================
-- Allow authenticated reporters to withdraw (delete) their own reported items
-- =============================================================================

drop policy if exists "Reporters can withdraw own items" on public.items;
create policy "Reporters can withdraw own items"
  on public.items for delete
  using (auth.uid() = reporter_id);
