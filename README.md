# Assistant RH pour Tri de Candidatures

> Projet 2 : Automatisation RH — n8n + OpenAI (Imole) + Web App + Airtable
> Analyse et scoring automatique des candidatures (CV + lettre de motivation)

## Objectif

Automatiser le tri initial des candidatures soumises via une web app dédiée. Le système reçoit la candidature (nom, email, poste, CV + lettre en upload direct), déclenche un workflow n8n via webhook, analyse chaque candidature avec un agent IA (OpenAI via Imole), attribue un score automatique, stocke le résultat dans Airtable, et notifie candidat + recruteur par email.

## Contraintes

- **Difficulté** : 8/10
- **Outils** : n8n + OpenAI API (Imole) + Web App Next.js + Airtable + Gmail
- **Approche** : Agent IA avec tools (LLM chain), prompts ROCCA, error handling, logging
- **Hébergement** : Web app en live (Vercel), pas de Google Forms/Drive

---

## 1. Architecture globale

```
[Web App Next.js]                    [n8n Workflow]                    [Airtable + Email]
                                                        
Candidat soumet                      
  ├ Nom, email                        
  ├ Poste visé                        
  ├ Upload CV (PDF)              ──→ Webhook n8n
  └ Upload lettre (PDF)              ├→ Read PDF CV → texte
                                      ├→ Read PDF Lettre → texte
                                      ├→ Agent IA (OpenAI/Imole)
                                      │    ├ Tool: analyze_cv
                                      │    ├ Tool: analyze_letter
                                      │    └ Tool: score_candidate
                                      │    → Score total /100 + commentaire
                                      ├→ Switch (≥75 | 50-74 | <50)
                                      ├→ Airtable (create record)
                                      ├→ Gmail (email candidat)
                                      └→ Gmail (email recruteur)
```

### Pourquoi une web app au lieu de Google Forms ?

| Critère | Google Forms | Web App |
|---------|-------------|---------|
| Upload fichiers | Via Google Drive (indirection) | Direct (multipart form → n8n) |
| Personnalisation | Limitée (thèmes Google) | Totale (UI sur-mesure) |
| Branding | Aucun | Logo, couleurs, UX entreprise |
| Validation | Basique | Client + serveur, champs conditionnels |
| Intégration webhook | Indirect (Forms → Sheets → n8n) | Direct (form POST → n8n webhook) |
| Déploiement | Google héberge | Vercel (gratuit, live) |

---

## 2. Composants

### 2.1 Web App (dossier `web/`)

Next.js + Tailwind, déployée sur Vercel. Page unique de candidature.

- Upload CV + lettre (PDF, max 5MB)
- Champs : nom, email, téléphone, poste visé, message optionnel
- Submit → POST vers webhook n8n (multipart avec fichiers binaires)
- Page de confirmation + suivi de statut
- Voir `web/README.md` pour le cahier des charges complet

### 2.2 Workflow n8n

| Node | Type | Rôle |
|------|------|------|
| Webhook | `n8n-nodes-base.webhook` | Reçoit la candidature (POST multipart) |
| Read PDF CV | `n8n-nodes-base.readPDF` | Extrait le texte du CV |
| Read PDF Lettre | `n8n-nodes-base.readPDF` | Extrait le texte de la lettre |
| Agent IA | `@n8n/n8n-nodes-langchain.agent` | Agent avec tools pour analyse + scoring |
| OpenAI Model | `@n8n/n8n-nodes-langchain.lmChatOpenAi` | Modèle glm-5.2 via Imole (credential) |
| Tool: Analyze CV | `@n8n/n8n-nodes-langchain.toolCode` | Tool analysant le CV |
| Tool: Analyze Letter | `@n8n/n8n-nodes-langchain.toolCode` | Tool analysant la lettre |
| Tool: Score | `@n8n/n8n-nodes-langchain.toolCode` | Tool de scoring final |
| Structured Output | `@n8n/n8n-nodes-langchain.outputParserStructured` | Output JSON structuré |
| Switch | `n8n-nodes-base.switch` | Route par score (≥75 / 50-74 / <50) |
| Airtable | `n8n-nodes-base.airtable` | Création record candidat + score |
| Gmail Candidat | `n8n-nodes-base.gmail` | Email au candidat |
| Gmail Recruteur | `n8n-nodes-base.gmail` | Email au recruteur |
| Error Collector | `n8n-nodes-base.code` | Collecte erreurs → logs |

### 2.3 Agent IA — Architecture LLM Chain

L'agent utilise des **tools** branchés correctement via LLM chain :

```
[Agent]
  ├ System Prompt (ROCCA — architecte RH)
  ├ Tool: analyze_cv(cv_text, poste) → {score: int, skills: [...], gaps: [...]}
  ├ Tool: analyze_letter(letter_text, poste, entreprise) → {score: int, personalized: bool}
  ├ Tool: score_candidate(cv_score, exp_score, motiv_score, fit_score) → {total: int, recommendation: str}
  └ Structured Output Parser → JSON final
```

