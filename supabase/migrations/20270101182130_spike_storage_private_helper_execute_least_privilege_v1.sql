-- Restrict private Storage membership helpers to authenticated callers.
-- Existing authenticated grants are preserved explicitly; anonymous access
-- inherited from PUBLIC is removed. RLS policies using these helpers apply
-- only to authenticated Storage requests.
revoke execute on function private.can_view_conversation_path(text) from public;
revoke execute on function private.can_view_post_media_path(text) from public;
revoke execute on function private.can_view_room_path(text) from public;

grant execute on function private.can_view_conversation_path(text) to authenticated;
grant execute on function private.can_view_post_media_path(text) to authenticated;
grant execute on function private.can_view_room_path(text) to authenticated;

do $verify$
begin
  if has_function_privilege('anon', 'private.can_view_conversation_path(text)', 'EXECUTE')
     or has_function_privilege('anon', 'private.can_view_post_media_path(text)', 'EXECUTE')
     or has_function_privilege('anon', 'private.can_view_room_path(text)', 'EXECUTE') then
    raise exception 'Anonymous execution remains enabled for a private Storage helper';
  end if;
  if not has_function_privilege('authenticated', 'private.can_view_conversation_path(text)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'private.can_view_post_media_path(text)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'private.can_view_room_path(text)', 'EXECUTE') then
    raise exception 'Authenticated execution was not preserved for a private Storage helper';
  end if;
end
$verify$;
