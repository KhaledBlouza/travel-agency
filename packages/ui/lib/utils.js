// packages/ui/lib/utils.js
import { clsx } from 'clsx';

export function cn(...inputs) {
  return clsx(inputs);
}

export function formatCurrency(amount, currency = 'TND') {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(amount);
}

export function formatDate(date, format = 'dd/MM/yyyy') {
  if (!date) return '';
  return new Date(date).toLocaleDateString('fr-FR');
}
