"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface SuccessMessageProps {
  visible: boolean;
  message?: string;
}

export default function SuccessMessage({
  visible,
  message = "Mistake saved",
}: SuccessMessageProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed bottom-[148px] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-[12px] bg-[#16A34A] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] shadow-[0_4px_16px_rgba(22,163,74,0.28)] sm:bottom-8"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
