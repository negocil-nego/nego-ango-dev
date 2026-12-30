-- Identificador da conta Google no Firebase. Fica vazio em quem criou conta com email e senha.
alter table users add column google_id varchar(128) unique;
