# AGENTS.md — Sistema de Gestão de Entregas

Este arquivo é a fonte de verdade do projeto. Todo agente deve lê-lo antes de agir.
Se uma tarefa conflitar com estas decisões, pare e explique o conflito antes de alterar o projeto.

## 1. Objetivo

Webapp interno para uma distribuidora de iogurtes e produtos refrigerados que atende mercados e pequenos comércios.

O sistema deve organizar:
- mercados e contatos;
- produtos e preços;
- pedidos;
- rotas habituais por dia da semana;
- execução das entregas;
- trocas, devoluções e ocorrências;
- histórico e relatórios.

O sistema é exclusivamente interno. Mercados não terão login, portal ou aplicativo.
No início haverá um usuário principal (entregador/dono), mas a estrutura deve permitir adicionar outros usuários futuramente.

## 2. Decisões obrigatórias do produto

1. **Online-first:** o sistema exige conexão com a internet para consultar e salvar dados. Não implementar modo offline, fila de sincronização ou banco local nesta versão.
2. **Web:** desenvolver uma única aplicação web responsiva, utilizável em computador e celular. Não desenvolver aplicativo nativo nem usar React Native/Expo.
3. **Sem GPS:** não solicitar permissão de localização, não rastrear deslocamentos e não armazenar coordenadas. Endereços dos mercados são cadastrados/editados manualmente.
4. **Rotas semanais:** manter uma configuração habitual por dia da semana. A rota sugerida pode ser editada durante a execução e aceitar visitas adicionais, sem bloquear o usuário.
5. **Uma aplicação:** não criar um segundo painel, backend ou frontend separado. Cadastros, operação e relatórios ficam no mesmo webapp.
6. **Simplicidade de interface:** priorizar poucas áreas principais, formulários curtos, ações claras e telas que mostrem detalhes sob demanda. Não exibir todos os campos e operações ao mesmo tempo.
7. **Sem funcionalidades fictícias:** não mostrar dados de demonstração como se fossem reais. Botões devem funcionar; funcionalidades futuras devem ficar fora da interface ou claramente desativadas.
8. **Gratuito:** usar planos e ferramentas gratuitos. Antes de adotar qualquer serviço, biblioteca ou API, verificar se há cobrança, limites ou necessidade de cartão e documentar isso.
9. **Segredos:** nunca colocar chaves privadas no código. Usar `.env` local (no `.gitignore`) e manter `.env.example` sem valores secretos. Chaves públicas próprias do cliente Supabase podem ser usadas no frontend com RLS corretamente configurado.
10. **Sem ações destrutivas automáticas:** não apagar dados operacionais. Preferir cancelamento/inativação e exclusão lógica quando aplicável.

## 3. Stack tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend | React + Vite |
| Linguagem | TypeScript com `strict: true` |
| Estilos | CSS simples ou Tailwind CSS, escolhendo apenas uma abordagem |
| Componentes | Componentes próprios reutilizáveis; não adicionar biblioteca visual grande sem necessidade |
| Banco e backend | Supabase PostgreSQL |
| Acesso | Público, com entrada simples por nome e senha padrão |
| Arquivos/fotos | Supabase Storage, somente quando a fase de ocorrências estiver pronta |
| Hospedagem | Cloudflare Pages ou outra opção gratuita validada |
| Navegação externa | Link para Google Maps usando o endereço cadastrado |
| Testes | Vitest (ou ferramenta compatível com Vite) |

Não usar React Native, Expo, SQLite, IndexedDB, service worker para sincronização, `expo-location`, `expo-task-manager`, Leaflet, Nominatim ou Next.js nesta versão.

A instalação PWA pode ser considerada depois do MVP. Ela não deve introduzir suporte offline nem bloquear o desenvolvimento do webapp.

## 4. Arquitetura simples

Manter uma estrutura pequena e explícita:

```text
src/
  app/              rotas, layout e inicialização
  components/       componentes visuais reutilizáveis
  features/
    markets/        telas e regras de mercados
    products/       telas e regras de produtos
    orders/          telas e regras de pedidos
    routes/          rotas semanais e execução
    deliveries/      registro de entregas
    reports/         relatórios e exportação
  lib/
    supabase.ts      cliente Supabase
    formatters.ts    datas, moeda e quantidades
  types/             tipos compartilhados
  styles/            estilos globais
supabase/
  migrations/        migrações SQL numeradas
  backup/            instruções/scripts de backup
```

Regras:
- Componentes de interface não devem concentrar consultas SQL ou regras de negócio.
- Acesso ao Supabase deve ficar em funções/serviços da funcionalidade correspondente.
- Evitar abstrações genéricas antes de existir repetição real.
- Não criar camadas, tabelas ou dependências apenas para possibilidades hipotéticas.
- Tratar erros de rede e mostrar mensagens compreensíveis em português.
- Como a aplicação é online, apresentar estados de carregamento, vazio, sucesso e erro.

