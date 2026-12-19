-- payments.sql — شغّله مرة واحدة من Supabase: SQL Editor ← New query ← Run (بعد schema.sql)
-- جدول المشتريات الحقيقية من Tebex. اللي بيكتب فيه دالة tebex-webhook بس (بمفتاح السيرفر)،
-- واللاعب يقدر يشوف مشترياته ويستلمها مرة واحدة عن طريق claim_purchases().

create table if not exists public.purchases (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sku text not null check (char_length(sku) between 1 and 40),
  txn_id text not null,
  amount numeric(10,2),
  currency text,
  status text not null default 'paid' check (status in ('paid','refunded','disputed')),
  claimed boolean not null default false,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (txn_id, sku)
);
create index if not exists purchases_user_idx on public.purchases (user_id, claimed);

alter table public.purchases enable row level security;
drop policy if exists "purchases read own" on public.purchases;
create policy "purchases read own" on public.purchases for select to authenticated using (user_id = auth.uid());
revoke all on public.purchases from anon;
revoke insert, update, delete on public.purchases from authenticated;
grant select on public.purchases to authenticated;

-- يرجّع المشتريات المدفوعة اللي لسه ما اتستلمتش ويعلّمها إنها اتستلمت (مرة واحدة بس)
create or replace function public.claim_purchases()
returns table (id bigint, sku text)
language sql security definer set search_path = public as $$
  update public.purchases p set claimed = true, claimed_at = now()
  where p.user_id = auth.uid() and p.claimed = false and p.status = 'paid'
  returning p.id, p.sku;
$$;
revoke all on function public.claim_purchases() from public, anon;
grant execute on function public.claim_purchases() to authenticated;

do $$ begin
  begin alter publication supabase_realtime add table public.purchases; exception when duplicate_object then null; end;
end $$;
