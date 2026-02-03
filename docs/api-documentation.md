api-documentation.md
Abaixo está o arquivo Markdown com a documentação completa da API REST para o schema public do seu projeto Supabase. Copie todo o conteúdo e salve em um arquivo chamado api-documentation.md localmente. (Se preferir que eu gere novamente com mais detalhes ou incluir amostras de resposta, diga.)

API REST — Schema: public
Base URL:
https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1

ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhrYml2YnR2b3lxbnNocWN5cm9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5MjI0NTgsImV4cCI6MjA4NTQ5ODQ1OH0.Xi1eZYuCkZtKKoXlhocF1CpwyebpJDcvhGX5ou7kEu4



Este documento lista todos os endpoints REST para as tabelas no schema public.
Por padrão as relações retornam apenas os IDs para evitar payloads grandes. Use subselects no parâmetro select para obter objetos completos quando realmente necessário.
Exemplos fornecem chamadas em curl e supabase-js.
As tabelas cobertas: restaurantes, categorias, tamanhos, itens, precos, complementos, complementos_opcoes, sync_logs, item_matches.
Observação sobre RLS

A maioria das tabelas tem RLS desabilitado. Se habilitar RLS, garanta políticas para anon/authenticated conforme o uso; caso contrário, você verá 401/403.
1 — restaurantes
Campos principais

id: integer (PK)
geraldo_id: integer
ifood_uuid: text
nome: varchar
avatar_url: text
telefones, celulares: varchar
geraldo_link, vitrine_link: text
created_at: timestamp
updated_at: timestamp
Endpoints

GET /restaurantes
GET /restaurantes?id=eq.
POST /restaurantes
PATCH /restaurantes?id=eq.
DELETE /restaurantes?id=eq.
Recomendação para evitar payloads grandes

Ao incluir categorias/itens, retornar só os ids: ?select=id,nome,categorias(id)
Exemplo curl — listar restaurantes com apenas IDs das categorias: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/restaurantes?select=id,nome,categorias(id)"
-H "apikey: <ANON_KEY>"
-H "Authorization: Bearer <ANON_KEY>"
-H "Accept: application/json"

Exemplo supabase-js: const { data, error } = await supabase .from('restaurantes') .select('id, nome, categorias(id)');

Criar (curl): curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/restaurantes"
-H "apikey: <ANON_KEY>"
-H "Authorization: Bearer <ANON_KEY>"
-H "Content-Type: application/json"
-d '{"nome":"Meu Restaurante","geraldo_id":123}'

Criar (supabase-js): const { data, error } = await supabase .from('restaurantes') .insert([{ nome: 'Meu Restaurante', geraldo_id: 123 }]);

2 — categorias
Campos principais

id: integer (PK)
restaurante_id: integer (FK → restaurantes.id)
origem: varchar (geraldo | ifood)
origem_id: text
nome: varchar
status: integer
created_at, updated_at
Endpoints

GET /categorias
GET /categorias?id=eq.
POST /categorias
PATCH /categorias?id=eq.
DELETE /categorias?id=eq.
Recomendação

Retorne por padrão restaurante_id (ID) em vez de objeto restaurante: ?select=id,nome,restaurante_id
Exemplo curl: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/categorias?select=id,nome,restaurante_id"
-H "apikey: <ANON_KEY>"
-H "Authorization: Bearer <ANON_KEY>"
-H "Accept: application/json"

Exemplo supabase-js: const { data, error } = await supabase .from('categorias') .select('id, nome, restaurante_id');

3 — tamanhos
Campos principais

id: integer (PK)
categoria_id: integer (FK → categorias.id)
origem_id: integer
nome: varchar
status: integer
ordem: integer
Endpoint exemplo: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/tamanhos?select=id,nome,categoria_id"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>" -H "Accept: application/json"

supabase-js: const { data, error } = await supabase .from('tamanhos') .select('id, nome, categoria_id');

4 — itens
Campos principais

id: integer (PK)
categoria_id: integer (FK → categorias.id)
origem_id: text
nome: varchar
descricao: text
imagem_url: text
created_at, updated_at
Observação

