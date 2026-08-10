import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Music2, Info } from "lucide-react";

const ToastContext = createContext();

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  music: Music2,
  info: Info,
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toast = useCallback(
    (message, type = "success") => show(message, type),
    [show]
  );

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ show, toast }}>
      {children}
      <div className="toast-container" role="status" aria-live="polite">
        {toasts.map((t) => {
          const Icon = ICONS[t.type] || Info;
          return (
            <button
              key={t.id}
              className={`toast toast--${t.type}`}
              onClick={() => dismiss(t.id)}
            >
              <Icon size={18} strokeWidth={2.2} />
              <span>{t.message}</span>
            </button>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
