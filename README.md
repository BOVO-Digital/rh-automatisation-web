# Assistant RH — Tri de Candidatures

Automatisez le screening initial des candidatures : web app Next.js + workflow n8n (extraction PDF / OCR + scoring IA) + Postgres + notification email.

> **Démarrage pas à pas** → [`GUIDE.md`](GUIDE.md)  
> **Doc workflow n8n** → [`docs/WORKFLOW.md`](docs/WORKFLOW.md)  
> **JSON à importer** → [`workflows/rh-tri-candidatures.shareable.json`](workflows/rh-tri-candidatures.shareable.json)

## Stack

| Couche | Techno |
|--------|--------|
| Front | Next.js (App Router) + Tailwind + Framer Motion |
| Orchestration | n8n |
| Extraction PDF | Google Gemini `document.analyze` (+ fallback Read PDF) |
| Scoring | LLM compatible OpenAI (chain + structured output) |
| Stockage | PostgreSQL |
| Notif | Gmail |

## Flux

```
Candidat → Web App (/) → POST /api/submit
         → n8n webhook (X-API-Key)
         → Extraction texte PDF
         → Score /100 + recommandation
         → Postgres + email recruteur
         → /merci
```

## Quick start

```bash
# 1) Importer le workflow dans n8n (voir docs/WORKFLOW.md)
# 2) Brancher credentials + secret Check Auth
# 3) Web app
cd web
cp ../.env.example .env.local   # renseigner URL + API key
npm install
npm run dev
```

## Sécurité / anonymisation

Ce dépôt est **volontairement sans secrets** :

- Pas d’URL d’instance n8n réelle
- Pas de clés API
- Pas de credentials n8n
- Emails génériques (`rh@example.com`, `contact@entreprise.com`)

Chaque utilisateur configure sa propre instance via `.env.local` et les credentials n8n.

## Structure

```
├── GUIDE.md
├── README.md
├── .env.example
├── docs/WORKFLOW.md
├── workflows/rh-tri-candidatures.shareable.json
├── web/                 # application Next.js
├── test-data/           # PDF fictifs de test
└── scripts/             # utilitaires
```

## Licence / usage

Projet pédagogique / template d’automatisation RH. Adaptez librement à votre organisation.
