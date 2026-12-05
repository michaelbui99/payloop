create table bank_profiles (
    id uuid primary key,
    tenant_id uuid not null references tenants (id) on delete cascade,
    name text not null,
    column_mapping jsonb not null default '{}'::jsonb,
    delimiter text not null default ',',
    date_format text not null default 'yyyy-MM-dd',
    decimal_separator text not null default '.',
    created_at timestamptz not null default now(),
    constraint bank_profiles_tenant_id_name_key unique (tenant_id, name)
);
