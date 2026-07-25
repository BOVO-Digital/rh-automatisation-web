"use client";

import { motion } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { CandidatureForm } from "@/components/CandidatureForm";
import { ProcessAnimation } from "@/components/ProcessAnimation";
import { TrustBadges } from "@/components/TrustBadges";
import { HowItWorks } from "@/components/HowItWorks";
import { OpenPositions } from "@/components/OpenPositions";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <main className="relative min-h-screen flex items-center justify-center p-4 md:p-8 overflow-hidden">
        <AnimatedBackground />
        
        <motion.div 
          className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center py-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Colonne gauche (Pitch) */}
          <div className="flex flex-col gap-4 text-center lg:text-left">
            <motion.div variants={itemVariants} className="inline-block px-3 py-1 bg-blue-900/30 text-blue-300 text-sm font-semibold rounded-full w-fit mx-auto lg:mx-0 backdrop-blur-sm border border-blue-800/50">
              Recrutement Nouvelle Génération
            </motion.div>
            <motion.h1 variants={itemVariants} className="text-3xl md:text-4xl lg:text-[2.75rem] font-bold text-white leading-tight">
              Postulez en 2 minutes.
            </motion.h1>
            <motion.p variants={itemVariants} className="text-lg text-slate-300 max-w-lg mx-auto lg:mx-0">
              Notre IA analyse votre profil avec la même rigueur pour chaque candidat. Un processus transparent, équitable et sans biais.
            </motion.p>
            
            <motion.div variants={itemVariants} className="hidden lg:block w-full">
              <ProcessAnimation />
              <TrustBadges />
            </motion.div>
          </div>

          {/* Colonne droite (Formulaire) */}
          <motion.div variants={itemVariants} className="w-full max-w-xl mx-auto lg:max-w-none bg-slate-800/50 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-700/50 relative z-10">
            <CandidatureForm />
          </motion.div>
          
          {/* Affichage mobile des badges (en bas) */}
          <motion.div variants={itemVariants} className="lg:hidden mt-4">
            <TrustBadges />
          </motion.div>
        </motion.div>
      </main>

      <HowItWorks />
      <OpenPositions />
      <FAQ />
      <Footer />
    </div>
  );
}