## 5. Regras de dados e banco

- Usar UUID como chave primária.
- Usar `created_at` e `updated_at` nas tabelas principais.
- Usar `deleted_at` somente onde a exclusão lógica for necessária; não exigir esse campo indiscriminadamente em toda tabela.
- Dinheiro: `numeric(12,2)`.
- Quantidades: `integer` para unidades inteiras; `numeric(12,3)` somente para produtos fracionáveis.
- Datas de eventos: `timestamptz`; exibir no fuso `America/Sao_Paulo`.
- Ativar RLS em todas as tabelas acessíveis pelo cliente.
- Manter acesso público aos dados operacionais desta versão, com uma tela simples de entrada por nome e senha padrão.
- Criar migrações SQL numeradas em `supabase/migrations/`. Nunca editar uma migração já aplicada; criar outra.
- Criar trigger para atualizar `updated_at` nas tabelas apropriadas.
- Validar dados também no banco com constraints, não apenas no frontend.
- Guardar em cada item de pedido o nome do produto e o preço unitário praticado no momento da venda. Alterações futuras no cadastro não podem mudar pedidos antigos.
- Registrar histórico de mudança de status do pedido e histórico de preço do produto.

### Entidades essenciais

Implementar somente quando a fase correspondente exigir:


- `customers`: mercados e pequenos comércios.
- `product_categories`: categorias.
- `products`: catálogo e preço atual.
- `product_price_history`: histórico de preços.
- `orders`: cabeçalho do pedido.
- `order_items`: itens, quantidades, nome e preço congelados no momento do pedido.
- `order_status_history`: histórico de status.
- `weekly_routes`: configuração da rota por dia da semana.
- `weekly_route_stops`: mercados e ordem habitual da rota.
- `route_executions`: execução de uma rota em uma data.
- `route_execution_stops`: mercados previstos, visitados, pulados ou adicionados e sua ordem real.
- `deliveries`: resultado da entrega associado ao pedido/mercado.
- `delivery_items`: quantidade pedida, entregue e faltante por produto.
- `returns`: registro de devolução/troca.
- `return_items`: produtos e quantidades devolvidas.
- `occurrences`: motivo e observações de uma ocorrência.
- `attachments`: arquivos opcionais, somente na fase de fotos.
- `audit_logs`: somente se houver necessidade concreta de auditoria além dos históricos específicos.

Não criar nesta versão tabelas de veículos, GPS, pontos de localização, combustível, quilometragem, notificações, sincronização ou cache offline.

## 6. Regras de negócio

### Mercados
- Campo obrigatório: nome.
- Não exigir telefone, endereço ou observações no cadastro inicial.
- Não solicitar GPS nem tentar descobrir endereço automaticamente.
- Permitir ativar/inativar mercado.
- Página do mercado: nome, pedidos anteriores, entregas, trocas/devoluções e estado ativo/inativo.
- Oferecer link para abrir o endereço no Google Maps quando houver endereço cadastrado.

### Produtos
- Campos: nome, categoria opcional, unidade de venda, preço atual, ativo/inativo e observações opcionais.
- SKU é opcional; não exigir código se a operação não o utiliza.
- Mudança de preço deve registrar histórico.
- Desativar produto em vez de apagá-lo.
- Não implementar estoque, lote ou validade nesta versão.

### Pedidos
- Gerar identificador legível e único.
- Status permitidos:
  `rascunho`, `pendente`, `confirmado`, `programado_para_entrega`,
  `em_rota`, `parcialmente_entregue`, `entregue`, `cancelado`.
- Registrar toda mudança de status em `order_status_history`, com data/hora e usuário.
- Permitir criar, editar enquanto apropriado, consultar e repetir pedido anterior.
- Repetir pedido deve copiar os itens como ponto de partida; quantidades e preços devem ser conferidos antes da confirmação.
- Ao confirmar, congelar nome do produto e preço unitário nos itens do pedido.

### Rotas semanais
- Cadastrar uma rota habitual para cada dia da semana, com mercados em ordem editável e observações.
- A rota é uma sugestão operacional, não uma restrição.
- No dia, permitir iniciar a execução da rota semanal.
- Permitir reordenar paradas, marcar mercado como visitado/atendido ou não atendido e adicionar visita extra.
- Registrar a sequência real e o resultado de cada parada.
- Não exigir GPS, distância, horário previsto complexo ou cálculo de trajeto.
- Disponibilizar link de navegação para cada mercado com endereço cadastrado.
- Encerrar a execução registrando data/hora e resumo dos mercados atendidos, pulados e adicionais.
- Pausar/retomar só deve ser implementado se o fluxo real demonstrar necessidade; inicialmente, o usuário pode deixar a execução aberta e continuar depois.

