# PLANO_EXECUCAO.md — Sistema de Gestão de Entregas

Este plano detalha a implementação definida em `AGENTS.md`.
Siga as fases na ordem. Não implemente funcionalidades futuras antecipadamente.

## Princípios de execução

- Uma única aplicação web responsiva.
- Online-first: sem modo offline ou fila de sincronização no MVP.
- Sem GPS, mapas embutidos ou coleta de coordenadas.
- Rotas habituais por dia da semana, sempre editáveis.
- Priorizar fluxo funcional e simples antes de personalização visual.
- Cada fase deve terminar com testes, revisão e atualização do README.

## Estrutura inicial sugerida

```text
entregas/
├─ public/
├─ src/
│  ├─ app/
│  ├─ components/
│  ├─ features/
│  │  ├─ markets/
│  │  ├─ products/
│  │  ├─ orders/
│  │  ├─ routes/
│  │  ├─ deliveries/
│  │  └─ reports/
│  ├─ lib/
│  ├─ types/
│  └─ styles/
├─ supabase/
│  ├─ migrations/
│  └─ backup/
├─ .env.example
├─ .gitignore
├─ README.md
├─ package.json
└─ tsconfig.json
```

A estrutura é uma orientação, não uma obrigação de criar pastas vazias. Criar cada pasta quando a funcionalidade correspondente começar.

## Fase 0 — Fundação do projeto

### Passos
1. Verificar Node.js LTS, npm, Git e acesso ao repositório GitHub.
2. Criar um projeto Supabase na região São Paulo, no plano gratuito, e guardar URL e chave pública do projeto.
3. Criar a aplicação:

   ```bash
   npm create vite@latest entregas -- --template react-ts
   cd entregas
   npm install
   npm install @supabase/supabase-js
   npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
   ```

4. Configurar TypeScript estrito, scripts de desenvolvimento, build, typecheck e testes.
5. Criar `.env` com:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Criar `.env.example` com nomes e valores ilustrativos não secretos.
7. Confirmar que `.env` está no `.gitignore`.
8. Criar layout inicial responsivo com navegação enxuta e páginas ainda sem dados fictícios.
9. Configurar deploy de teste na hospedagem gratuita escolhida.
10. Documentar instalação e execução no README.

### Critérios de conclusão
- `npm run dev` inicia sem erro.
- `npm run build` termina sem erro.
- `npm run typecheck` termina sem erro.
- Testes iniciais executam.
- Aplicação abre em computador e celular.
- Variáveis não são expostas indevidamente e o deploy HTTPS funciona.

## Fase 1 — Banco e cadastros públicos

### Passos
1. Criar a migração `0001_base.sql` com `customers`, `product_categories`, `products` e `product_price_history`.
2. Criar constraints, índices necessários, triggers de `updated_at` e políticas RLS.
3. Aplicar a migração no ambiente de desenvolvimento e conferir as tabelas.
4. Configurar tela simples com nome e senha padrão `Teste123`; não usar Supabase Auth.
5. Criar lista, busca simples, cadastro e edição de mercados.
   - Obrigatório: nome.
   - Telefone, endereço e observações não fazem parte da tela inicial.
   - Ativar/inativar mercado.
6. Criar lista, cadastro e edição de categorias e produtos.
   - Nome, unidade e preço.
   - Categoria e SKU opcionais.
   - Ativar/inativar produto.
7. Ao alterar preço, registrar o valor anterior, novo valor, data/hora e usuário.
8. Criar estados de carregamento, vazio e erro.

### Estado da implementação
- Código público, mercados, categorias e produtos criado.
- Migração `0001_base.sql` criada com RLS e histórico de preço.
- Pendente aplicar e validar a migração em um ambiente Supabase autorizado.
- Pendente confirmar dados reais e políticas públicas RLS por testes no ambiente.

