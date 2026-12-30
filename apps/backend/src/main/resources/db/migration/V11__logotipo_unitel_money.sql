-- O logótipo anterior do Unitel Money tem as letras brancas e parecia cortado sobre fundo branco.
-- O ficheiro de seed só cria serviços novos, por isso o endereço é trocado aqui nos que já existem.
update service_versions
set logo = 'https://nalogoo.com/api/logo/75/principal.png'
where logo = 'https://nalogoo.com/api/logo/75/default.svg';

-- As publicações guardam uma cópia do endereço, que é a que os SDKs recebem.
update flow_versions
set content = replace(content::text, '"https://nalogoo.com/api/logo/75/default.svg"', '"https://nalogoo.com/api/logo/75/principal.png"')::jsonb
where content::text like '%"https://nalogoo.com/api/logo/75/default.svg"%';
