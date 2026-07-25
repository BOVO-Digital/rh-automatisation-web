"use client";
import { motion, useReducedMotion } from "framer-motion";

export function ProcessAnimation() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative w-full max-w-sm mx-auto h-[300px] items-center justify-center hidden lg:flex mt-12">
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="w-full h-full relative"
      >
        <svg viewBox="0 0 400 300" className="w-full h-full drop-shadow-sm">
          {/* Signal 1 (CV -> AI) */}
          {!shouldReduceMotion && (
            <motion.circle
              cx="110" cy="145" r="4" fill="#3b82f6"
              animate={{ cx: [110, 150], opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          )}

          {/* Document Icon (CV) */}
          <motion.g
            animate={shouldReduceMotion ? {} : { scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="50" y="110" width="50" height="70" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="60" y1="125" x2="90" y2="125" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="60" y1="145" x2="90" y2="145" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="60" y1="165" x2="75" y2="165" stroke="#cbd5e1" strokeWidth="2" />
          </motion.g>

          {/* AI Processor Icon */}
          <motion.g
            animate={shouldReduceMotion ? {} : { scale: [0.95, 1.02, 0.95], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          >
            <circle cx="200" cy="145" r="45" fill="#3b82f6" fillOpacity="0.1" stroke="#3b82f6" strokeWidth="2" />
            {/* Stylized AI nodes */}
            <circle cx="200" cy="145" r="10" fill="#3b82f6" />
            <line x1="200" y1="145" x2="175" y2="125" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="175" cy="125" r="4" fill="#3b82f6" />
            <line x1="200" y1="145" x2="225" y2="125" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="225" cy="125" r="4" fill="#3b82f6" />
            <line x1="200" y1="145" x2="200" y2="175" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="200" cy="175" r="4" fill="#3b82f6" />
            
            {/* Connection lines */}
            <line x1="150" y1="145" x2="120" y2="145" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
            <line x1="250" y1="145" x2="280" y2="145" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
          </motion.g>

          {/* Signal 2 (AI -> Score) */}
          {!shouldReduceMotion && (
            <motion.circle
              cx="250" cy="145" r="4" fill="#10b981"
              animate={{ cx: [250, 290], opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 1 }}
            />
          )}

          {/* Score/Response Icon */}
          <motion.g
            animate={shouldReduceMotion ? {} : { scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          >
            <rect x="290" y="115" width="60" height="60" rx="30" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="2" />
            <path d="M305 145 l10 10 l20 -20" stroke="#10b981" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}
