-- O backend que os SDKs usam quando o código da aplicação não indica um. Vazio é o da plataforma.
alter table projects add column base_url varchar(500);
