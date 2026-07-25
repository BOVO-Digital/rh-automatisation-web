import { motion } from "framer-motion";

interface SubmitButtonProps {
  isLoading: boolean;
  disabled: boolean;
  label: string;
  loadingLabel: string;
}

export function SubmitButton({ isLoading, disabled, label, loadingLabel }: SubmitButtonProps) {
  return (
    <motion.button
      type="submit"
      disabled={disabled || isLoading}
      aria-label={isLoading ? loadingLabel : label}
      whileHover={disabled || isLoading ? {} : { y: -2 }}
      whileTap={disabled || isLoading ? {} : { scale: 0.98 }}
      className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-xl hover:bg-blue-500 transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-h-[52px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900 shadow-sm"
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="animate-pulse">{loadingLabel}</span>
        </span>
      ) : (
        label
      )}
    </motion.button>
  );
}
