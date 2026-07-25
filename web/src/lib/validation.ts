import { z } from "zod";
import { POSTES_OUVERTS } from "./postes";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ["application/pdf"];

export const candidatureSchema = z.object({
  nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.string().email("Adresse email invalide"),
  telephone: z.string().optional(),
  poste: z.enum(POSTES_OUVERTS as [string, ...string[]], {
    errorMap: () => ({ message: "Veuillez sélectionner un poste valide" }),
  }),
  message: z.string().max(500, "Le message ne doit pas dépasser 500 caractères").optional(),
  website: z.string().max(0).optional(), // Honeypot
  cv: z
    .any()
    .refine((file) => file instanceof File || (typeof window === "undefined" && file?.name), "Le CV est requis")
    .refine((file) => file?.size <= MAX_FILE_SIZE, "La taille max est de 5MB")
    .refine(
      (file) => ACCEPTED_FILE_TYPES.includes(file?.type) || file?.name?.toLowerCase().endsWith(".pdf"),
      "Seuls les fichiers PDF sont acceptés"
    ),
  lettre: z
    .any()
    .refine((file) => file instanceof File || (typeof window === "undefined" && file?.name), "La lettre de motivation est requise")
    .refine((file) => file?.size <= MAX_FILE_SIZE, "La taille max est de 5MB")
    .refine(
      (file) => ACCEPTED_FILE_TYPES.includes(file?.type) || file?.name?.toLowerCase().endsWith(".pdf"),
      "Seuls les fichiers PDF sont acceptés"
    ),
});

export type CandidatureFormData = z.infer<typeof candidatureSchema>;
