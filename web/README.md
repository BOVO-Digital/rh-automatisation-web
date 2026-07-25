# Web App — Candidatures RH

> Cahier des charges pour l'équipe web (frontend)
> Projet : Assistant RH pour Tri de Candidatures

## Objectif

Créer une web app Next.js permettant à un candidat de soumettre sa candidature (CV + lettre de motivation) qui sera analysée automatiquement par un agent IA via n8n.

## Tech Stack

- **Framework** : Next.js 16+ (App Router)
- **Styling** : Tailwind CSS v4
- **Language** : TypeScript
- **Déploiement** : Vercel (gratuit, live)
- **Pas de DB** : La web app ne stocke rien. Tout passe vers n8n via webhook.

---

## Architecture

```
[Candidat]
  └→ Page candidature (/)
       ├ Form: nom, email, téléphone, poste visé, message
       ├ Upload: CV (PDF, max 5MB)
       └ Upload: Lettre (PDF, max 5MB)
            ↓ Submit
       POST multipart/form-data → n8n Webhook
            ↓
       Page confirmation (/merci)
            ├ Message de confirmation
            └ Numéro de suivi (optionnel)
```

### Routes

| Route | Type | Description |
|-------|------|-------------|
| `/` | Page publique | Formulaire de candidature |
| `/merci` | Page publique | Confirmation après submit |
| `/api/submit` | API route | Proxy vers n8n webhook (évite CORS) |

### Pourquoi une API route proxy ?