### Critérios de conclusão
- [ ] O app exige nome e senha padrão `Teste123` antes de abrir as páginas internas.
- [ ] RLS permite acesso público explícito somente às tabelas operacionais desta fase.
- [ ] Mercados e produtos podem ser criados, editados e consultados.
- [ ] Produto inativo não aparece como opção para novo pedido.
- [ ] Mudanças de preço geram histórico.
- [ ] Interface utilizável em tela pequena.

## Fase 2 — Pedidos

### Passos
1. Criar migração `0002_orders.sql` com `orders`, `order_items` e `order_status_history`.
2. Definir geração segura de identificador legível e único para pedidos.
3. Implementar criação de pedido:
   - selecionar mercado;
   - adicionar produtos;
   - informar quantidades;
   - apresentar subtotal/total;
   - salvar como rascunho ou pendente.
4. Ao confirmar pedido, guardar em cada item uma cópia do nome do produto e do preço unitário vigente.
5. Implementar edição conforme status permitido.
6. Implementar mudança de status com validação das transições e registro no histórico.
7. Implementar repetição de pedido anterior, permitindo revisar itens e quantidades antes de salvar.
8. Criar listagem com filtros essenciais: período, mercado e status.
9. Evitar formulário excessivamente longo: dividir seleção do mercado, itens e revisão em etapas curtas, sem criar telas desnecessárias.

### Critérios de conclusão
- Pedido pode ser criado, consultado e editado conforme as regras.
- Pedido antigo mantém nome e preço originais mesmo após alteração do cadastro do produto.
- Toda mudança de status aparece no histórico.
- Repetir pedido cria um novo pedido, sem alterar o anterior.
- Testes cobrem preço congelado, identificador e transições de status.

## Fase 3 — Rotas habituais por dia da semana

### Passos
1. Criar migração `0003_weekly_routes.sql` com `weekly_routes` e `weekly_route_stops`.
2. Permitir configurar uma rota para cada dia da semana.
3. Selecionar mercados ativos e definir a ordem por ação simples de reordenação.
4. Permitir observações opcionais por rota/parada.
5. Criar a tela “Entregas” com a rota sugerida para o dia atual.
6. Permitir iniciar uma execução da rota, criando `route_executions` e as paradas previstas em `route_execution_stops`.
7. Durante a execução, permitir:
   - marcar parada como atendida;
   - marcar como não atendida e informar motivo quando aplicável;
   - reordenar a sequência;
   - adicionar visita extra a um mercado que não estava na rota.
8. Para mercado com endereço, oferecer link externo para abrir a navegação no Google Maps.
9. Não calcular distância, ETA, combustível ou percurso dentro do sistema.

### Critérios de conclusão
- É possível configurar e editar uma rota para cada dia da semana.
- A rota do dia é apresentada como sugestão.
- A ordem pode ser alterada sem modificar a configuração habitual.
- Uma visita extra pode ser registrada.
- A execução guarda sequência real, paradas atendidas e não atendidas.
- Link do Google Maps abre com o endereço cadastrado.
- Não há dependência de GPS ou API de mapas.

## Fase 4 — Entregas

### Passos
1. Criar migração `0004_deliveries.sql` com `deliveries` e `delivery_items`.
2. A partir de uma parada/mercado, mostrar os pedidos programados para entrega.
3. Abrir o pedido com itens, quantidades pedidas e campos de quantidade entregue.
4. Calcular faltantes automaticamente; validar que a quantidade entregue não seja negativa.
5. Permitir:
   - entrega completa;
   - entrega parcial;
   - entrega não realizada.
6. Solicitar motivo somente para faltantes, parcial ou não realizada.
7. Registrar data/hora, usuário, mercado, pedido e resultado.
8. Atualizar o status do pedido conforme o resultado.
9. Concluir a parada da rota associada à entrega, sem exigir localização.

