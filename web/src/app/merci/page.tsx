"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import Link from "next/link";

function Particles() {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; color: string; duration: number; delay: number }>>([]);

  useEffect(() => {
    const colors = ["#3b82f6", "#10b981", "#fbbf24", "#f43f5e", "#8b5cf6"];
    const newParticles = Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      duration: 2 + Math.random() * 2,
      delay: Math.random() * 0.5,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-2 h-2 rounded-full"
          style={{ backgroundColor: p.color, left: `${p.x}%`, top: `${p.y}%` }}
          initial={{ opacity: 0, scale: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0],
            y: [-20, 100],
            x: Math.random() > 0.5 ? [0, 30] : [0, -30],
          }}
          transition={{
            duration: p.duration,
            ease: "easeOut",
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
}

function MerciContent() {
  const searchParams = useSearchParams();
  const nom = searchParams.get("nom");
  const poste = searchParams.get("poste");

  const displayName = nom ? nom.split(" ")[0] : "Candidat(e)";
  const displayPoste = poste || "ce poste";

  return (
    <div className="bg-slate-800/60 backdrop-blur-md p-8 sm:p-12 rounded-2xl shadow-xl border border-slate-700/50 text-center max-w-lg w-full relative overflow-hidden">
      <Particles />
      
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
        className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm relative z-10"
      >
        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </motion.div>
      
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-3xl font-bold text-white mb-4 relative z-10"
      >
        Candidature reçue !
      </motion.h1>
      
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-slate-300 mb-8 relative z-10 text-lg leading-relaxed"
      >
        Bonjour <span className="font-semibold text-white">{displayName}</span>,<br/>nous avons bien reçu votre candidature pour le poste de <span className="font-semibold text-white">{displayPoste}</span>. Notre système va l'analyser et nous vous répondrons sous 24h.
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="relative z-10"
      >
        <Link 
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900"
        >
          Retour à l'accueil
        </Link>
      </motion.div>
    </div>
  );
}

export default function MerciPage() {
  return (
    <main className="relative min-h-screen flex items-center justify-center p-4">
      <AnimatedBackground />
      <Suspense fallback={<div className="text-slate-600 animate-pulse bg-white/50 p-8 rounded-2xl">Chargement...</div>}>
        <MerciContent />
      </Suspense>
    </main>
  );
}
