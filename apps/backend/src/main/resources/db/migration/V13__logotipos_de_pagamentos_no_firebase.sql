-- Os logótipos dos dois serviços de Pagamentos passaram da pasta static/logos para o Firebase.
-- O ficheiro de seed só cria serviços novos, por isso o endereço é trocado aqui nos que já existem.
create temporary table moved_logos on commit drop as
select * from (values
    ('/logos/reference-payment.png', 'https://firebasestorage.googleapis.com/v0/b/nego-ango-dev.firebasestorage.app/o/logotipo%2Freference-payment.png?alt=media&token=359881af-fa95-4b4d-8de5-1483bb9c2dac'),
    ('/logos/state-payment.png', 'https://firebasestorage.googleapis.com/v0/b/nego-ango-dev.firebasestorage.app/o/logotipo%2Fstate-payment.png?alt=media&token=eb848fde-27db-4de0-bed3-100d4804a885')
) as changes (old_logo, new_logo);

update service_versions version
set logo = moved.new_logo
from moved_logos moved
where version.logo = moved.old_logo;

-- As publicações guardam uma cópia do endereço, que é a que os SDKs recebem.
update flow_versions
set content = replace(replace(content::text,
        '"/logos/reference-payment.png"', '"https://firebasestorage.googleapis.com/v0/b/nego-ango-dev.firebasestorage.app/o/logotipo%2Freference-payment.png?alt=media&token=359881af-fa95-4b4d-8de5-1483bb9c2dac"'),
        '"/logos/state-payment.png"', '"https://firebasestorage.googleapis.com/v0/b/nego-ango-dev.firebasestorage.app/o/logotipo%2Fstate-payment.png?alt=media&token=eb848fde-27db-4de0-bed3-100d4804a885"')::jsonb
where content::text like '%"/logos/reference-payment.png"%'
    or content::text like '%"/logos/state-payment.png"%';
