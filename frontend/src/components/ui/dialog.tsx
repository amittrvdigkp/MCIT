import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

const Dialog = ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: React.ReactNode }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-50 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col transition-all duration-300">
        {children}
      </div>
    </div>
  )
}

const DialogHeader = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-900", className)}>
    <div className="flex-1">{children}</div>
  </div>
)

const DialogTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <h2 className={cn("text-xl font-bold text-gray-900 dark:text-white tracking-tight", className)}>
    {children}
  </h2>
)

const DialogDescription = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <p className={cn("text-sm text-gray-500 dark:text-gray-400 mt-1", className)}>
    {children}
  </p>
)

const DialogContent = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("flex-1 overflow-y-auto p-6", className)}>
    {children}
  </div>
)

const DialogFooter = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50", className)}>
    {children}
  </div>
)

const DialogClose = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
  >
    <X className="h-5 w-5" />
  </button>
)

export { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogContent, DialogFooter, DialogClose }
