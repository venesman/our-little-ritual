-- A link on a Scrapbook memory: only the two of you.
\set ON_ERROR_STOP 1
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set D '00000000-0000-0000-0000-00000000000d'
select set_config('request.jwt.claim.sub', :'B', false);
set role authenticated;
select public.save_moment(null, 'Your birthday website', '', '2026-12-01', null, 'Made with love') as m \gset
select public.set_moment_link(:'m', 'jonatan.example/for-vee', 'Open your birthday website 🎂');
select tests.expect_error(format('select public.set_moment_link(%L, %L)', :'m', 'not a link with spaces'), 'look right');
reset role;
select tests.expect((select link_url = 'https://jonatan.example/for-vee' and link_label like 'Open your%' from public.moments where id = :'m'), 'saved, https added');

select set_config('request.jwt.claim.sub', :'A', false);
set role authenticated;
select tests.expect((select link_url from public.moments where id = :'m') = 'https://jonatan.example/for-vee', 'partner can open it');
reset role;
select set_config('request.jwt.claim.sub', :'D', false);
set role authenticated;
select tests.expect((select count(*) from public.moments where id = :'m') = 0, 'another couple cannot see it');
select tests.expect_error(format('select public.set_moment_link(%L, %L)', :'m', 'https://evil.example'), 'couldn''t find');
reset role;
select set_config('request.jwt.claim.sub', :'A', false);
set role authenticated;
select public.set_moment_link(:'m', '', 'x');
reset role;
select tests.expect((select link_url is null and link_label is null from public.moments where id = :'m'), 'removed');
