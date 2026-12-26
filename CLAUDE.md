Este projecto a idea dele a disponibilizar uma plataforma de intergracao de servicos de api.


/apps/web-client
Neste projecto tem uma interface que funcionar como n8n a ideia de arrastar/soltar de modo que
atender as modelagem em que esta em "apps/backend/src/main/resources/db/seed/nego-seed.json"
de forma que tenha grupos de servicos que possam ter dentro dela varioes servicos que pode
ser criar o formulario de forma que podes definir os campos de uso.

A idea que os utilizadores possam projectos que sao gerados as chaves da API que serao colocados
no as aplicacoes de libs "/libs" de forma que o fluxo de servicos e formulario seja apresentados
nessas libs em modo embedding.

/apps/web-admin
Neste projecto e o painel administrativo onde os usuarios poderao fazer a gestao da plataforma
como a gestao de servicos, grupos de servicos, usuarios, etc. 
Mas nesse projecto deves fazer que o utilizador tenha a duas visualizacoes uma que o modo de visualizao
de gestao admin e outro no modo n8n como no projecto "/apps/web-client", tenta reaproveitar os codigos

/apps/backend
Para este projeto esta a usar java springboot, por favor adicione o springdoc-openapi para gerar a documentacao 
apenas para endpoints que nao estao protegidos por autenticacao e o backend para anteder as rotas de
de admin e as rotas de client

Esse fluxo sera apresentado em libs de flutter, react native, react para serem um embedding,
porque a ideia deste projecto e fornecer um sdk para essas linguagens de forma que os sistema
nao irao se preocupar com os fluxos