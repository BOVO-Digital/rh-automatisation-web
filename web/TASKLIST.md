# Tasklist — Web App RH

> Liste de tâches pour la co-équipière (frontend)

## Statut : 🟡 En attente

---

## Sprint 1 — Setup + Formulaire (J1-J2)

- [ ] **T1.1** Initialiser projet Next.js 16 + TypeScript + Tailwind v4
  - `npx create-next-app@latest rh-web --typescript --tailwind --app`
  - Configurer `postcss.config.mjs` avec `@tailwindcss/postcss`
  - Ajouter `@import "tailwindcss"` dans `globals.css`

- [ ] **T1.2** Créer le layout root
  - `src/app/layout.tsx` : Inter font, metadata (title, description)
  - `src/app/globals.css` : variables couleurs + base styles

- [ ] **T1.3** Créer la liste des postes ouverts
  - `src/lib/postes.ts` : export `POSTES_OUVERTS` array

- [ ] **T1.4** Composant DropZone
  - `src/components/DropZone.tsx` : drag & drop + click to browse
  - Accept PDF only (`application/pdf`)
  - Max 5MB, message d'erreur si invalide
  - Affiche nom du fichier + bouton remove
  - États : empty, dragging, has-file, error

- [ ] **T1.5** Composant FormField
  - `src/components/FormField.tsx` : wrapper input + label + error message
  - Props : label, name, type, required, error, value, onChange

- [ ] **T1.6** Composant SubmitButton
  - `src/components/SubmitButton.tsx` : bouton full-width + loading spinner
  - États : idle, loading, disabled

- [ ] **T1.7** Page candidature (`/`)
  - `src/app/page.tsx` : form complet
  - Champs : nom, email, téléphone, poste (select), message (textarea), CV (DropZone), lettre (DropZone)
  - Validation client (required, email format, file type/size)
  - Submit → POST `/api/submit`
  - Loading state pendant submit

---

## Sprint 2 — API + Confirmation (J3)

- [ ] **T2.1** Schémas de validation (zod)
  - `src/lib/validation.ts` : schéma candidature
  - Valider : nom (min 2), email (format), téléphone (optionnel), poste (enum), message (max 500), cv (PDF ≤5MB), lettre (PDF ≤5MB)

- [ ] **T2.2** API route `/api/submit`
  - `src/app/api/submit/route.ts`
  - Parse multipart form data
  - Re-validate server-side (zod)
  - Forward multipart vers `N8N_WEBHOOK_URL`
  - Return `{ ok: true, nom, poste }` ou `{ ok: false, error }`
  - Gérer : n8n down (502), timeout (30s), validation error (400)

- [ ] **T2.3** Page confirmation (`/merci`)
  - `src/app/merci/page.tsx` : message personnalisé
  - Récupère `nom` + `poste` depuis query params
  - Bouton retour accueil

- [ ] **T2.4** Gestion d'erreurs
  - Si API retourne error → afficher message sur form
  - Si network error → "Problème technique, réessayez"
  - Si validation error → highlight champs concernés

---

## Sprint 3 — Sécurité + Polish (J4)

- [ ] **T3.1** Rate limiting
  - `src/middleware.ts` : max 1 requête / minute / IP
  - Stockage en mémoire (Map) — suffisant pour Vercel serverless

- [ ] **T3.2** Honeypot anti-bot
  - Champ caché `website` dans le form (CSS `display:none`)
  - Si rempli → reject silencieusement (return 200 mais ne forward pas)

- [ ] **T3.3** File validation renforcée
  - Check magic bytes : `%PDF` au début du fichier (pas juste l'extension)
  - Re-reject si content-type ne match pas

- [ ] **T3.4** Sanitize inputs
  - `.trim()` sur tous les champs texte
  - Pas de HTML escaping nécessaire (zod + Next.js auto-escape)

- [ ] **T3.5** Responsive design
  - Mobile-first : form full-width, padding 1rem
  - Desktop (≥768px) : form max-width 480px centré, ou split-screen

- [ ] **T3.6** Accessibility
  - Tous champs : `<label htmlFor>` + `id`
  - Erreurs : `aria-describedby` + `role="alert"`
  - Focus visible : `outline-2 outline-blue-500`
  - Contraste AA (vérifier avec axe DevTools)

---

## Sprint 4 — Déploiement (J5)

- [ ] **T4.1** Config Vercel
  - `vercel.json` (si nécessaire)
  - Env vars : `N8N_WEBHOOK_URL`
  - Désactiver SSO protection (page publique)

- [ ] **T4.2** Test end-to-end
  - Soumettre candidature de test
  - Vérifier : n8n reçoit, PDF extrait, IA analyse, Airtable créé, emails envoyés
  - Tester : fichier invalide, fichier trop gros, champs manquants

- [ ] **T4.3** Optimisation
  - `next build` sans erreurs
  - Lighthouse score > 90 (performance, accessibility)

- [ ] **T4.4** README final
  - Instructions de dev local
  - Instructions de déploiement
  - Liste des env vars

---

## Définition de Done

- [ ] `npm run build` passe sans erreur
- [ ] App déployée sur Vercel (URL publique)
- [ ] Form soumet vers n8n avec succès
- [ ] Page confirmation s'affiche
- [ ] Validation client + serveur fonctionne
- [ ] Responsive mobile + desktop
- [ ] Accessible (labels, aria, focus)
- [ ] Pas de secrets dans le repo (webhook URL en env var seulement)
