# ADR 002 — Firebase Spark (Plano Gratuito) como Backend e Hospedagem

- **Data:** 2026-12-15
- **Status:** Aceita

## Contexto
O projeto terá apenas **3 usuários** (Admin, Pai e Mãe) e exige **custo zero sem cadastrar cartão de crédito**, para eliminar qualquer risco de cobrança inesperada.

Foram comparadas duas opções gratuitas sem cartão:
1. **Supabase Free + Vercel/Cloudflare**: inclui 1 GB de Storage gratuito sem cartão, porém pausa o banco automaticamente após 7 dias sem acesso.
2. **Firebase Spark**: não pede cartão para Firestore (1 GB, 50 mil leituras/dia), Authentication e Hosting (10 GB), **nunca pausa por inatividade** e oferece excelente modo offline nativo no cliente — porém não libera Firebase Cloud Storage sem cartão (Blaze).

## Decisão
Adotar **Firebase Spark (plano gratuito)** utilizando **exclusivamente**:
- **Cloud Firestore** (banco de dados + cache offline nativo)
- **Firebase Authentication** (login por e-mail/senha apenas do `/admin`)
- **Firebase Hosting** (hospedagem do site/PWA e assets estáticos)

## Consequências
- **Positivas:** Nunca pausa por inatividade (mesmo se os pais ficarem semanas sem treinar), zero cartão de crédito, tudo centralizado em uma única conta Google, limites gratuitos centenas de vezes maiores que o consumo real de 2 alunos.
- **Restrição obrigatória:** **NUNCA** habilitar recursos do plano pago Blaze (como Firebase Cloud Storage ou Cloud Functions). Ver ADR 003 para a estratégia de GIFs.