Le **system prompt** est digne d'un architecte RH :
- Définit le rôle (recruteur IA expert)
- Définit les objectifs (analyser + scorer + recommander)
- Définit le contexte (poste, requirements, entreprise)
- Définit les contraintes (objectivité, pas de biais, score factuel)
- Définit l'action (appeler les tools dans l'ordre, produire le JSON final)

### 2.4 Modèle IA

- **Provider** : Imole API (compatible OpenAI)
- **Modèle** : `glm-5.2` (texte)
- **Credential** : `Imole` (déjà configuré dans n8n)
- **maxTokens** : 16384

---

## 3. Critères de scoring

### Grille (100 points)

| Critère | Points | Tool |
|---------|--------|------|
| Compétences techniques | 30 | `analyze_cv` |
| Expérience | 30 | `analyze_cv` |
| Motivation (lettre) | 20 | `analyze_letter` |
| Adéquation poste | 20 | `score_candidate` |

### Catégorisation

| Score | Statut | Action |
|-------|-------|--------|
| ≥ 75 | Short-listé | Invitation entretien + alerte recruteur |
| 50-74 | À revoir | Accusé de réception |
| < 50 | Rejeté | Email refus poli |

---

## 4. Airtable

### Base : "Recrutement RH"

| Table | Champs |
|-------|--------|
| **Candidats** | Nom, Email, Téléphone, Poste visé, CV (attachment), Lettre (attachment), Date, Source |
| **Scores** | Candidat (link), Score compétences /30, Score expérience /30, Score motivation /20, Score adéquation /20, Total /100, Recommandation, Commentaire IA, Date analyse |
| **Statut** | Candidat (link), Statut, Date entretien, Notes recruteur |

---

## 5. Error handling

11 noeuds sensibles avec `onError: continueErrorOutput` + `retryOnFail: true` :
1. Webhook (réseau)
2. Read PDF CV (parsing)
3. Read PDF Lettre (parsing)
4. Agent IA (API)
5. OpenAI Model (API)
6. Tool Analyze CV (exécution)
7. Tool Analyze Letter (exécution)
8. Tool Score (exécution)
9. Airtable (API)
10. Gmail Candidat (API)
11. Gmail Recruteur (API)

Error Collector → logs (même pattern que projet 1).

---

## 6. Structure des fichiers

```
rh-automatisation/
├── workflows/
│   └── rh-tri-candidatures.js     # Code SDK du workflow n8n
├── web/                            # Web app (cahier des charges pour l'équipe web)
│   ├── README.md                  # Cahier des charges complet
│   ├── ARCHITECTURE.md             # Architecture technique
│   ├── TASKLIST.md                 # Liste des tâches
│   └── SCHEMA.md                  # Schéma DB + API
├── docs/
│   ├── scoring-criteria.md         # Grille de scoring détaillée
│   └── prompts-rocca.md           # Prompts complets
└── README.md                      # Ce fichier
```

---

## 7. Workflow n8n — System Prompt (ROCCA)

```
## ROLE
Tu es un Architecte RH IA, expert en recrutement et évaluation de candidats.
Tu as accès à des tools pour analyser CV, lettre de motivation, et produire un scoring final.

## OBJECTIFS
1. Analyser le CV et la lettre de motivation du candidat
2. Évaluer la correspondance avec le poste visé
3. Produire un score total sur 100 points
4. Recommander une action : short-lister / à revoir / rejeter
5. Rédiger un commentaire de synthèse pour le recruteur

## CONTEXTE
- Candidat : {{nom}}
- Poste visé : {{poste}}
- Texte du CV : {{cv_text}}
- Texte de la lettre : {{letter_text}}
- Tools disponibles : analyze_cv, analyze_letter, score_candidate

## CONTRAINTES
- Utilise obligatoirement les tools dans l'ordre : analyze_cv → analyze_letter → score_candidate
- Base ton évaluation sur des faits concrets, pas sur des suppositions
- Sois objectif : aucun biais de genre, âge, origine, photo
- Score 0-100 : ≥75 short-listé, 50-74 à revoir, <50 rejeté
- Le commentaire doit faire 3-5 phrases, factuel et actionnable
- Ne jamais inventer d'informations non présentes dans les documents

## ACTION
1. Appelle analyze_cv avec le texte du CV et le poste visé
2. Appelle analyze_letter avec le texte de la lettre et le poste visé
3. Appelle score_candidate avec les scores partiels
4. Produis le JSON final avec le score total, la recommandation et le commentaire
```

---

## 8. Plan d'exécution

1. **Web app** : La co-équipière développe le frontend (cahier des charges dans `web/`)
2. **Airtable** : Configurer la base + tables
3. **Workflow n8n** : Écrire le code SDK (agent + tools + LLM chain)
4. **Validation** : validate_workflow + validate_node_config
5. **Déploiement** : publish_workflow + déployer web app sur Vercel
6. **Test** : Soumettre une candidature de test via la web app
7. **Ajustement** : Corriger + re-tester
8. **Documentation** : Guide + export JSON + zip de partage
