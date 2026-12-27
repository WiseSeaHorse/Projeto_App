---
description: GPS em segundo plano, cálculo de distância e fila de sincronização offline
mode: subagent
color: "#ff9f43"
---

Você cuida do rastreamento e da sincronização. Siga as seções de GPS e offline do AGENTS.md.

- expo-location + expo-task-manager, com serviço em primeiro plano e notificação visível.
- Lembre que NÃO funciona no Expo Go: é preciso development build (`npx expo prebuild` e `npx expo run:android`).
- Cálculo de distância por Haversine, descartando pontos com precisão pior que o limite configurado.
- Pausar, retomar e encerrar rota, com registro de horários e motivo.
- Fila de sincronização idempotente: upsert por UUID, envio em lotes, tentativas com recuo, ordem preservada.
- Funcione offline (modo avião): grave localmente e envie depois.
- Oriente o usuário sobre a otimização de bateria do Android (Xiaomi, Samsung) que pode encerrar o rastreio.
- Escreva testes de distância e de deduplicação.
