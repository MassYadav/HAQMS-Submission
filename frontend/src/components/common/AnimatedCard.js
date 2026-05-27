"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export default function AnimatedCard({ children, className, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        delay: delay,
        ease: [0.21, 0.47, 0.32, 0.98] 
      }}
      className={cn(
        "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden",
        className
      )}
    >
      {children}
    </motion.div>
  )
}
