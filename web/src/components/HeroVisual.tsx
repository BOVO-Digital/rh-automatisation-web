"use client";

import { motion, useReducedMotion } from "framer-motion";

const NODES = [
  { id: "cv", label: "CV + Lettre", x: 8, y: 42 },
  { id: "ia", label: "Analyse IA", x: 50, y: 28 },
  { id: "score", label: "Score /100", x: 92, y: 48 },
  { id: "route", label: "Décision RH", x: 50, y: 78 },
] as const;

/** Courbes premium (viewBox 0 0 100 100) */
const PATHS = [
  { d: "M12 42 C 28 18, 38 12, 50 28", delay: 0 },
  { d: "M50 28 C 66 12, 78 22, 88 48", delay: 0.35 },
  { d: "M88 48 C 78 68, 66 82, 50 78", delay: 0.7 },
  { d: "M50 78 C 32 72, 18 58, 12 42", delay: 1.05 },
  { d: "M50 28 C 50 45, 50 60, 50 78", delay: 0.5 },
] as const;

export function HeroVisual() {
  const reduce = useReducedMotion();

  return (
    <div className="relative w-full flex-1 min-h-[320px] lg:min-h-0 lg:h-full">
      {/* Halo atmosphérique */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[-10%] rounded-[40%] bg-[radial-gradient(ellipse_at_40%_40%,rgba(45,212,191,0.12),transparent_55%),radial-gradient(ellipse_at_70%_70%,rgba(56,189,248,0.08),transparent_50%)]"
      />

      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
      >
        <defs>
          <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#a3e635" stopOpacity="0.85" />
          </linearGradient>
          <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grille discrète */}
        <g opacity="0.12" stroke="#94a3b8" strokeWidth="0.15">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} x1={10 + i * 10} y1="8" x2={10 + i * 10} y2="92" />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1="8" y1={15 + i * 12} x2="92" y2={15 + i * 12} />
          ))}
        </g>

        {/* Paths de fond */}
        {PATHS.map((p, i) => (
          <path
            key={`base-${i}`}
            d={p.d}
            fill="none"
            stroke="url(#pathGrad)"
            strokeWidth="0.35"
            strokeOpacity="0.25"
            strokeLinecap="round"
          />
        ))}

        {/* Paths animés (dash) */}
        {PATHS.map((p, i) =>
          reduce ? null : (
            <motion.path
              key={`dash-${i}`}
              d={p.d}
              fill="none"
              stroke="url(#pathGrad)"
              strokeWidth="0.55"
              strokeLinecap="round"
              filter="url(#softGlow)"
              strokeDasharray="6 14"
              initial={{ strokeDashoffset: 40 }}
              animate={{ strokeDashoffset: [40, 0, -40] }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: "linear",
                delay: p.delay,
              }}
            />
          )
        )}

        {/* Particules le long des arcs principaux */}
        {!reduce &&
          PATHS.slice(0, 3).map((p, i) => (
            <circle key={`dot-${i}`} r="0.85" fill="#ecfeff" filter="url(#softGlow)" opacity="0.95">
              <animateMotion
                dur={`${3.2 + i * 0.25}s`}
                repeatCount="indefinite"
                begin={`${i * 0.85}s`}
                path={p.d}
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                dur={`${3.2 + i * 0.25}s`}
                repeatCount="indefinite"
                begin={`${i * 0.85}s`}
              />
            </circle>
          ))}

        {/* Nœuds */}
        {NODES.map((n, i) => (
          <g key={n.id}>
            {!reduce && (
              <motion.circle
                cx={n.x}
                cy={n.y}
                r="4.5"
                fill="none"
                stroke="#2dd4bf"
                strokeOpacity="0.35"
                initial={{ r: 3.5, opacity: 0.4 }}
                animate={{ r: [3.5, 6.5, 3.5], opacity: [0.35, 0.05, 0.35] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.4 }}
              />
            )}
            <motion.circle
              cx={n.x}
              cy={n.y}
              r="2.2"
              fill="#0f172a"
              stroke="#2dd4bf"
              strokeWidth="0.45"
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.12, type: "spring", stiffness: 220 }}
            />
            <circle cx={n.x} cy={n.y} r="0.8" fill="#5eead4" />
          </g>
        ))}
      </svg>

      {/* Labels HTML superposés (lisibles, pas des chips flottants marketing) */}
      <div className="pointer-events-none absolute inset-0">
        {NODES.map((n, i) => (
          <motion.div
            key={n.id}
            className="absolute -translate-x-1/2"
            style={{ left: `${n.x}%`, top: `calc(${n.y}% + 14px)` }}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 + i * 0.1 }}
          >
            <span className="block whitespace-nowrap text-[11px] font-medium tracking-[0.14em] uppercase text-teal-200/90 sm:text-xs">
              {n.label}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
