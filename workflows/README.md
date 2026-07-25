# Workflows n8n

| Fichier | Usage |
|---------|--------|
| `rh-tri-candidatures.shareable.json` | **À importer** dans n8n (version anonymisée, sans credentials) |

Documentation complète : [`../docs/WORKFLOW.md`](../docs/WORKFLOW.md)

## Import

1. n8n → Workflows → Import from File
2. Sélectionner `rh-tri-candidatures.shareable.json`
3. Brancher les credentials (Gemini, OpenAI-compatible, Postgres, Gmail)
4. Éditer **Check Auth** : remplacer `CHANGE_ME_WEBHOOK_API_KEY`
5. Éditer **Notify Recruiter** : email destinataire
6. Publish / Activate
7. Copier l’URL webhook dans `web/.env.local`
