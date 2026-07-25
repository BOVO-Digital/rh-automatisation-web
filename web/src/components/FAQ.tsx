"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FAQ_ITEMS = [
  {
    q: "Mes données sont-elles confidentielles ?",
    a: "Oui. Vos documents ne sont utilisés que pour l'évaluation de votre candidature et ne sont partagés avec aucun tiers."
  },
  {
    q: "Que se passe-t-il après ma candidature ?",
    a: "Votre CV et votre lettre sont analysés automatiquement, puis vous recevez une réponse par email sous 24h."
  },
  {
    q: "Puis-je postuler à plusieurs postes ?",
    a: "Oui, vous pouvez soumettre une candidature distincte pour chaque poste qui vous intéresse."
  },
  {
    q: "Quel format de CV dois-je utiliser ?",
    a: "Uniquement le format PDF, avec une taille maximale de 5 Mo."
  },
  {
    q: "Combien de temps avant d'avoir une réponse ?",
    a: "Sous 24h dans la grande majorité des cas."
  },
  {
    q: "Comment fonctionne l'évaluation par IA ?",
    a: "Votre profil est évalué de façon factuelle sur plusieurs critères objectifs (compétences, expérience, motivation, adéquation au poste), sans prise en compte du genre, de l'âge ou de l'origine."
  }
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-24 border-t border-slate-800/50">
      <div className="text-center mb-12">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold text-white mb-4"
        >
          Questions fréquentes
        </motion.h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        className="flex flex-col gap-4"
      >
        {FAQ_ITEMS.map((item, index) => {
          const isOpen = openIndex === index;
          
          return (
            <div 
              key={index} 
              className={`border border-slate-700/50 rounded-2xl overflow-hidden transition-colors duration-300 ${isOpen ? 'bg-slate-800/60 border-blue-500/30' : 'bg-slate-800/30 hover:bg-slate-800/50'}`}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span className={`font-medium text-lg transition-colors ${isOpen ? 'text-white' : 'text-slate-300'}`}>
                  {item.q}
                </span>
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="flex-shrink-0 ml-4 text-blue-400"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.div>
              </button>
              
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 text-slate-400 leading-relaxed">
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