Possui muitos registros (~12k). Recomenda-se retornar apenas IDs de relações por padrão.
Exemplo curl — itens com apenas ids de preços: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/itens?select=id,nome,categoria_id,precos(id)"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>" -H "Accept: application/json"

Exemplo supabase-js: const { data, error } = await supabase .from('itens') .select('id, nome, categoria_id, precos(id)') .range(0, 49); // pagina 1, 50 itens

Paginação e filtros recomendados

?limit=50&offset=0 ou em supabase-js .range(0,49)
Filtrar por categoria: ?categoria_id=eq.
Ordenar: ?order=created_at.desc
5 — precos
Campos principais

id: integer (PK)
item_id: integer (FK → itens.id)
tamanho_nome: varchar (default 'Padrão')
valor: numeric
Exemplo curl: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/precos?select=id,item_id,valor"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>"

supabase-js: const { data, error } = await supabase .from('precos') .select('id, item_id, valor');

6 — complementos
Campos principais

id: integer (PK)
item_id: integer (FK → itens.id)
origem_id: text
nome: varchar
min_qty, max_qty: integer
is_required: boolean
Recomendação

Retornar opções apenas como ids: ?select=id,nome,item_id,complementos_opcoes(id)
Exemplo curl: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/complementos?select=id,nome,item_id,complementos_opcoes(id)"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>"

supabase-js: const { data, error } = await supabase .from('complementos') .select('id, nome, item_id, complementos_opcoes(id)');

7 — complementos_opcoes
Campos principais

id: integer (PK)
complemento_id: integer (FK → complementos.id)
origem_id: text
nome: varchar
preco: numeric
Exemplo curl: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/complementos_opcoes?select=id,complemento_id,nome,preco"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>"

supabase-js: const { data, error } = await supabase .from('complementos_opcoes') .select('id, complemento_id, nome, preco');

8 — sync_logs
Campos principais

id: integer (PK)
restaurante_id: integer
origem: varchar
status: varchar
registros: integer
detalhes: jsonb
created_at: timestamp
Exemplo curl: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/sync_logs?select=id,restaurante_id,origem,status,registros,created_at"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>"

supabase-js: const { data, error } = await supabase .from('sync_logs') .select('id, restaurante_id, origem, status, registros, created_at');

9 — item_matches
Campos principais

id: integer (PK)
restaurante_id: integer
item_geraldo_id: integer
item_ifood_id: integer
confianca: integer
status: varchar (default 'auto')
match_por: varchar
created_at, updated_at
Exemplo curl: curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/item_matches?select=id,restaurante_id,item_geraldo_id,item_ifood_id,confianca,status"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>"

supabase-js: const { data, error } = await supabase .from('item_matches') .select('id,restaurante_id,item_geraldo_id,item_ifood_id,confianca,status');

Exemplos e padrões úteis
Trazer apenas ids das relações (padrão recomendado)

?select=id,nome,categorias(id)
Trazer relações completas (usar com cautela)

?select=id,nome,categorias(id,nome,itens(id,nome,precos(id,valor)))
Paginação

?limit=50&offset=0
supabase-js: .range(0,49)
Ordenação

?order=created_at.desc
Filtros

?restaurante_id=eq.
?nome=ilike.pizza
Seleção de campos específicos

?select=id,nome,imagem_url
Exemplo supabase-js — buscar itens de uma categoria com paginação e apenas ids de preços: const { data, error } = await supabase .from('itens') .select('id, nome, precos(id)') .eq('categoria_id', 10) .range(0, 49);

Exemplo curl — buscar restaurante com categorias (somente ids): curl -s "https://xkbivbtvoyqnshqcyrol.supabase.co/rest/v1/restaurantes?select=id,nome,categorias(id)&id=eq.1"
-H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>"

Boas práticas para evitar payloads grandes
Sempre pedir explicitamente os campos necessários via select.
Usar subselects que retornem apenas id das relações quando for exibir listagens.
Paginar resultados (limit/range).
Aplicar filtros no servidor (WHERE) para reduzir dados transferidos.
Para endpoints que precisarão retornar objetos aninhados completos (ex.: uma página de detalhe), carregar relações completas apenas na tela de detalhe — não na listagem.