-- Sahaay demo: paste all of this into the Supabase SQL Editor and click Run.
-- It is safe to run more than once. All content is fictional.

create table if not exists public.sahaay_faqs (
  id text primary key,
  question text not null,
  summary text not null,
  answer text not null,
  keywords text[] not null default '{}',
  sort_order integer not null default 0
);

-- Visitors can read the FAQs, but cannot add, change or delete them.
alter table public.sahaay_faqs enable row level security;
revoke all on public.sahaay_faqs from anon, authenticated;
grant select on public.sahaay_faqs to anon, authenticated;

drop policy if exists "Anyone can read the demo FAQs" on public.sahaay_faqs;
create policy "Anyone can read the demo FAQs"
  on public.sahaay_faqs for select
  to anon, authenticated
  using (true);

insert into public.sahaay_faqs (id, question, summary, answer, keywords, sort_order)
values
  (
    'tracking',
    'Where is my order?',
    'Check the progress of a sample order.',
    'Sample order DEMO-1001 has left our warehouse and should arrive in 2 days.',
    array['track', 'where is my', 'where''s my', 'arrive', 'status', 'parcel', 'demo-1001'],
    1
  ),
  (
    'returns',
    'How do I return an item?',
    'See the sample returns and refunds policy.',
    'In this demo shop, you can return an unused item within 14 days. Refunds take 5 working days after we receive it.',
    array['return', 'refund', 'where is my refund', 'where''s my refund', 'money back', 'send back', 'exchange'],
    2
  ),
  (
    'address',
    'Can I change my delivery address?',
    'Find out when an address can be updated.',
    'Yes, in this demo shop you can change the address until the order leaves the warehouse. Please don''t type a real address here.',
    array['address', 'wrong house', 'moved', 'moving'],
    3
  )
on conflict (id) do nothing;
