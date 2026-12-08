-- Marketing attribution for enquiries: which campaign, search or referrer brought the visitor.
-- Holds only campaign parameters and page paths (no personal data). Capped in size.
alter table public.appointment_enquiries
  add column if not exists attribution jsonb not null default '{}'::jsonb;
alter table public.contact_enquiries
  add column if not exists attribution jsonb not null default '{}'::jsonb;

alter table public.appointment_enquiries
  add constraint appointment_attribution_shape check (jsonb_typeof(attribution) = 'object' and length(attribution::text) <= 2000);
alter table public.contact_enquiries
  add constraint contact_attribution_shape check (jsonb_typeof(attribution) = 'object' and length(attribution::text) <= 2000);

-- Channel derived from the attribution, for reporting
create or replace function public.enquiry_channel(a jsonb) returns text
language sql immutable as $$
  select case
    when coalesce(a->>'gclid', '') <> '' or lower(coalesce(a->>'utm_medium','')) in ('cpc','ppc','paid','paid_search') then 'Paid search'
    when lower(coalesce(a->>'utm_medium','')) in ('paid_social','social_paid') or coalesce(a->>'fbclid','') <> '' then 'Paid social'
    when lower(coalesce(a->>'utm_source','')) in ('google_business','gbp','google_maps') then 'Google Business Profile'
    when lower(coalesce(a->>'utm_medium','')) in ('social','organic_social') then 'Social'
    when lower(coalesce(a->>'utm_medium','')) = 'email' then 'Email'
    when coalesce(a->>'utm_source','') <> '' then 'Campaign: ' || left(a->>'utm_source', 40)
    when coalesce(a->>'referrer','') ~* '(google|bing|duckduckgo|yahoo)\.' then 'Organic search'
    when coalesce(a->>'referrer','') ~* '(chatgpt|perplexity|gemini|copilot|claude)\.' then 'AI assistant'
    when coalesce(a->>'referrer','') ~* '(facebook|instagram|whatsapp|t\.co|twitter|x\.com|linkedin|youtube)' then 'Social'
    when coalesce(a->>'referrer','') <> '' then 'Referral'
    else 'Direct'
  end
$$;
grant execute on function public.enquiry_channel(jsonb) to authenticated;
