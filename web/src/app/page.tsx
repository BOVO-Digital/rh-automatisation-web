"use client";

import { motion } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { CandidatureForm } from "@/components/CandidatureForm";
import { HeroVisual } from "@/components/HeroVisual";
import { HowItWorks } from "@/components/HowItWorks";
import { OpenPositions } from "@/components/OpenPositions";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 * i, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="relative min-h-[100svh] flex flex-col overflow-hidden">
        <AnimatedBackground />

        {/* Hero plein viewport — pas de max-width étroit */}
        <section className="relative z-10 flex flex-1 w-full min-h-[100svh] px-5 sm:px-8 xl:px-14 2xl:px-20 py-8 lg:py-10">
          <div className="grid w-full flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)] gap-8 xl:gap-14 2xl:gap-20 items-stretch">
            {/* Colonne gauche — texte + paths premium */}
            <div className="flex min-h-0 flex-col justify-between gap-8 lg:gap-6 lg:py-4">
              <div className="flex flex-col gap-5 text-center lg:text-left max-w-none lg:max-w-[38rem] xl:max-w-[44rem]">
                <motion.p
                  custom={0}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="font-display text-sm sm:text-base tracking-[0.22em] uppercase text-teal-300/90"
                >
                  Assistant RH
                </motion.p>

                <motion.h1
                  custom={1}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="font-display text-4xl sm:text-5xl xl:text-6xl 2xl:text-7xl font-semibold text-white leading-[1.05] tracking-tight"
                >
                  Postulez en 2 minutes.
                </motion.h1>

                <motion.p
                  custom={2}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="text-base sm:text-lg xl:text-xl text-slate-300/95 leading-relaxed max-w-xl mx-auto lg:mx-0"
                >
                  Notre IA lit votre CV et votre lettre — même un scan — puis score
                  votre profil avec la même rigueur pour chaque candidat.
                </motion.p>

                <motion.div
                  custom={3}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-wrap items-center justify-center lg:justify-start gap-x-8 gap-y-2 text-sm text-slate-400"
                >
                  <span className="text-teal-200/80">Sans biais</span>
                  <span className="hidden sm:inline text-slate-600">·</span>
                  <span className="text-sky-200/80">Réponse sous 24h</span>
                  <span className="hidden sm:inline text-slate-600">·</span>
                  <span className="text-lime-200/70">4 critères factuels</span>
                </motion.div>
              </div>

              <motion.div
                custom={4}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="relative hidden lg:flex flex-1 min-h-[380px] xl:min-h-[460px] 2xl:min-h-[520px] w-full"
              >
                <HeroVisual />
              </motion.div>

              {/* Mobile : visual compact */}
              <motion.div
                custom={4}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="relative lg:hidden h-[260px] sm:h-[300px] w-full max-w-lg mx-auto"
              >
                <HeroVisual />
              </motion.div>
            </div>

            {/* Colonne droite — formulaire */}
            <motion.div
              custom={5}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex items-center w-full lg:pl-2"
            >
              <div className="w-full max-w-xl lg:max-w-none mx-auto bg-slate-800/45 backdrop-blur-md p-6 sm:p-8 xl:p-10 rounded-2xl border border-slate-700/50 shadow-xl">
                <CandidatureForm />
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <HowItWorks />
      <OpenPositions />
      <FAQ />
      <Footer />
    </div>
  );
}
