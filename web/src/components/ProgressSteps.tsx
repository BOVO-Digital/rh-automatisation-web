import { motion } from "framer-motion";

interface ProgressStepsProps {
  currentStep: 1 | 2;
}

export function ProgressSteps({ currentStep }: ProgressStepsProps) {
  return (
    <div className="flex flex-col gap-2 mb-8">
      <div className="flex justify-between text-sm font-medium">
        <span className={currentStep >= 1 ? "text-white" : "text-slate-500"}>Vos informations</span>
        <span className={currentStep >= 2 ? "text-white" : "text-slate-500"}>Vos documents</span>
      </div>
      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden relative">
        <motion.div 
          className="absolute top-0 left-0 h-full bg-blue-500 rounded-full"
          initial={{ width: currentStep === 1 ? "50%" : "100%" }}
          animate={{ width: currentStep === 1 ? "50%" : "100%" }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.8 }}
        />
      </div>
    </div>
  );
}
