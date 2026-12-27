# Entregas

Aplicação web interna para mercados, produtos, pedidos, rotas e entregas. A versão atual usa React, Vite, TypeScript e Supabase; exige conexão com a internet e não mantém banco local nem fila offline.

## Requisitos

- Node.js LTS e npm
- Projeto Supabase no plano gratuito

## Configuração

1. Instale as dependências com `npm install`.
2. Se `.env` ainda não existir, copie `.env.example` para `.env`.
3. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os dados públicos do projeto.
4. Nunca use uma chave `service_role` no frontend. Valores `VITE_*` são incluídos no bundle; proteja os dados com RLS.

## Comandos

- `npm run dev`: iniciar o servidor local de desenvolvimento.
- `npm run typecheck`: validar os tipos TypeScript.
- `npm run test`: executar os testes Vitest.
- `npm run lint`: verificar o código com ESLint.
- `npm run build`: validar os tipos e gerar o bundle de produção em `dist/`.
- `npm run preview`: servir localmente o bundle gerado.

O Vite mostra a URL de acesso no terminal. Para abrir em outro dispositivo, encaminhe a porta pelo Codespace ou use um deploy HTTPS.

## Deploy de teste

Cloudflare Pages oferece hospedagem estática no plano Free, sem cartão de crédito segundo a página oficial de planos. A documentação informa limites de 20.000 arquivos por site, 25 MiB por arquivo e cinco builds concorrentes; solicitações e tráfego de arquivos estáticos são ilimitados. Os limites podem mudar, então confirme-os antes de publicar.

Crie um projeto em **Workers & Pages → Pages → Connect to Git**. Não use o fluxo de Workers com `npx wrangler deploy`: ele pode publicar os fontes sem executar o build do Vite.

Configure o projeto Pages assim:

- Diretório raiz: `entregas`
- Comando de build: `npm run build`
- Diretório de saída: `dist`
- Variáveis de build: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`

As variáveis `VITE_*` ficam visíveis no bundle. Nesta versão a entrada usa nome e senha padrão no frontend; a migração concede acesso público aos dados operacionais por políticas RLS explícitas.

## Estado atual

A Fase 1 está implementada no código: entrada com nome e senha padrão, mercados, categorias e produtos. A migração `supabase/migrations/0001_base.sql` ainda precisa ser aplicada pelo proprietário do projeto Supabase em ambiente não produtivo antes dos testes de dados reais. Não há dados de demonstração.

## Aplicação da migração da Fase 1

A migração cria tabelas com RLS e políticas públicas explícitas. Execute-a somente pelo ambiente autorizado:

1. Abra o projeto Supabase de desenvolvimento.
2. Acesse **SQL Editor**.
3. Execute o conteúdo de `supabase/migrations/0001_base.sql`.
4. Confirme as tabelas `customers`, `product_categories`, `products` e `product_price_history`.
5. Abra o app e confirme que mercados e produtos podem ser criados, editados e consultados.
6. Teste criação/edição de mercados e produtos e confirme a entrada no histórico quando o preço mudar.

Não aplique migrações diretamente em produção sem autorização explícita.

## Backup

O processo de backup e restauração será documentado na fase de relatórios, antes do uso operacional do sistema.