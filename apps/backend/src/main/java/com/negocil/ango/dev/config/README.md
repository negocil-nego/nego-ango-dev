# config

- **`SecurityConfig`**: diz quem pode usar cada rota. O que não está na lista é recusado (`denyAll`). Também permite que os SDKs chamem `/api/public/**` a partir de qualquer site (CORS).
- **`AngoProperties`**: lê a secção `ango` do `application.yaml`.
- **`DocumentLimits`**: limita os pedidos por minuto de cada conta nas rotas dos documentos. Os valores estão em `ango.limits`.
- **`OpenApiConfig`**: título e descrição da documentação. As rotas que aparecem escolhem-se em `springdoc.paths-to-match`.
- **`SeedLoader`**: carrega os [ficheiros de seed](../../../../../../resources/db/seed/README.md) ao arrancar. Cria os administradores, só quando ainda não há utilizadores, e deixa o catálogo ao `CatalogSeeder`.
- **`SeedFiles`**: lê e verifica os ficheiros. O `Seed` tem a forma de um ficheiro, o `SeedForms` junta os campos aos formulários, o `SeedNumbers` trata dos `id`, o `SeedUuids` recusa uuids repetidos e o `SharedForms` troca cada `formKey` pelo formulário partilhado do `nego-seed.json`.
