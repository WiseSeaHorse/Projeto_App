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
│  ├─ db/               (SQLite local, migrações locais)
│  ├─ sync/             (fila de sincronização)
│  ├─ gps/              (tarefa em segundo plano, distância)
│  ├─ services/         (supabase, mercados, pedidos, rotas...)
│  ├─ screens/
│  ├─ components/
│  └─ utils/            (haversine, combustivel, datas)
└─ __tests__/
```

---

## Fase 0 — Ambiente

Passos
1. Instalar Node.js (LTS), VS Code, Git e Android Studio (com Android SDK).
2. Criar contas gratuitas: GitHub, Supabase, Expo.
3. Supabase: novo projeto, região **South America (São Paulo)**. Guardar a *Project URL* e a chave *anon*.
4. Criar o app:
   ```bash
   npx create-expo-app@latest entregas --template blank-typescript
   cd entregas
   npx expo install expo-sqlite expo-location expo-task-manager expo-secure-store expo-crypto
   npm install @supabase/supabase-js
   npm install -D jest ts-jest @types/jest
   ```
5. Criar `.env` e `.env.example` com `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Colocar `.env` no `.gitignore`.
6. `git init`, primeiro commit, repositório privado no GitHub.
7. Celular Android: ativar opções de desenvolvedor e depuração USB.
8. Testar o app base no celular (Expo Go só serve para esta verificação inicial).

Pronto quando: o app abre no celular e a conexão com o Supabase responde (consulta simples sem erro).

## Fase 1 — Fundação (agentes: db, mobile)

Passos
1. `db`: migração `0001_base.sql` com customers, products, product_categories, vehicles e histórico de preço. RLS ativo em tudo.
2. Aplicar no SQL Editor do Supabase e conferir as tabelas.
3. Criar o usuário no Supabase Auth (Authentication > Users).
4. `mobile`: tela de login, sessão em `expo-secure-store`, logout.
5. SQLite local com as mesmas tabelas de cadastro (cache).
6. Telas: lista e cadastro de mercados (nome + telefone), produtos (com histórico de preço), veículo.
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

## Fase 4 — Offline, GPS e entrega (agentes: gps-sync, mobile, reviewer)

Esta é a fase mais difícil. Divida em três entregas.

4A — Sincronização
1. Tabela local `sync_queue`; todo evento com UUID gerado no celular.
2. Envio em lotes com upsert por UUID; tentativas com recuo; ordem preservada.
3. Indicador de pendentes e última sincronização na tela.
4. Teste: criar registros em modo avião, religar a internet, conferir que não há duplicados.

4B — GPS
1. Tarefa em segundo plano com `expo-task-manager` + `expo-location`, serviço em primeiro plano com notificação.
2. Gerar o development build:
   ```bash
   npx expo prebuild
   npx expo run:android
   ```
3. Permissões de localização (primeiro plano e "o tempo todo") com explicação ao usuário.
4. Botões iniciar, pausar, retomar e encerrar rota; gravar pontos em `route_gps_points` ligados à `route_execution`.
5. Distância por Haversine descartando precisão pior que 50 m; testes unitários.
6. Orientar desativar a otimização de bateria do app (Xiaomi, Samsung).

4C — Mercado e entrega
1. Ao abrir o pedido no mercado: registrar chegada e GPS; salvar localização do mercado (com precisão e histórico).
2. Alerta se a nova localização ficar a mais de 150 m da validada; nunca substituir sozinho.
3. Tela de entrega: pedido x entregue x faltante, parcial, não realizada, motivo.
4. Concluir entrega: data, hora e localização; atualizar status do pedido.

Pronto quando
- Uma rota real de teste (de carro ou a pé, com a tela bloqueada, em modo avião por um trecho) gera trajeto contínuo e distância coerente.
- Nenhum registro duplicado após sincronizar.
- Mercado visitado ganhou localização e aparece no mapa.

## Fase 5 — Trocas, devoluções e ocorrências (agentes: db, mobile)

Passos
1. `db`: migração com returns, return_items, exchange_items, occurrences, attachments.
2. Telas ligadas à entrega e ao mercado.
3. Fotos: tirar, **comprimir** e enviar ao Supabase Storage (1 GB gratuito).
4. Histórico de trocas/devoluções na página do mercado.

Pronto quando: registrar troca com foto offline, sincronizar e ver no histórico do mercado.

## Fase 6 — Combustível, custos e relatórios (agentes: relatorios, db, mobile)

Passos
1. `db`: fuel_prices, fuel_logs, vehicle_consumption_history.
2. Cadastro de preço do litro e de abastecimentos reais.
3. Cálculo estimado por rota (`utils/combustivel.ts`) com teste: 120 km, 10 km/L, R$ 6,50 → 12 L, R$ 78,00.
4. Relatórios com filtros; exportação Excel e PDF.
5. Comparar estimativa com abastecimento e hodômetro.

Pronto quando: cada rota encerrada mostra distância, litros e custo **marcados como estimativa**, e os relatórios exportam sem erro.

## Fase 7 — Painel web e inteligência de rotas (adiada)

Só começar depois das fases 1 a 6 estáveis e com dados reais acumulados.
1. Painel Next.js na Cloudflare Pages lendo o mesmo Supabase (login + RLS).
2. Dashboard, mapa com percursos e relatórios.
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
