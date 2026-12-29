# config

- **`SecurityConfig`**: diz quem pode usar cada rota. O que não está na lista é recusado (`denyAll`). Também permite que os SDKs chamem `/api/public/**` a partir de qualquer site (CORS).
- **`AngoProperties`**: lê a secção `ango` do `application.yaml`.
- **`OpenApiConfig`**: título e descrição da documentação. As rotas que aparecem escolhem-se em `springdoc.paths-to-match`.
- **`SeedLoader`**: carrega o `nego-seed.json`, só quando ainda não há utilizadores. Cria os administradores e deixa o catálogo ao `CatalogSeeder`. O `Seed` tem a forma do ficheiro.
