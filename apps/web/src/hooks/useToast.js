// src/hooks/useToast.js
export const useToast = () => {
  const toast = ({ title, description, variant = 'default', duration = 5000, action }) => {
    console.log('Toast:', { title, description, variant });
    return Date.now();
  };

  const success = (message) => toast({
    title: 'Success',
    description: message,
    variant: 'success'
  });

  const error = (message) => toast({
    title: 'Error', 
    description: message,
    variant: 'destructive'
  });

  const info = (message) => toast({
    title: 'Info',
    description: message,
    variant: 'default'
  });

  const warning = (message) => toast({
    title: 'Warning',
    description: message,
    variant: 'warning'
  });

  const dismiss = (id) => {
    console.log('Dismiss toast:', id);
  };

  return { 
    toast, 
    success, 
    error, 
    info, 
    warning,
    dismiss,
    toasts: []
  };
};