-- Guest-mode access — GardZen MVP runs without sign-in.
--
-- The seeded Summer 2026 garden has gardener_id NULL, so the auth.uid()-keyed
-- policies from 001 return zero rows for anonymous visitors. These policies let
-- the anon key read and tend the guest garden directly, which keeps the app
-- fully functional when no SUPABASE_SERVICE_ROLE_KEY is configured.
--
-- Deliberately NO delete policy: the anon key ships in the JS bundle, and the
-- UI has no delete flows. Inserts must attach to the guest garden (no orphan
-- rows) so anonymous writes stay bounded to this garden's scope.
--
-- TODO(auth): when sign-in creates per-user gardens, drop these policies so
-- RLS enforces per-user isolation again.

create policy "gardens: guest read" on gardens
  for select to anon, authenticated
  using (gardener_id is null);

create policy "beds: guest read" on beds
  for select to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null));
create policy "beds: guest insert" on beds
  for insert to anon, authenticated
  with check (garden_id in (select id from gardens where gardener_id is null));
create policy "beds: guest update" on beds
  for update to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null))
  with check (garden_id in (select id from gardens where gardener_id is null));

create policy "plants: guest read" on plants
  for select to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null));
create policy "plants: guest insert" on plants
  for insert to anon, authenticated
  with check (garden_id in (select id from gardens where gardener_id is null));
create policy "plants: guest update" on plants
  for update to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null))
  with check (garden_id in (select id from gardens where gardener_id is null));

create policy "supplies: guest read" on supplies
  for select to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null));
create policy "supplies: guest insert" on supplies
  for insert to anon, authenticated
  with check (garden_id in (select id from gardens where gardener_id is null));
create policy "supplies: guest update" on supplies
  for update to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null))
  with check (garden_id in (select id from gardens where gardener_id is null));

create policy "journal_entries: guest read" on journal_entries
  for select to anon, authenticated
  using (
    garden_id is null
    or garden_id in (select id from gardens where gardener_id is null)
  );
create policy "journal_entries: guest insert" on journal_entries
  for insert to anon, authenticated
  with check (garden_id in (select id from gardens where gardener_id is null));

create policy "diagnoses: guest read" on diagnoses
  for select to anon, authenticated
  using (
    garden_id is null
    or garden_id in (select id from gardens where gardener_id is null)
  );
create policy "diagnoses: guest insert" on diagnoses
  for insert to anon, authenticated
  with check (garden_id in (select id from gardens where gardener_id is null));

create policy "tasks: guest read" on tasks
  for select to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null));
create policy "tasks: guest insert" on tasks
  for insert to anon, authenticated
  with check (garden_id in (select id from gardens where gardener_id is null));
create policy "tasks: guest update" on tasks
  for update to anon, authenticated
  using (garden_id in (select id from gardens where gardener_id is null))
  with check (garden_id in (select id from gardens where gardener_id is null));

create policy "checkins: guest read" on checkins
  for select to anon, authenticated
  using (gardener_id is null);
create policy "checkins: guest insert" on checkins
  for insert to anon, authenticated
  with check (gardener_id is null);
