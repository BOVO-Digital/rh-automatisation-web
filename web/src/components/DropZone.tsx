"use client";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface DropZoneProps {
  id: string;
  onFileSelect: (file: File | null) => void;
  error?: string;
  accept?: string;
  maxSizeMB?: number;
  label: string;
}

export function DropZone({ id, onFileSelect, error, accept = "application/pdf", maxSizeMB = 5, label }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayError = internalError || error;

  const validateAndSetFile = (selectedFile: File) => {
    setInternalError(null);
    
    if (accept === "application/pdf" && selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setInternalError("Le fichier doit être un PDF.");
      onFileSelect(null);
      setFile(null);
      return;
    }

    if (selectedFile.size > maxSizeMB * 1024 * 1024) {
      setInternalError(`Le fichier dépasse la taille maximale de ${maxSizeMB}MB.`);
      onFileSelect(null);
      setFile(null);
      return;
    }

    setIsReading(true);
    setTimeout(() => {
      setIsReading(false);
      setFile(selectedFile);
      onFileSelect(selectedFile);
    }, 1500); // Simulation de l'analyse (1.5s)
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="text-sm font-medium text-white">{label} <span className="text-red-500">*</span></div>
      
      <motion.div
        animate={displayError ? { x: [-5, 5, -5, 5, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => !isReading && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!isReading) inputRef.current?.click();
            }
          }}
          className={`relative overflow-hidden border-2 rounded-xl p-6 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center text-center outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            isDragOver 
              ? "border-blue-500 bg-blue-900/20 scale-[1.02]" 
              : displayError 
                ? "border-red-400 bg-red-900/20 hover:bg-red-900/30" 
                : file 
                  ? "border-emerald-500 bg-emerald-900/20" 
                  : "border-dashed border-slate-700 hover:border-blue-500 hover:bg-slate-800"
          }`}
        >
          <input
            id={id}
            type="file"
            ref={inputRef}
            onChange={handleChange}
            accept={accept}
            className="hidden"
            aria-label={`Téléverser ${label}`}
          />

          <AnimatePresence mode="wait">
            {isReading ? (
              <motion.div
                key="reading"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center gap-3 w-full"
              >
                <div className="text-blue-500 font-medium">Lecture du document...</div>
                <div className="w-full max-w-[200px] h-1.5 bg-blue-100 rounded-full overflow-hidden relative">
                  <motion.div 
                    className="h-full bg-blue-500 rounded-full relative overflow-hidden"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 1.5, ease: "linear" }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" style={{ backgroundSize: '200% 100%' }} />
                  </motion.div>
                </div>
              </motion.div>
            ) : file ? (
              <motion.div
                key="file"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", bounce: 0.4 }}
                className="flex flex-col items-center gap-2"
              >
                <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="font-medium text-white line-clamp-1">{file.name}</div>
                <div className="text-sm text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="mt-2 text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
                >
                  Retirer le fichier
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }} 
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                >
                  <svg className={`w-10 h-10 ${displayError ? 'text-red-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </motion.div>
                <div className="text-sm text-slate-300">
                  <span className="font-semibold text-blue-400">Cliquez</span> ou glissez un fichier ici
                </div>
                <div className="text-xs text-slate-500">PDF uniquement (max {maxSizeMB}MB)</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-sm text-red-500 font-medium"
            id={`${id}-error`}
            role="alert"
          >
            {displayError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