### Entregas
- Uma entrega deve ser rápida de registrar no celular, com botões grandes e poucos passos.
- Mostrar os itens do pedido com quantidade pedida e campo de quantidade entregue.
- Calcular faltantes a partir da diferença entre pedido e entregue.
- Permitir entrega parcial e não realizada, com motivo quando necessário.
- Só pedir justificativa quando houver divergência ou ocorrência.
- Ao concluir, registrar data/hora, resultado e usuário; não registrar localização.
- Atualizar o status do pedido de acordo com o resultado.

### Trocas, devoluções e ocorrências
- Permitir registrar produto devolvido, quantidade, motivo e condição.
- Quando houver substituição, registrar o produto entregue em reposição e eventual diferença de valor.
- Ocorrências iniciais: mercado fechado, responsável ausente, produto faltante, mercadoria danificada, pedido cancelado, divergência, problema de acesso e outras.
- Observações são opcionais, exceto quando necessárias para explicar uma ocorrência.
- Fotos são opcionais e ficam para a fase específica. Comprimir imagens no navegador antes do upload e documentar limites do Storage gratuito.
- Trocas/devoluções devem aparecer no histórico do mercado e ser vinculadas à entrega/pedido quando aplicável.

### Relatórios
- Relatórios iniciais: pedidos por período/mercado/status, entregas realizadas e parciais, trocas/devoluções e resumo por mercado.
- Filtros simples e exportação Excel/PDF.
- Não implementar gráficos ou indicadores sem uma pergunta operacional clara que eles respondam.

## 7. Segurança, privacidade e backup

- Entrada com nome e senha padrão `Teste123`; não usar Supabase Auth nesta versão.
- RLS habilitado em todas as tabelas acessíveis pelo frontend, com políticas públicas explícitas.
- Nunca incluir `service_role` ou segredos no frontend.
- HTTPS em produção.
- Validar entradas no frontend e no banco.
- Não coletar localização, rastreamento ou dados que não sejam necessários à operação.
- Documentar que o plano gratuito pode não oferecer backup automático suficiente.
- Manter instruções de exportação/backup e restauração em `supabase/backup/` e no README.
- Não executar migração em produção, apagar dados ou fazer `git push` sem autorização explícita do usuário.

## 8. Roadmap

- [ ] **Fase 0 — Fundação:** estrutura React/Vite, TypeScript, lint/testes, Supabase, variáveis de ambiente e deploy inicial.
- [ ] **Fase 1 — Cadastros:** acesso público, mercados, produtos, categorias e histórico de preços.
- [ ] **Fase 2 — Pedidos:** criação/edição, itens, preços congelados, status, histórico e repetição.
- [ ] **Fase 3 — Rotas semanais:** configuração por dia, ordenação, execução, visitas adicionais e navegação externa.
- [ ] **Fase 4 — Entregas:** registro simples, entrega parcial/não realizada, faltantes e atualização de status.
- [ ] **Fase 5 — Trocas e ocorrências:** devoluções, substituições, motivos, observações e fotos opcionais.
- [ ] **Fase 6 — Relatórios:** filtros, exportação Excel/PDF e backup documentado.
- [ ] **Fase 7 — Melhorias validadas:** PWA instalável, eventual offline, indicadores adicionais ou automações somente se a operação justificar.

## 9. Como os agentes devem trabalhar

1. Ler `AGENTS.md` e `PLANO_EXECUCAO.md` antes de alterar o projeto.
2. Trabalhar uma fase por vez e respeitar a ordem do roadmap.
3. Antes de uma tarefa grande, apresentar um plano curto e aguardar confirmação.
4. Fazer mudanças pequenas, testáveis e fáceis de revisar.
5. Não antecipar funcionalidades de fases futuras.
6. Não adicionar dependências, abstrações ou tabelas sem justificar a necessidade.
7. Escrever testes para regras críticas: preço congelado no pedido, transições de status, cálculo de faltantes e registro da sequência real da rota.
8. Rodar typecheck, lint e testes antes de declarar a tarefa concluída.
9. Não rodar `git push`, apagar dados ou aplicar migração em produção sem pedir autorização.
10. Atualizar o roadmap e registrar limitações/pendências ao concluir cada fase.
11. Manter o README com instalação, variáveis, execução local, deploy, backup e restauração.
12. Explicar comandos e conceitos de TypeScript em português claro. O usuário tem mais familiaridade com Python.

## 10. Documentos do projeto

- `AGENTS.md`: decisões, restrições e regras de negócio. Fonte de verdade.
- `PLANO_EXECUCAO.md`: execução técnica por fase e critérios de conclusão.
- `README.md`: instalação, configuração, execução, deploy e backup.

Se houver divergência entre documentos, `AGENTS.md` prevalece. Avise o usuário e proponha a correção do documento divergente.
