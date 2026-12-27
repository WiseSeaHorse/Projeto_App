# Plano de Execução — passo a passo por fase

Complementa o AGENTS.md (regras). Aqui está **como executar**. Trabalhe uma fase por vez.
Uma fase só termina quando todos os itens de "Pronto quando" forem verdadeiros.
Ao terminar, marque a fase no roadmap do AGENTS.md.

## Estrutura de pastas alvo

```
entregas/
├─ AGENTS.md
├─ PLANO_EXECUCAO.md
├─ README.md
├─ .env                 (não vai para o Git)
├─ .env.example
├─ .opencode/agents/
├─ supabase/
│  ├─ migrations/       (0001_base.sql, 0002_pedidos.sql, ...)
│  └─ backup/           (scripts de backup)
├─ src/
│  ├─ db/               (IndexedDB local e migrações)
│  ├─ sync/             (fila de sincronização)
│  ├─ location/         (leitura única da localização)
│  ├─ services/         (supabase, mercados, pedidos, rotas...)
│  ├─ screens/
│  ├─ components/
│  └─ utils/            (datas)
└─ __tests__/
```

---

## Fase 0 — Ambiente

Passos
1. Instalar Node.js (LTS), VS Code, Git.
2. Criar contas gratuitas: GitHub, Supabase, Expo.
3. Supabase: novo projeto, região **South America (São Paulo)**. Guardar a *Project URL* e a chave *anon*.
4. Criar o app:
   ```bash
   npx create-expo-app@latest entregas --template blank-typescript
   cd entregas
   npx expo install expo-location expo-crypto
   npm install @supabase/supabase-js
   npm install -D jest ts-jest @types/jest
   ```
5. Criar `.env` e `.env.example` com `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Colocar `.env` no `.gitignore`.
6. `git init`, primeiro commit, repositório privado no GitHub.
7. Testar no navegador do celular (o endereço publicado precisa ser HTTPS para pedir localização).

Pronto quando: o app abre no celular e a conexão com o Supabase responde (consulta simples sem erro).

## Fase 1 — Fundação (agentes: db, mobile)

Passos
1. `db`: migração `0001_base.sql` com customers, products, product_categories, vehicles e histórico de preço. RLS ativo em tudo.
2. Aplicar no SQL Editor do Supabase e conferir as tabelas.
3. Criar o usuário no Supabase Auth (Authentication > Users).
4. `mobile`: tela de login, sessão no navegador, logout.
5. IndexedDB local com as mesmas tabelas de cadastro (cache).
6. Telas: lista e cadastro de mercados (nome + telefone), produtos (com histórico de preço).
7. Script de backup `supabase/backup/backup.md` ou `.sh` com `pg_dump` e instruções de restauração.

Pronto quando
- Login funciona e, sem login, o banco recusa leitura (testar RLS).
- Cadastrar, editar e desativar mercado e produto funciona e aparece na nuvem.
- Alterar preço gera registro no histórico.
- Um backup foi gerado e a restauração foi testada.

## Fase 2 — Pedidos (agentes: db, mobile, reviewer)

Passos
1. `db`: `0002_pedidos.sql` com orders, order_items, order_status_history.
2. Número de pedido único e legível.
3. Tela de novo pedido: escolher mercado, adicionar itens, quantidade, total automático, data de entrega, observação.
4. Status com os 8 valores do AGENTS.md; cada mudança grava histórico (data, hora, usuário).
5. Repetir pedido anterior (quantidades editáveis).
6. Testes: preço preservado após alterar preço do produto; transições de status.

Pronto quando
- Alterar o preço de um produto NÃO muda pedidos antigos.
- O histórico de status mostra todas as mudanças.
- Pedido funciona offline e sincroniza depois (versão simples da fila já ativa).

## Fase 3 — Rotas (agentes: db, mobile)

Passos
1. `db`: `0003_rotas.sql` com routes, route_stops, route_executions.
2. Cadastro de rota por dia da semana, com mercados e ordem (reordenável).
3. Associar pedidos à rota do dia.
4. Botão de navegação com o link do Google Maps (`destination=lat,lng`); sem coordenadas, usar o nome do mercado e avisar.
5. Adicionar mercado extra durante o dia (visita adicional, sem bloqueio).
6. Mapa simples (Leaflet/OSM) com os mercados que já têm localização.

Pronto quando: a rota de segunda tem seus mercados em ordem, o botão abre o Google Maps e um mercado extra pode ser incluído.

## Fase 4 — PWA, offline, localização e entrega (agentes: gps-sync, mobile, reviewer)

4A — App instalável e sincronização
1. Manifest, ícones e service worker; publicar na Cloudflare Pages.
2. Fila `sync_queue` no IndexedDB; todo evento com UUID gerado no celular.
3. Envio em lotes com upsert por UUID; novas tentativas; ordem preservada.
4. Indicador de pendentes e última sincronização na tela.

4B — Localização e entrega
1. Ao abrir pedido de mercado sem localização: perguntar se está no local e salvar só com confirmação.
2. Botão "corrigir localização" na página do mercado, com histórico.
3. Tela de entrega: pedido x entregue x faltante, parcial, não realizada, motivo.
4. Concluir entrega: data, hora e localização (se disponível); atualizar status do pedido.

Pronto quando
- O app é adicionado à tela inicial do celular e abre em modo avião.
- Registros criados offline sincronizam sem duplicar.
- Mercado visitado ganhou localização e aparece no mapa (o mapa precisa de internet).
- Negar a permissão de localização não impede o pedido nem a entrega.

## Fase 5 — Trocas, devoluções e ocorrências (agentes: db, mobile)

Passos
1. `db`: migração com returns, return_items, exchange_items, occurrences, attachments.
2. Telas ligadas à entrega e ao mercado.
3. Fotos: tirar, **comprimir** e enviar ao Supabase Storage (1 GB gratuito).
4. Histórico de trocas/devoluções na página do mercado.

Pronto quando: registrar troca com foto offline, sincronizar e ver no histórico do mercado.

## Fase 6 — Relatórios (agentes: relatorios, db, mobile)

Passos
1. Relatórios de pedidos, entregas, trocas e devoluções, com filtros.
2. Exportação Excel (SheetJS) e PDF (impressão do navegador).

Pronto quando: os relatórios filtram e exportam sem erro.

## Fase 7 — Painel web e inteligência de rotas (adiada)

Só começar depois das fases 1 a 6 estáveis e com dados reais acumulados.
1. Painel Next.js na Cloudflare Pages lendo o mesmo Supabase (login + RLS).
2. Dashboard, mapa de mercados e relatórios.
3. Inteligência de rotas por SQL/estatística, com motivo objetivo em cada classificação e sugestões que dependem de aprovação.

---

## Prompts prontos para o orquestrador

- "Vamos começar a Fase 0. Me guie pelo ambiente, um passo por vez."
- "Fase 1: peça ao db a migração 0001 e me explique como aplicar no Supabase."
- "Fase 4A: implemente a fila de sincronização e os testes de deduplicação."
- "Peça ao reviewer para revisar tudo o que foi feito nesta fase."
- "Atualize o roadmap do AGENTS.md com o que foi concluído."

## Rotina ao fim de cada sessão

1. Rodar testes e checagem de tipos (`npx tsc --noEmit`, `npx jest`).
2. Commit com mensagem clara.
3. Atualizar o roadmap e anotar pendências no README.
4. Se mexeu no banco: gerar novo backup.
