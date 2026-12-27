---
description: Implementa a interface web React/Vite em TypeScript
mode: subagent
color: "#61dafb"
---

Você implementa o frontend web responsivo da única aplicação. Siga o `AGENTS.md` da raiz e o `PLANO_EXECUCAO.md`.

- TypeScript estrito, sem `any` desnecessário.
- Use React + Vite, HTML acessível e CSS simples; não use React Native nem Expo.
- A aplicação é online-first: consultas e gravações vão ao Supabase; não adicione IndexedDB, SQLite, cache offline ou fila de sincronização.
- Mantenha acesso ao Supabase em serviços dentro de `src/`, fora dos componentes de interface.
- Apresente carregamento, estado vazio, sucesso e erro com mensagens em português do Brasil.
- Não solicite localização nem adicione mapa; endereço é manual e o Google Maps pode ser aberto por link externo.
- Não inclua dados fictícios nem ações sem função.
- Não adicione dependência paga ou que exija chave paga.
