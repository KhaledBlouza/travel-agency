// apps/web/src/hooks/useNotifications.js
import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';

export const useNotifications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;

    // Browser notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Listen for data changes and show notifications
    const handleQueryUpdate = () => {
      // Check for new reservations
      const reservationsData = queryClient.getQueryData(['reservations']);
      if (reservationsData?.reservations) {
        const recentReservations = reservationsData.reservations.filter(r => {
          const createdAt = new Date(r.createdAt);
          const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
          return createdAt > oneMinuteAgo;
        });

        if (recentReservations.length > 0) {
          showNotification('Nouvelle réservation', `${recentReservations.length} nouvelle(s) réservation(s)`);
        }
      }

      // Check for user status changes (for admins)
      if (user.role === 'admin') {
        const usersData = queryClient.getQueryData(['admin-users']);
        if (usersData?.users) {
          const pendingUsers = usersData.users.filter(u => u.status === 'pending');
          if (pendingUsers.length > 0) {
            const notification = {
              id: Date.now(),
              type: 'info',
              title: 'Utilisateurs en attente',
              message: `${pendingUsers.length} utilisateur(s) en attente d'approbation`,
              timestamp: new Date()
            };
            addNotification(notification);
          }
        }
      }

      // Check for payment updates
      const paymentsData = queryClient.getQueryData(['payments']);
      if (paymentsData?.payments) {
        const completedPayments = paymentsData.payments.filter(p => {
          const processedAt = new Date(p.processedAt);
          const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
          return p.status === 'succeeded' && processedAt > oneMinuteAgo;
        });

        if (completedPayments.length > 0) {
          showNotification('Paiement confirmé', 'Votre paiement a été traité avec succès');
        }
      }
    };

    // Subscribe to query cache changes
    const unsubscribe = queryClient.getQueryCache().subscribe(handleQueryUpdate);

    return () => {
      unsubscribe();
    };
  }, [user, queryClient]);

  const showNotification = (title, body) => {
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
        tag: 'travel-agency'
      });
    }

    // In-app notification
    const notification = {
      id: Date.now(),
      type: 'success',
      title,
      message: body,
      timestamp: new Date()
    };
    addNotification(notification);
  };

  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev.slice(0, 4)]); // Keep last 5
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      removeNotification(notification.id);
    }, 5000);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    showNotification
  };
};