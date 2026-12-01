-- Hardening: validate profile input, constrain generations, lock down the signup trigger.

-- 1. Normalise any pre-existing rows so the new constraints can be added safely.
update public.profiles
set user_type = 'Regular person'
where user_type not in (
  'Regular person','Tenant','Landlord','Employee','Employer',
  'Service Provider','Client','Business Partner','Lawyer','Business Owner'
);
update public.profiles set full_name = left(full_name, 100) where char_length(full_name) > 100;

-- 2. Constraints on profiles.
alter table public.profiles
  add constraint profiles_user_type_check check (user_type in (
    'Regular person','Tenant','Landlord','Employee','Employer',
    'Service Provider','Client','Business Partner','Lawyer','Business Owner'
  )),
  add constraint profiles_full_name_len check (char_length(full_name) <= 100);

-- 3. Signup trigger: never trust raw_user_meta_data. Whitelist user_type, clamp full_name.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_type text := new.raw_user_meta_data->>'user_type';
  v_name text := left(btrim(coalesce(new.raw_user_meta_data->>'full_name', '')), 100);
begin
  if v_type is null or v_type not in (
    'Regular person','Tenant','Landlord','Employee','Employer',
    'Service Provider','Client','Business Partner','Lawyer','Business Owner'
  ) then
    v_type := 'Regular person';
  end if;

  insert into public.profiles (id, full_name, user_type)
  values (new.id, v_name, v_type);
  return new;
end;
$$;

-- The trigger function must not be callable through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 4. Profile updates may not change ownership.
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- 5. Constrain generations (rows are written by the server, but RLS still lets users insert their own).
alter table public.generations
  add constraint generations_feature_check
    check (feature in ('draft','scan','plain','negotiate','clauses')),
  add constraint generations_title_len check (char_length(title) <= 200),
  add constraint generations_output_len check (char_length(output) <= 100000);
