# Guide — Assistant RH pour Tri de Candidatures

> Projet partageable : Web App Next.js + Workflow n8n (extraction PDF/OCR + scoring IA) + Postgres + Gmail

## 1. Vue d’ensemble

Un candidat dépose CV + lettre sur la web app. L’API Next.js forward vers n8n. Le workflow :

1. Vérifie l’auth (`X-API-Key`)
2. Extrait le texte des PDF (Gemini OCR, fallback Read PDF)
3. Score le profil /100 via un LLM (API compatible OpenAI)
4. Enregistre en Postgres et notifie le recruteur

```
[Candidat] → [Web App Next.js] → [n8n Webhook]
                → Gemini / Read PDF → LLM score → Postgres + Gmail
                → JSON réponse → page /merci
```

## 2. Prérequis

- Compte [n8n](https://n8n.io) (cloud ou self-host)
- Clé [Google AI Studio](https://aistudio.google.com) (Gemini)
- Clé LLM OpenAI-compatible (OpenAI, ou autre endpoint `/v1`)
- Base Postgres
- Compte Gmail OAuth connecté à n8n
- Node.js 20+ (pour la web app)

## 3. Installation rapide

### 3.1 Workflow n8n

Voir [`docs/WORKFLOW.md`](docs/WORKFLOW.md) et [`workflows/README.md`](workflows/README.md).

Résumé :

```text
Import JSON → brancher credentials → secret Check Auth → Publish
```

### 3.2 Table Postgres

Exécuter le SQL dans [`docs/WORKFLOW.md`](docs/WORKFLOW.md) (section schéma `candidats`).

### 3.3 Web app

```bash
cd web
cp ../.env.example .env.local
# Éditer N8N_WEBHOOK_URL et N8N_WEBHOOK_API_KEY
npm install
npm run dev
```

Ouvrir http://localhost:3000 (ou le port affiché).

### 3.4 Variables d’environnement

| Variable | Où | Description |
|----------|-----|-------------|
| `N8N_WEBHOOK_URL` | `web/.env.local` | URL production du webhook n8n |
| `N8N_WEBHOOK_API_KEY` | `web/.env.local` + nœud Check Auth | Secret partagé |

**Ne committez jamais** `.env.local` ni de vraies clés API.

## 4. Sécurité (checklist)

- [ ] Secret webhook généré par vous (`openssl rand -base64 32`)
- [ ] Même secret dans n8n **et** `.env.local`
- [ ] Credentials n8n créés sur **votre** instance (rien n’est fourni)
- [ ] Email recruteur mis à jour (`rh@example.com` → le vôtre)
- [ ] Instance n8n en HTTPS
- [ ] Rate limiting web (middleware Next) adapté à votre trafic

## 5. Structure du dépôt

```
rh-automatisation/
├── GUIDE.md                 ← ce fichier
├── README.md                ← présentation projet
├── .env.example             ← template config web
├── .gitignore
├── docs/
│   └── WORKFLOW.md          ← doc détaillée du workflow
├── workflows/
│   ├── README.md
│   └── rh-tri-candidatures.shareable.json
├── web/                     ← Next.js (formulaire candidature)
├── test-data/               ← PDFs fictifs pour tests
└── scripts/                 ← utilitaires (génération CV test)
```

## 6. Test manuel

```bash
# Depuis la racine, avec vos vraies valeurs locales (non commitées)
curl -s -X POST "$N8N_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $N8N_WEBHOOK_API_KEY" \
  -d @- <<'EOF'
{
  "nom": "Test User",
  "email": "test@example.com",
  "telephone": "",
  "poste": "Développeur Full-Stack",
  "message": "Test",
  "cv_base64": "...",
  "lettre_base64": "..."
}
EOF
```

Sans clé → HTTP 401. Payload invalide → HTTP 400.

## 7. Personnalisation

- **Marque / UI** : `web/src/app/page.tsx`, `web/src/components/*`
- **Postes ouverts** : `web/src/lib/postes.ts`
- **Prompt scoring** : nœud **IA Analyzer** dans n8n
- **Seuils** : nœud **Build Result** / **Route by Score**

## 8. Limitations connues

- Gemini peut rate-limiter : le workflow bascule alors sur Read PDF (texte natif ; moins efficace sur scans purs)
- Le scoring dépend de la qualité du LLM branché
- Les PDFs de test dans `test-data/` sont fictifs