Le formulaire ne POST pas directement vers n8n (CORS + exposition de l'URL webhook). La web app a une route `/api/submit` qui reçoit le multipart et forward vers n8n. L'URL webhook reste côté serveur.

---

## Pages

### Page d'accueil (`/`)

Layout : split screen ou centré, propre, professionnel.

```
┌─────────────────────────────────────┐
│  [Logo entreprise]    Postuler      │
├─────────────────────────────────────┤
│                                     │
│  Postulez en 2 minutes              │
│  Notre IA analyse votre profil      │
│  et vous répond sous 24h.           │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ Nom complet *               │   │
│  │ Email *                     │   │
│  │ Téléphone                   │   │
│  │ Poste visé *  [dropdown]    │   │
│  │ Message (optionnel)         │   │
│  │                             │   │
│  │ [Drop CV PDF ici]           │   │
│  │ [Drop Lettre PDF ici]       │   │
│  │                             │   │
│  │ [Submit →]                  │   │
│  └─────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

#### Champs

| Champ | Type | Requis | Validation |
|-------|------|--------|------------|
| Nom complet | text | ✅ | Min 2 caractères |
| Email | email | ✅ | Format email valide |
| Téléphone | tel | ❌ | Format optionnel |
| Poste visé | select | ✅ | Liste des postes ouverts |
| Message | textarea | ❌ | Max 500 caractères |
| CV | file (PDF) | ✅ | Max 5MB, type PDF |
| Lettre de motivation | file (PDF) | ✅ | Max 5MB, type PDF |

#### Liste des postes (à configurer)

```typescript
const POSTES_OUVERTS = [
  "Développeur Full-Stack",
  "Développeur Backend",
  "Développeur Frontend",
  "Data Scientist",
  "DevOps Engineer",
  "Product Manager",
  "Designer UX/UI",
  "Chef de projet",
];
```

#### Validation

- **Client** : Required fields, file type (PDF only), file size (≤ 5MB)
- **Serveur** (API route) : Re-validate all fields + sanitize
- Si erreur → afficher message inline (rouge sous le champ)
- Si succès → redirect `/merci`

### Page confirmation (`/merci`)

```
┌─────────────────────────────────────┐
│                                     │
│  ✓ Candidature reçue !              │
│                                     │
│  Bonjour {{nom}},                   │
│  Nous avons bien reçu votre          │
│  candidature pour le poste de        │
│  {{poste}}.                          │
│                                     │
│  Notre système IA analyse votre      │
│  profil et vous répondra sous 24h   │
│  à {{email}}.                        │
│                                     │
│  [Retour à l'accueil]               │
│                                     │
└─────────────────────────────────────┘
```

---

## API Route (`/api/submit`)

### Request

```http
POST /api/submit
Content-Type: multipart/form-data

Fields:
  - nom: string
  - email: string
  - telephone: string
  - poste: string
  - message: string
  - cv: File (PDF)
  - lettre: File (PDF)
```

### Logic

1. Parse multipart form data
2. Validate all fields (server-side)
3. Forward vers n8n webhook :
   ```
   POST {N8N_WEBHOOK_URL}
   Content-Type: multipart/form-data
   Body: same multipart (nom, email, telephone, poste, message, cv, lettre)
   ```
4. Return JSON : `{ ok: true, nom, poste }` ou `{ ok: false, error: "..." }`

### Environment variable

```env
# .env.local (ne pas commit)
N8N_WEBHOOK_URL=https://n8n-instance.com/webhook/rh-candidature
```

---

## Design Guidelines

### Couleurs

- Primary : `#0f172a` (slate-900) — professionnel, sérieux
- Accent : `#3b82f6` (blue-500) — confiance, action
- Background : `#f8fafc` (slate-50) — propre, aéré
- Success : `#10b981` (emerald-500)
- Error : `#ef4444` (red-500)

### Typographie

- Police : Inter (Next.js font/google)
- H1 : 2rem, font-weight 700
- Body : 1rem, font-weight 400, line-height 1.6

### Composants

- **Drop zone** : zone drag & drop avec bordure dashed, change de couleur au hover/drag
- **Bouton submit** : full width, slate-900, hover slate-800, loading state
- **Inputs** : bordure slate-300, focus blue-500, padding 0.75rem
- **Cards** : arrondi 12px, bordure slate-200, shadow-sm

### Responsive

- Mobile-first
- Form max-width 480px centré
- Desktop : possible split screen (texte à gauche, form à droite)

---

## Accessibility

- Tous les champs ont un `<label>` associé
- Messages d'erreur liés via `aria-describedby`
- Bouton submit a un `aria-label` descriptif
- Focus visible (outline blue)
- Contraste AA minimum (4.5:1)

---

## Sécurité

- **Rate limiting** : max 1 soumission / minute par IP (middleware Next.js)
- **Honeypot** : champ caché `website` (si rempli → bot → reject)
- **File validation** : PDF only, max 5MB, check magic bytes (pas juste l'extension)
- **Sanitize** : trim + escape HTML sur tous les champs texte
- **No secrets in client** : webhook URL uniquement côté serveur (API route)

---

## Tasklist

### Sprint 1 — Setup + Formulaire de base
- [ ] Initialiser projet Next.js + Tailwind v4
- [ ] Créer layout root + globals.css
- [ ] Page `/` avec formulaire (tous les champs)
- [ ] Composant DropZone (drag & drop PDF)
- [ ] Validation client (required, email, file type/size)
- [ ] Bouton submit avec loading state

### Sprint 2 — Submit + Confirmation
- [ ] API route `/api/submit` (parse multipart, forward n8n)
- [ ] Page `/merci` (confirmation dynamique)
- [ ] Gestion erreurs (API down, validation serveur)
- [ ] Messages d'erreur inline
- [ ] Variable d'env `N8N_WEBHOOK_URL`

### Sprint 3 — Polish + Sécurité
- [ ] Rate limiting (middleware)
- [ ] Honeypot anti-bot
- [ ] File magic bytes validation
- [ ] Sanitize inputs
- [ ] Responsive mobile
- [ ] Accessibility (labels, aria, focus)
- [ ] Animation submit (fade out form → fade in confirmation)

### Sprint 4 — Déploiement
- [ ] Config Vercel (env vars)
- [ ] Test end-to-end (soumettre → n8n → Postgres → email)
- [ ] Optimisation (images, fonts, lazy)
- [ ] README final

---

## Livrables

1. Repo GitHub (public ou privé selon préférence)
2. App déployée sur Vercel
3. URL de production accessible
4. README avec instructions de dev + déploiement

## Contraintes

- **Pas de base de données** côté web app
- **Pas d'auth** côté web app (page publique)
- **Pas de tracking** (pas de Google Analytics, pas de cookies)
- **PDF uniquement** pour les uploads
- **Max 5MB** par fichier
