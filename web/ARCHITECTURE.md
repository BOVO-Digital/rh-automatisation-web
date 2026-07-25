# Architecture Technique — Web App RH

## Stack

```
Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Vercel
```

## Structure des fichiers

```
web/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout (Inter font, metadata)
│   │   ├── page.tsx                # Page candidature (form)
│   │   ├── merci/
│   │   │   └── page.tsx            # Page confirmation
│   │   ├── api/
│   │   │   └── submit/
│   │   │       └── route.ts        # API proxy vers n8n
│   │   └── globals.css             # Tailwind + variables
│   ├── components/
│   │   ├── CandidatureForm.tsx     # Form principal (client component)
│   │   ├── DropZone.tsx            # Drag & drop PDF
│   │   ├── FormField.tsx           # Wrapper input + label + error
│   │   └── SubmitButton.tsx        # Bouton avec loading state
│   ├── lib/
│   │   ├── validation.ts           # Schémas de validation (zod)
│   │   └── postes.ts               # Liste des postes ouverts
│   └── middleware.ts               # Rate limiting
├── public/
│   └── favicon.ico
├── package.json
├── tsconfig.json
├── postcss.config.mjs
├── next.config.ts
└── .env.local                      # N8N_WEBHOOK_URL (ne pas commit)
```

## Data Flow

```
1. Candidat remplit form sur /
2. Client-side validation (zod)
3. POST multipart → /api/submit
4. API route parse + validate + sanitize
5. Forward multipart → N8N_WEBHOOK_URL
6. n8n traite (PDF extraction + IA + scoring + airtable + email)
7. API route retourne { ok: true, nom, poste }
8. Client redirect → /merci?nom=xxx&poste=yyy
```

## Dépendances

```json
{
  "dependencies": {
    "next": "^16",
    "react": "^19",
    "react-dom": "^19",
    "zod": "^3"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "tailwindcss": "^4",
    "@tailwindcss/postcss": "^4"
  }
}
```

Pas de librairie UI lourde (pas de shadcn, pas de MUI). Tailwind pur + composants custom simples.

## N8N Webhook Format

La web app envoie un `multipart/form-data` avec :

```
nom: "Jean Dupont"
email: "jean@example.com"
telephone: "+33 6 12 34 56 78"
poste: "Développeur Full-Stack"
message: "Je suis très intéressé par..."
cv: <file binary> (PDF, application/pdf)
lettre: <file binary> (PDF, application/pdf)
```

n8n reçoit ça via un node Webhook configuré en `httpMethod: POST` + `responseMode: responseNode`.

## Performance

- **Pas d'images** (sauf favicon)
- **Font Inter** via `next/font/google` (auto-optimisée)
- **Pas de JS lourd** (pas de charts, pas de maps, pas d'analytics)
- **SSR** pour les pages statiques (`/` et `/merci`)
- **Edge** pour l'API route si possible (mais multipart nécessite Node.js runtime)
