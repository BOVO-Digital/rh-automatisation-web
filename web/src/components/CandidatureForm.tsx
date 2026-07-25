"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { candidatureSchema } from "@/lib/validation";
import { POSTES_OUVERTS } from "@/lib/postes";
import { FormField } from "./FormField";
import { DropZone } from "./DropZone";
import { SubmitButton } from "./SubmitButton";
import { ProgressSteps } from "./ProgressSteps";
import { z } from "zod";

function CandidatureFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [poste, setPoste] = useState(POSTES_OUVERTS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [cv, setCv] = useState<File | null>(null);
  const [lettre, setLettre] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const urlPoste = searchParams.get("poste");
    if (urlPoste && POSTES_OUVERTS.includes(urlPoste)) {
      setPoste(urlPoste);
    }
  }, [searchParams]);

  const validateStep1 = () => {
    try {
      const step1Schema = candidatureSchema.pick({ nom: true, email: true, telephone: true, poste: true, message: true, website: true });
      step1Schema.parse({ nom, email, telephone, poste, message, website });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            fieldErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const validateAll = () => {
    try {
      candidatureSchema.parse({ nom, email, telephone, poste, message, website, cv, lettre });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            fieldErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setDirection(1);
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setDirection(-1);
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateAll()) return;

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("nom", nom);
    formData.append("email", email);
    if (telephone) formData.append("telephone", telephone);
    formData.append("poste", poste);
    if (message) formData.append("message", message);
    if (website) formData.append("website", website);
    if (cv) formData.append("cv", cv);
    if (lettre) formData.append("lettre", lettre);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.ok) {
        router.push(`/merci?nom=${encodeURIComponent(data.nom)}&poste=${encodeURIComponent(data.poste)}`);
      } else {
        setServerError(data.error || "Une erreur est survenue.");
      }
    } catch (err) {
      setServerError("Problème de connexion, veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form id="formulaire" onSubmit={handleSubmit} className="w-full flex flex-col gap-6" noValidate>
      <ProgressSteps currentStep={step} />

      {serverError && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-200">
          {serverError}
        </div>
      )}

      {/* HONEYPOT */}
      <div style={{ display: 'none' }} aria-hidden="true">
        <label htmlFor="website">Ne pas remplir ce champ si vous êtes humain :</label>
        <input id="website" name="website" type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} />
      </div>

      <div className="relative overflow-hidden min-h-[450px]">
        <AnimatePresence mode="wait" custom={direction}>
          {step === 1 && (
            <motion.div
              key="step1"
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? -100 : 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -100 : 100 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="flex flex-col gap-5 w-full"
            >
              <FormField label="Nom complet" id="nom" required error={errors.nom} isValid={nom.length > 0 && !errors.nom}>
                <input
                  id="nom"
                  type="text"
                  value={nom}
                  onChange={(e) => { setNom(e.target.value); if(errors.nom) setErrors({...errors, nom: ''}) }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] bg-slate-900/50 text-white placeholder-slate-400"
                  placeholder="Jean Dupont"
                />
              </FormField>

              <FormField label="Email" id="email" required error={errors.email} isValid={email.length > 0 && !errors.email}>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if(errors.email) setErrors({...errors, email: ''}) }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] bg-slate-900/50 text-white placeholder-slate-400"
                  placeholder="jean.dupont@exemple.com"
                />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField label="Téléphone" id="telephone" error={errors.telephone} isValid={telephone.length > 0 && !errors.telephone}>
                  <input
                    id="telephone"
                    type="tel"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] bg-slate-900/50 text-white placeholder-slate-400"
                    placeholder="06 12 34 56 78"
                  />
                </FormField>

                <FormField label="Poste visé" id="poste" required error={errors.poste} isValid={poste.length > 0 && !errors.poste}>
                  <select
                    id="poste"
                    value={poste}
                    onChange={(e) => setPoste(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] bg-slate-900/50 text-white appearance-none"
                  >
                    {POSTES_OUVERTS.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </FormField>
              </div>

              <FormField label="Message additionnel" id="message" error={errors.message} isValid={message.length > 0 && !errors.message}>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => { setMessage(e.target.value); if(errors.message) setErrors({...errors, message: ''}) }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] bg-slate-900/50 text-white placeholder-slate-400 min-h-[100px] resize-y"
                  placeholder="Si vous souhaitez nous préciser quelque chose..."
                />
              </FormField>

              <button
                type="button"
                onClick={handleNextStep}
                className="w-full mt-4 bg-blue-600 text-white font-semibold py-3 px-4 rounded-xl hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                Suivant : Vos documents
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 100 : -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? 100 : -100 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="flex flex-col gap-6 w-full"
            >
              <div className="flex items-center text-sm">
                <button 
                  type="button" 
                  onClick={handlePrevStep}
                  className="text-slate-400 hover:text-white font-medium flex items-center gap-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded px-1"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Retour aux informations
                </button>
              </div>

              <DropZone 
                id="cv" 
                label="Votre CV" 
                onFileSelect={(f) => { setCv(f); if (f) { setErrors({...errors, cv: ''}) } }} 
                error={errors.cv} 
              />
              
              <DropZone 
                id="lettre" 
                label="Votre lettre de motivation" 
                onFileSelect={(f) => { setLettre(f); if (f) { setErrors({...errors, lettre: ''}) } }} 
                error={errors.lettre} 
              />

              <div className="mt-4">
                <SubmitButton 
                  isLoading={isSubmitting} 
                  disabled={!cv || !lettre || isSubmitting} 
                  label="Soumettre ma candidature" 
                  loadingLabel="Envoi sécurisé..." 
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}

export function CandidatureForm() {
  return (
    <Suspense fallback={<div className="h-[450px] flex items-center justify-center text-slate-400">Chargement...</div>}>
      <CandidatureFormContent />
    </Suspense>
  );
}
