# seed

Carrega os [ficheiros de seed](../../../../../../../resources/db/seed/README.md) ao arrancar.

- **`SeedLoader`**: cria os administradores, só quando ainda não há utilizadores, e deixa o catálogo ao `CatalogSeeder`.
- **`CatalogSeeder`**: cria os grupos, os formulários e os serviços que ainda não existem.
- **`SeedFiles`**: lê e verifica os ficheiros. O `Seed` tem a forma de um ficheiro, o `SeedForms` junta os campos aos formulários, o `SeedNumbers` trata dos `id`, o `SeedUuids` recusa uuids repetidos e o `SharedForms` troca cada `formKey` pelo formulário partilhado do `nego-seed.json`.

Está no `admin` porque é a plataforma, e não os clientes, que cria este catálogo.
