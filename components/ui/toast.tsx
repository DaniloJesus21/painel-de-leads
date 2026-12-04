"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type Tipo = "ok" | "erro" | "info";
type ToastFn = (mensagem: string, tipo?: Tipo) => void;

const ToastContext = React.createContext<ToastFn>(() => {});

export function useToast() {
  return React.useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [item, setItem] = React.useState<{
    id: number;
    mensagem: string;
    tipo: Tipo;
  } | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>();

  const toast = React.useCallback<ToastFn>((mensagem, tipo = "ok") => {
    clearTimeout(timer.current);
    setItem({ id: Date.now(), mensagem, tipo });
    timer.current = setTimeout(() => setItem(null), 3200);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex justify-center px-4 lg:bottom-6 lg:justify-end lg:px-6"
      >
        {item && (
          <div
            key={item.id}
            className="pointer-events-auto flex items-center gap-2 rounded-xl bg-inverse-surface px-4 py-2.5 text-label-md text-inverse-on-surface shadow-xl"
          >
            {item.tipo === "ok" && (
              <CheckCircle2 size={18} className="text-tertiary-fixed" />
            )}
            {item.tipo === "erro" && (
              <AlertCircle size={18} className="text-error-container" />
            )}
            {item.tipo === "info" && (
              <Info size={18} className="text-primary-fixed-dim" />
            )}
            {item.mensagem}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
