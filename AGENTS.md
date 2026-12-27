# Sistema de Gestão de Entregas — Distribuidora de Laticínios

Este arquivo é a fonte de verdade do projeto. Todo agente deve lê-lo antes de agir
e segui-lo à risca. Se uma tarefa conflitar com ele, pare e avise o usuário.

## 1. Objetivo

Sistema interno para uma distribuidora de iogurtes e refrigerados que atende mercados
e pequenos comércios. Gerencia mercados, produtos, pedidos, rotas por dia da semana,
entregas, trocas/devoluções, rastreamento GPS do percurso e custo estimado de combustível.

- Uso EXCLUSIVAMENTE interno. Não existe portal, app ou acesso para os mercados.
- Pedidos são registrados por funcionários da empresa.
- Inspirado no SimplyDepo, mas adaptado a esta operação.
- Usuário único no início (entregador = dono), com possibilidade de crescer depois.

## 2. Restrições obrigatórias

1. **Tudo gratuito.** Não usar serviço, biblioteca ou API que exija pagamento.
   Se algo gratuito tiver limite, documentar o limite e avisar o usuário.
2. **Banco na nuvem:** Supabase (PostgreSQL), plano gratuito, região São Paulo.
3. **Plataforma do app:** Android. (iOS exigiria conta paga; fora de escopo.)
4. **Não usar PWA** para o rastreamento. GPS em segundo plano exige app nativo (Expo development build).
5. **Fase inicial sem painel web.** Tudo no app. O painel web (Next.js) fica para a Fase 7.
6. Nunca colocar chaves/segredos no código. Usar `.env` (no `.gitignore`) e documentar em `.env.example`.
7. Nunca apresentar dados fictícios como reais. Funcionalidade não implementada deve ser dita como tal.
8. Nenhum botão sem função. Se não estiver pronto, não aparece ou aparece desativado com aviso.

## 3. Stack

| Camada | Tecnologia |
|---|---|
| App | React Native + Expo (development build) + TypeScript estrito |
| Banco na nuvem | Supabase PostgreSQL + Auth + Storage |
| Banco local | SQLite (`expo-sqlite`) como cache e fila offline |
| GPS | `expo-location` + `expo-task-manager` (segundo plano, serviço em primeiro plano) |
| Navegação | Link do Google Maps (`https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`), sem API key |
| Mapa no app | OpenStreetMap + Leaflet em WebView |
| Endereço por coordenadas | Nominatim (máx. 1 requisição/s, enviar User-Agent identificável) |
| Exportação | SheetJS (Excel) e expo-print (PDF) |
| Testes | Jest |

## 4. Arquitetura offline-first

- O app lê e grava SEMPRE primeiro no SQLite local.
- Todo evento criado no celular (entrega, troca, ponto GPS, mudança de status) recebe um **UUID gerado no celular**.
- Cada evento entra na tabela local `sync_queue` com: id, tabela, operação, payload, criado_em, tentativas, status.
- Quando houver internet, enviar em lotes com `upsert` por UUID (idempotente: reenviar não duplica).
- Preservar a ordem dos eventos (usar timestamp do dispositivo + sequência).
- Dados de referência (mercados, produtos, rota do dia) são baixados da nuvem para o cache local.
- A interface mostra quantos registros ainda não foram sincronizados e quando houve a última sincronização.
- Conflitos: o registro de execução em campo (entrega/GPS) do celular prevalece; cadastros seguem "última alteração vence" com `updated_at`.

## 5. Regras de banco de dados

- Chave primária `id uuid`. Todas as tabelas: `created_at`, `updated_at`, `deleted_at` (exclusão lógica).
- **Nunca** `DELETE` em dado operacional (pedidos, entregas, rotas, GPS, trocas). Usar `deleted_at`.
- Dinheiro: `numeric(12,2)`. Quantidades: `numeric(12,3)` se fracionável, senão `integer`.
- Timestamps em `timestamptz` (UTC no banco), exibidos em horário de Brasília (America/Sao_Paulo).
- **RLS ativado em TODAS as tabelas**, mesmo com usuário único. Regra inicial: só usuário autenticado acessa.
- Migrações SQL numeradas em `supabase/migrations/` (ex.: `0001_base.sql`). Nunca editar migração já aplicada; criar uma nova.
- `order_items` guarda `unit_price` e `product_name` da data da venda. Preço atual do produto nunca altera pedido antigo.
- Trigger para atualizar `updated_at`.
- Histórico de alterações de preço de produto, de status de pedido e de localização de mercado.
- GPS é associado à **execução da rota** (`route_executions`), não ao veículo.