### Critérios de conclusão
- Uma entrega completa pode ser registrada em poucos passos.
- Faltantes são calculados corretamente.
- Entrega parcial e não realizada exigem motivo quando aplicável.
- Histórico do mercado mostra a entrega.
- Status do pedido e execução da rota permanecem consistentes.
- Testes cobrem cálculo de faltantes e atualização de status.

## Fase 5 — Trocas, devoluções e ocorrências

### Passos
1. Criar migração `0005_returns_occurrences.sql` com `returns`, `return_items` e `occurrences`.
2. Permitir registrar devolução a partir de uma entrega/pedido ou diretamente no histórico do mercado quando não houver pedido associado.
3. Registrar produto, quantidade, motivo e condição da mercadoria.
4. Quando houver substituição, registrar produto de reposição, quantidade e diferença de valor.
5. Implementar motivos padronizados de ocorrência, com opção “outra”.
6. Associar observações à ocorrência; exigir texto somente quando o motivo “outra” for selecionado.
7. Depois que o fluxo sem fotos estiver estável, adicionar anexos opcionais via Supabase Storage.
8. Se fotos forem implementadas, redimensionar/comprimir no navegador e documentar limite de armazenamento.

### Critérios de conclusão
- Trocas e devoluções aparecem no histórico do mercado e da entrega.
- Produto devolvido e produto de reposição ficam claramente diferenciados.
- Diferença de valor é calculada e armazenada corretamente.
- Ocorrências podem ser registradas sem criar um formulário longo.
- Upload de fotos, se habilitado, funciona e respeita os limites documentados.

## Fase 6 — Relatórios, exportação e backup

### Passos
1. Criar relatórios de:
   - pedidos por período, mercado e status;
   - entregas completas, parciais e não realizadas;
   - trocas e devoluções;
   - histórico/resumo por mercado.
2. Implementar filtros simples e manter os filtros selecionados ao exportar.
3. Exportar Excel com SheetJS.
4. Gerar PDF por impressão do navegador, com layout próprio para impressão.
5. Documentar backup e restauração do PostgreSQL em `supabase/backup/` e README.
6. Validar os limites do plano gratuito do Supabase e da hospedagem na data de implantação.

### Critérios de conclusão
- Relatórios conferem com os registros consultados.
- Filtros funcionam em conjunto.
- Excel abre corretamente.
- PDF pode ser salvo pela impressão do navegador.
- Procedimento de backup/restauração está documentado e testado em ambiente não produtivo.

## Fase 7 — Melhorias somente após uso real

Não iniciar esta fase antes das fases 1 a 6 estarem estáveis e a operação ter usado o sistema com dados reais.

Possibilidades a avaliar, não compromissos:
- instalação PWA;
- suporte offline limitado, se houver necessidade real;
- sugestões estatísticas para ajustar rotas semanais;
- indicadores e gráficos que respondam a perguntas concretas;
- múltiplos usuários e permissões mais detalhadas;
- melhorias no processo de anexar fotos.

Qualquer sugestão automática de alteração de rota deve ser explicável e depender de aprovação humana. A configuração oficial nunca deve ser alterada automaticamente.

## Checklist obrigatório ao terminar cada fase

- [ ] Regras de negócio implementadas e revisadas.
- [ ] Migrações SQL versionadas, quando aplicável.
- [ ] RLS e validações do banco conferidas.
- [ ] Typecheck executado sem erros.
- [ ] Lint executado sem erros, se configurado.
- [ ] Testes executados e aprovados.
- [ ] Fluxo verificado em computador e celular.
- [ ] README atualizado.
- [ ] `AGENTS.md` e este plano atualizados com o que foi concluído e o que ficou pendente.
- [ ] Nenhum `git push`, deploy de produção, exclusão de dados ou migração de produção executado sem autorização.

---

## Comandos úteis

```bash
npm run dev
npm run typecheck
npm run test
npm run build
```

Os scripts devem ser configurados no `package.json` durante a Fase 0.
