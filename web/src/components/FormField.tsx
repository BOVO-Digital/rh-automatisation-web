import { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FormFieldProps {
  label: string;
  id: string;
  error?: string;
  isValid?: boolean;
  children: ReactNode;
  required?: boolean;
}

export function FormField({ label, id, error, isValid, children, required }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={id} className="text-sm font-medium text-white flex items-center justify-between">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
      </label>
      <div className="relative">
        <motion.div
          animate={error ? { x: [-5, 5, -5, 5, 0] } : {}}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>

        <AnimatePresence>
          {isValid && !error && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            id={`${id}-error`}
            role="alert"
            className="text-sm text-red-500 font-medium"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
