# Documentation du workflow n8n — Assistant RH

## Fichier à importer

`workflows/rh-tri-candidatures.shareable.json`

Import n8n : **Workflows → ⋮ → Import from File**.

## Objectif

Recevoir une candidature (CV + lettre PDF en base64), extraire le texte (IA OCR ou fallback PDF), scorer le profil /100 via LLM, enregistrer en Postgres et notifier le recruteur par email.

## Architecture (2 phases)

```
Webhook POST
  → Check Auth (header X-API-Key)
  → Extract + Decode (validation + binary PDF)
  → Phase 1 EXTRACTION
       Gemini document.analyze (CV) → Gemini (lettre)  [séquentiel]
       onError → Fallback Read PDF (couche texte native)
  → Combine Texts
  → Phase 2 ANALYSE
       LLM Chain + Structured Output Parser → scores
  → Postgres Save → Gmail Notify → Success Response
```

### Routes d’erreur

| Stage | HTTP | Nœud |
|-------|------|------|
| auth | 401 | Auth Error Response |
| validation | 400 | Validation Error Response |
| extraction | 422 | Extraction Error Response |
| analyse | 502 | Analysis Error Response |
| infra (Postgres) | 500 | Infra Error Response |

Gmail utilise `continueRegularOutput` : un échec mail ne bloque pas la réponse webhook.

### Retries

Sur les nœuds externes (Gemini, LLM, Postgres, Gmail) : `retryOnFail` max **3**.

## Credentials à brancher (après import)

| Nœud | Type credential | Exemple |
|------|-----------------|---------|
| Extract CV IA / Extract Lettre IA | Google Gemini (PaLM) API | Clé Google AI Studio |
| LLM Chat Model | OpenAI API | OpenAI, ou proxy compatible (base URL custom) |
| Postgres Save | Postgres | Votre DB + table `candidats` |
| Notify Recruiter | Gmail OAuth2 | Compte Gmail / Google Workspace |

Aucun credential n’est inclus dans le JSON (volontairement).

## Auth webhook

1. Ouvrir le nœud **Check Auth**
2. Remplacer `CHANGE_ME_WEBHOOK_API_KEY` par un secret fort
3. Mettre la **même valeur** dans `web/.env.local` → `N8N_WEBHOOK_API_KEY`
4. Activer / publier le workflow
5. Noter l’URL production : `/webhook/rh-candidature-v11`

Optionnel : activer aussi `Header Auth` natif sur le Webhook (credential Header Auth, name=`X-API-Key`).

## Payload JSON attendu

```json
{
  "nom": "Jean Dupont",
  "email": "jean@example.com",
  "telephone": "+33 6 00 00 00 00",
  "poste": "Développeur Full-Stack",
  "message": "Disponible sous 1 mois",
  "cv_base64": "<PDF encodé base64>",
  "lettre_base64": "<PDF encodé base64>"
}
```

Headers :
```
Content-Type: application/json
X-API-Key: <votre secret>
```

La web app (`web/src/app/api/submit/route.ts`) convertit le multipart formulaire → ce JSON.

## Schéma Postgres (`candidats`)

```sql
CREATE TABLE IF NOT EXISTS candidats (
  id SERIAL PRIMARY KEY,
  nom TEXT,
  email TEXT,
  telephone TEXT,
  poste TEXT,
  message TEXT,
  score_total INTEGER,
  score_competences INTEGER,
  score_experience INTEGER,
  score_motivation INTEGER,
  score_adequation INTEGER,
  recommandation TEXT,
  commentaire_ia TEXT,
  source TEXT,
  date_candidature TIMESTAMPTZ
);
```

Adapter le mapping du nœud **Postgres Save** si vos colonnes diffèrent.

## Scoring

| Critère | Max |
|---------|-----|
| Compétences | 30 |
| Expérience | 30 |
| Motivation | 20 |
| Adéquation poste | 20 |
| **Total** | **100** |

- ≥ 75 → `shortlisted`
- 50–74 → `review`
- < 50 → `rejected`

## Personnalisation rapide

- Email recruteur : nœud **Notify Recruiter** → `sendTo`
- Path webhook : nœud **Webhook Candidature** → `path`
- Modèle LLM : nœud **LLM Chat Model** → `model` + credential
- Modèle Gemini : nœuds Extract CV/Lettre → `modelId`