### Entidades

Cadastros: users, customers, products, product_categories, vehicles
Pedidos: orders, order_items, order_status_history
Logística: routes, route_stops, route_executions, route_gps_points, deliveries, delivery_items
Trocas/devoluções: returns, return_items, exchange_items, occurrences
Combustível: fuel_prices, fuel_logs, vehicle_consumption_history
Controle: audit_logs, attachments, notifications, sync_queue

## 6. Regras de negócio

### Mercados
- Campos obrigatórios no cadastro: **nome e telefone**. Sem endereço manual.
- Localização capturada pelo GPS do celular ao abrir o pedido no mercado. Guardar latitude, longitude, data/hora, precisão e histórico.
- Se a nova localização ficar a mais de **150 m** (valor configurável) da localização validada, gerar alerta de conferência. **Nunca** substituir localização validada automaticamente.
- Geocodificação reversa (Nominatim) quando possível, apenas para exibir endereço legível.
- Página do mercado: dados, mapa, histórico de pedidos/entregas/trocas, produtos habituais, frequência, últimas visitas, observações.

### Produtos
- Nome, categoria, SKU, unidade de venda, preço, ativo/inativo, observações.
- Preço editável com histórico. Desativar em vez de apagar.
- Estrutura preparada para futuros lote, validade e estoque (não implementar agora).

### Pedidos
- Número identificador único e legível.
- Status (exatamente estes valores): `rascunho`, `pendente`, `confirmado`, `programado_para_entrega`, `em_rota`, `parcialmente_entregue`, `entregue`, `cancelado`.
- Toda mudança de status grava data, hora e usuário em `order_status_history`.
- Repetir pedido: usar pedido anterior como base, com quantidades editáveis antes de confirmar.

### Rotas
- Rotas habituais por dia da semana, com mercados em ordem sugerida, horário previsto e observações.
- Rotas **não são rígidas**: o entregador pode atender mercado fora da rota (visita adicional), sem bloqueio.
- Guardar separadamente rota planejada e rota executada: previstos, visitados, adicionais, não atendidos, sequência real, distância planejada e real.
- Permitir pausar e retomar a rota, registrando horário e motivo.

### Rastreamento GPS
- Coleta somente durante rota iniciada pelo usuário e enquanto estiver ativa. Mostrar indicação visível de que o GPS está ativo.
- Iniciar rota: registrar data/hora, rota planejada, entregador, veículo, ponto inicial.
- Registrar por ponto: latitude, longitude, timestamp, precisão, distância acumulada.
- Intervalo de captura: aproximadamente a cada 15–30 s ou 20 m de deslocamento (equilibrar bateria e volume).
- Continuar com tela bloqueada e em segundo plano. Não depender do histórico do Google Maps.
- Descartar pontos com precisão pior que **50 m** (configurável) no cálculo de distância.
- Distância total = soma dos segmentos entre pontos consecutivos (fórmula de Haversine).
- Mostrar claramente quando o GPS estiver indisponível ou impreciso.
- Encerrar rota: parar coleta, salvar trajeto, calcular distância/duração, listar mercados visitados, consolidar custo estimado, sincronizar pendências.
- **Atenção ao banco gratuito (500 MB):** gravar pontos em lote e prever rotina de arquivar/simplificar trajetos antigos.

### Entrega
- Ao abrir o mercado: registrar horário de chegada e GPS (com precisão).
- Registrar: quantidade pedida, entregue, faltante, substituição, entrega parcial, não realizada, motivo, observações.
- Ao concluir: data, hora, localização e resultado, vinculados ao pedido.
- Poucos passos, botões grandes.

