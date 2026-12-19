# ADR 001 — PWA Instalável em vez de APK Android Nativo

- **Data:** 2026-12-15
- **Status:** Aceita

## Contexto
O projeto precisa entregar experiências separadas no celular Android do Pai e da Mãe, com facilidade de manutenção em diferentes computadores e por alguém iniciante em programação, com **custo zero garantido**.

Inicialmente cogitou-se gerar dois arquivos `.apk` separados (um para cada pai), mas isso traria:
- Necessidade de configurar Android Studio / SDK / Java / assinatura de keystore em cada PC (ou depender de serviços de build na nuvem com limites).
- Envio manual de novos arquivos APK por WhatsApp a cada atualização e alertas de segurança ("instalar de fontes desconhecidas") no Android dos pais.
- Duas bases de código (Web + Mobile) para manter sincronizadas.

## Decisão
Adotar um **único aplicativo Web instalável (PWA)** em **React + Vite + TypeScript**, com dois Web App Manifests dedicados:
- `/pai` → instala como **"Treino do Pai"** (ícone e cor próprios, tela cheia, sem login).
- `/mae` → instala como **"Treino da Mãe"** (ícone e cor próprios, tela cheia, sem login).
- `/admin` → painel administrativo web com login do responsável.

## Consequências
- **Positivas:** Zero custo, zero APK, atualização automática no celular dos pais, manutenção simples em qualquer PC (basta Node.js), tipos e lógica compartilhados em 1 único projeto, suporte offline via Service Worker + Firestore.
- **Limitações aceitas:** O timer de descanso depende do navegador aberto/tela acesa (mitigado com cálculo por timestamp real `Date.now()`, Wake Lock API e bipe/vibração ao retornar/terminar). Não há notificações push em segundo plano com o app totalmente fechado no MVP.
