import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toastlar, setToastlar] = useState([]);

  const toastGoster = useCallback((mesaj, tip = 'success') => {
    const id = Date.now() + Math.random();
    setToastlar((prev) => [...prev, { id, mesaj, tip }]);

    setTimeout(() => {
      setToastlar((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toastKapat = (id) => {
    setToastlar((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toastGoster }}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toastlar.map((t) => (
          <div key={t.id} className={`toast toast-${t.tip}`} role="status">
            <span>{t.mesaj}</span>
            <button
              type="button"
              className="toast-close"
              aria-label="Kapat"
              onClick={() => toastKapat(t.id)}
            >
              &#10005;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);