# ADR 003 — Estratégia de GIFs de Exercícios sem Firebase Cloud Storage

- **Data:** 2026-12-15
- **Status:** Aceita

## Contexto
Os exercícios precisam exibir GIFs ou animações curtas para guiar a execução correta dos pais. Entretanto, o **Firebase Cloud Storage** passou a exigir upgrade para o plano pago **Blaze** (cartão de crédito obrigatório), o que viola nossa regra de custo zero sem cartão (ADR 002).

## Decisão
Suportar duas fontes 100% gratuitas no campo `mediaUrl` de cada exercício:
1. **URLs externas estáveis** (prioritariamente de bases abertas gratuitas como *Free Exercise DB* ou repositórios públicos confiáveis).
2. **Arquivos estáticos otimizados em `public/exercises/`** (`.webp` animado ou `.gif` leve, idealmente < 1–2 MB), publicados junto com o app no **Firebase Hosting** (que inclui **10 GB gratuitos** no plano Spark sem cartão).

O Service Worker do PWA faz cache (`CacheFirst`) das mídias carregadas para que os GIFs abram instantaneamente e funcionem mesmo offline na academia.

## Consequências
- **Positivas:** 100% gratuito sem cartão de crédito, carregamento rápido com cache local, flexibilidade para usar bibliotecas prontas ou adicionar animações personalizadas.
- **Trade-off aceito:** Não há botão de "upload de arquivo direto do navegador" no painel `/admin` nesta arquitetura; adicionar arquivos próprios novos exige colocá-los em `public/exercises/` e publicar (`deploy`) ou colar uma URL externa.