### Trocas, devoluções e ocorrências
- Troca: produto devolvido, quantidade, motivo, produto de reposição, diferença de valor.
- Devolução: produto, quantidade, motivo, condição, destino da mercadoria.
- Ocorrências: mercado fechado, cliente ausente, pedido cancelado, produto faltante, mercadoria danificada, problema de acesso, divergência, outras.
- Fotos opcionais, **comprimidas no celular** antes do envio (Storage gratuito tem 1 GB).

### Combustível e custos
- Veículo: identificação, modelo, placa, combustível, consumo médio (km/L), hodômetro, situação. Estrutura aceita vários veículos.
- Preço por litro editável, com data de referência. Registro de abastecimentos reais.
- Fórmulas: `litros = distancia_km / consumo_km_l` e `custo = litros * preco_litro`.
- Exemplo de teste: 120 km, 10 km/L, R$ 6,50/L → 12 L e R$ 78,00.
- **Sempre rotular como ESTIMATIVA** na interface. Permitir comparar com abastecimentos reais e hodômetro.

### Inteligência de rotas (Fase 7)
- Sem IA paga: só SQL e estatística.
- Classificar visitas: `habitual`, `variacao`, `possivel_desvio`, `inconsistencia`.
- Sempre exibir o **motivo objetivo** da classificação. Diferença não é automaticamente erro.
- Sugestões (incluir/remover mercado de rota, mudar sequência) dependem de **aprovação humana**. Nunca alterar rota oficial sozinho.

## 7. Segurança e LGPD

- Login por Supabase Auth; sessão em `expo-secure-store`.
- RLS em todas as tabelas. Validação de dados também no banco (constraints).
- HTTPS apenas. Tratamento de erros em toda chamada de rede.
- Backup: plano gratuito não tem backup automático. Manter script `pg_dump` e/ou exportação pelo app, e documentar a restauração.
- Localização coletada apenas durante rota ativa; pedir permissão com explicação clara.
- Preferir `delete lógico` e `audit_logs` para rastrear alterações.

## 8. Roadmap (marcar ao concluir)

- [ ] **Fase 0** Ambiente: Node, VS Code, Git, Android Studio, contas, projeto Supabase, app Expo base.
- [ ] **Fase 1** Fundação: banco, login, RLS, cadastros de mercados, produtos e veículo.
- [ ] **Fase 2** Pedidos: criar/editar, itens, status e histórico, repetir pedido.
- [ ] **Fase 3** Rotas: por dia da semana, mercados em ordem, link de navegação, visita adicional.
- [ ] **Fase 4** Offline + GPS + entrega: fila de sincronização, rastreio em segundo plano, localização do mercado, registro de entrega.
- [ ] **Fase 5** Trocas, devoluções, ocorrências e fotos.
- [ ] **Fase 6** Combustível e custos, relatórios com exportação Excel/PDF.
- [ ] **Fase 7** Painel web (Next.js) e inteligência de rotas.

## 9. Como os agentes devem trabalhar

1. Ler este arquivo. Trabalhar **uma fase por vez**, na ordem do roadmap.
2. Antes de programar uma tarefa grande, apresentar um plano curto e esperar confirmação.
3. Mudanças pequenas e verificáveis. Explicar o que foi feito em poucas linhas.
4. Escrever testes para: distância (Haversine), custo de combustível, preservação de preço no pedido, regras de status e deduplicação da sincronização.
5. Nunca rodar `git push`, apagar dados ou aplicar migração em produção sem pedir confirmação.
6. Rodar a checagem de tipos e os testes antes de dizer que terminou.
7. Documentar no `README.md`: instalação, variáveis de ambiente, como rodar o app, como restaurar backup.
8. Marcar no roadmap acima o que foi concluído e anotar pendências ou limitações conhecidas.
9. O usuário é desenvolvedor, mais acostumado com Python. Explique o TypeScript e os comandos com clareza, em português.

## 10. Documentos do projeto

- `AGENTS.md` (este arquivo): regras e decisões. Fonte de verdade.
- `PLANO_EXECUCAO.md`: passo a passo por fase, comandos e critérios de "pronto". Siga a ordem dele.
- `README.md`: instalação, variáveis de ambiente e restauração de backup (mantido pelos agentes).
