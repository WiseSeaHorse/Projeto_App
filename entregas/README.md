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

## Estado atual

A tela inicial só verifica a disponibilidade do endpoint Auth do Supabase. Login, tabelas, RLS, cadastros e deploy ainda não foram implementados. Não há dados de demonstração.

## Backup

O processo de backup e restauração será documentado na fase de relatórios, antes do uso operacional do sistema.