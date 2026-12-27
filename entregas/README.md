# Entregas

## Variáveis de ambiente

1. Nesta pasta, se `.env` ainda não existir, copie `.env.example` para `.env`.
2. Preencha a URL do projeto Supabase e a chave publicável.
3. Reinicie o Expo com `npx expo start --clear`.

No código, use `process.env.EXPO_PUBLIC_SUPABASE_URL` e `process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY`.

Atenção: variáveis `EXPO_PUBLIC_*` vão dentro do aplicativo e podem ser lidas por qualquer pessoa. Nunca coloque a chave secreta ou `service_role` nelas. A proteção dos dados depende do RLS ativado nas tabelas.

## Prévia web

Para visualizar a interface no navegador durante o desenvolvimento, execute `npx expo start --web` nesta pasta e abra a URL exibida pelo Expo.

Essa prévia não é um PWA nem substitui o app Android. O rastreamento GPS em segundo plano exige um development build nativo.