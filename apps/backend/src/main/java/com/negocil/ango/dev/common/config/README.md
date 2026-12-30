# config

- **`SecurityConfig`**: diz quem pode usar cada rota. O que não está na lista é recusado (`denyAll`). Um administrador só usa `/api/client/**` com a permissão do editor, `EDITOR_USE`. As permissões de `/api/admin/**` estão em cada rota, no `@Requires`. Também permite que os SDKs chamem `/api/public/**` a partir de qualquer site (CORS).
- **`AngoProperties`**: lê a secção `ango` do `application.yaml`.
- **`AccountLimits`**: limita os pedidos por minuto de cada conta. Cada lado aplica-o às suas rotas: `DocumentLimits` em `common/document`, `ClientLimits` em `client/config` e `AdminLimits` em `admin/config`. Os valores estão em `ango.limits`.
- **`OpenApiConfig`**: título e descrição da documentação. As rotas que aparecem escolhem-se em `springdoc.paths-to-match`.
