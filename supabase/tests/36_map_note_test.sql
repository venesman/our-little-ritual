-- "Where we are": each person's map bubble; only the two of you can read it.
\set ON_ERROR_STOP 1
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set D '00000000-0000-0000-0000-00000000000d'
select set_config('request.jwt.claim.sub', :'A', false);
set role authenticated;
select public.set_map_note('  Miss you my love 🤍  ');
select tests.expect_error($$select public.set_map_note(repeat('x', 81))$$, '80 characters');
reset role;
select tests.expect((select map_note = 'Miss you my love 🤍' and map_note_at is not null from public.profiles where id = :'A'), 'saved, trimmed');

select set_config('request.jwt.claim.sub', :'B', false);
set role authenticated;
select tests.expect((select map_note from public.profiles where id = :'A') = 'Miss you my love 🤍', 'partner sees it');
reset role;
select set_config('request.jwt.claim.sub', :'D', false);
set role authenticated;
select tests.expect((select count(*) from public.profiles where id = :'A') = 0, 'another couple cannot');
select tests.expect_error(format('update public.profiles set map_note = %L where id = %L', 'hi', :'A'), 'permission denied');
reset role;
select set_config('request.jwt.claim.sub', :'A', false);
set role authenticated;
select public.set_map_note('');
reset role;
select tests.expect((select map_note = '' and map_note_at is null from public.profiles where id = :'A'), 'cleared');
