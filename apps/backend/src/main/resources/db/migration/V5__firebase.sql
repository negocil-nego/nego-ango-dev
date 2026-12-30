-- O mesmo identificador do Firebase serve para quem entra com o Google e para quem entra com email e senha.
alter table users rename column google_id to firebase_uid;
