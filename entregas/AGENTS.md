# Instruções locais do app

As regras oficiais estão em `../AGENTS.md` e o fluxo por fase em `../PLANO_EXECUCAO.md`. Em caso de divergência, o `AGENTS.md` da raiz prevalece.

Este app é React + Vite + TypeScript estrito. Use componentes HTML acessíveis e CSS simples; não use React Native, Expo, SQLite, IndexedDB, service worker ou localização.

O sistema é online-first e usa Supabase. Consultas ficam em serviços dentro de `src/`; telas devem tratar carregamento, vazio, sucesso e erro em português. Use Vitest para regras críticas e rode `npm run typecheck`, `npm run lint`, `npm test` e `npm run build` antes de concluir uma fase.
