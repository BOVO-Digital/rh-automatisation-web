"use client";

import { motion, useReducedMotion } from "framer-motion";

export function AnimatedBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div 
      className="fixed inset-0 z-[-1] bg-gradient-mesh opacity-80" 
      aria-hidden="true"
      animate={shouldReduceMotion ? {} : { scale: [1, 1.05, 1] }}
      transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}
