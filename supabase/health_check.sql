-- Our Little Ritual: notification health check (read-only)
with mig as (select
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'remind_love') m32,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'quiet_start') m33,
  exists (select 1 from pg_constraint where conname = 'whims_currency_check') m34,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'whims' and column_name = 'occasion') m35)
select '1. Updates run' as "check", format('0032 %s · 0033 %s · 0034 %s · 0035 %s', m32, m33, m34, m35) as result from mig
union all
select '2. 5-minute check', coalesce((select schedule || ' · on: ' || active from cron.job where jobname = 'olr-reminders'), 'NOT SCHEDULED')
union all
select '3. Last check ran', coalesce((select to_char(d.start_time at time zone 'Asia/Kuching', 'DD Mon HH24:MI') || ' · ' || d.status
   from cron.job_run_details d join cron.job j on j.jobid = d.jobid where j.jobname = 'olr-reminders' order by d.start_time desc limit 1), 'never')
union all
select '4. Function replies', coalesce((select string_agg(coalesce(r.status_code::text, 'no reply') || ' ' || left(coalesce(r.content, r.error_msg, ''), 50), ' | ')
   from (select * from net._http_response order by created desc limit 3) r), 'none yet')
union all
select '5. Phones signed up', coalesce((select string_agg(p.display_name || ': ' || s.n, ' · ')
   from (select user_id, count(*) n from public.push_subscriptions group by user_id) s join public.profiles p on p.id = s.user_id), 'none')
union all
select '6. Hearts: how fast', coalesce((select string_agg(to_char(l.sent_at at time zone 'Asia/Kuching', 'DD Mon HH24:MI') || ' to ' || p.display_name || ' after '
     || greatest(0, extract(epoch from l.sent_at - (select max(n.created_at) from public.nudges n where n.created_at <= l.sent_at and n.sender_id <> l.user_id)))::int || 's', ' · ' order by l.sent_at desc)
   from (select * from public.reminder_log where kind = 'love' order by sent_at desc limit 5) l join public.profiles p on p.id = l.user_id), 'no hearts yet');
