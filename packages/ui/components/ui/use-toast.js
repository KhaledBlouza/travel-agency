// apps/web/src/components/ui/use-toast.js
import { useState, useCallback } from 'react';

const toastTimeouts = new Map();

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback(({ id, title, description, action, variant = 'default', duration = 5000 }) => {
    const toastId = id || Math.random().toString(36).substr(2, 9);
    
    const newToast = {
      id: toastId,
      title,
      description,
      action,
      variant,
    };

    setToasts((prevToasts) => [...prevToasts, newToast]);

    if (duration > 0) {
      const timeoutId = setTimeout(() => {
        setToasts((prevToasts) => prevToasts.filter((t) => t.id !== toastId));
        toastTimeouts.delete(toastId);
      }, duration);

      toastTimeouts.set(toastId, timeoutId);
    }

    return {
      id: toastId,
      dismiss: () => {
        setToasts((prevToasts) => prevToasts.filter((t) => t.id !== toastId));
        const timeoutId = toastTimeouts.get(toastId);
        if (timeoutId) {
          clearTimeout(timeoutId);
          toastTimeouts.delete(toastId);
        }
      },
    };
  }, []);

  return { toast, toasts };
};
