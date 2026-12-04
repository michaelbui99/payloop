insert into tenants (id, name)
values ('00000000-0000-0000-0000-000000000001', 'Default tenant')
on conflict (id) do nothing;
