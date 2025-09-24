// apps/web/src/pages/ReservationsPage.jsx - Enhanced with real-time updates
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getReservations, cancelReservation } from '@/services/reservations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/useToast';
import { criticalQueryConfig } from '@/config/queryConfig';
import { 
  Calendar, 
  MapPin, 
  Users, 
  CreditCard, 
  X, 
  Eye,
  Search,
  Filter,
  Loader2,
  Bell,
  Clock,
  CheckCircle
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

const ReservationsPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    status: '',
    productType: '',
    search: ''
  });

  const {
    data: reservationsData,
    isLoading,
    isFetching,
    refetch
  } = useQuery({
    queryKey: ['reservations', filters],
    queryFn: () => getReservations(filters),
    ...criticalQueryConfig // Real-time updates every 5 seconds
  });

  const cancelReservationMutation = useMutation({
    mutationFn: ({ reservationId, reason }) => cancelReservation(reservationId, reason),
    onSuccess: () => {
      toast({
        title: "Réservation annulée",
        description: "Votre réservation a été annulée avec succès"
      });
      queryClient.invalidateQueries(['reservations']);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'annuler la réservation",
        variant: "destructive"
      });
    }
  });

  const handleCancelReservation = async (reservationId) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
      return;
    }

    cancelReservationMutation.mutate({
      reservationId,
      reason: 'Annulation demandée par le client'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending_payment: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
      no_show: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-3 w-3" />;
      case 'pending_payment':
        return <Clock className="h-3 w-3" />;
      case 'cancelled':
        return <X className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending_payment: 'En attente de paiement',
      confirmed: 'Confirmée',
      cancelled: 'Annulée',
      completed: 'Terminée',
      no_show: 'Non présentée'
    };
    return labels[status] || status;
  };

  const getProductTypeLabel = (type) => {
    const labels = {
      hotel: 'Hôtel',
      car: 'Voiture',
      flight: 'Vol',
      package: 'Package'
    };
    return labels[type] || type;
  };

  // Check for new reservations (last 10 minutes)
  const recentReservations = reservationsData?.reservations.filter(r => {
    const createdAt = new Date(r.createdAt);
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    return createdAt > tenMinutesAgo;
  }).length || 0;

  // Calculate real-time stats
  const stats = reservationsData ? {
    total: reservationsData.reservations.length,
    confirmed: reservationsData.reservations.filter(r => r.status === 'confirmed').length,
    pending: reservationsData.reservations.filter(r => r.status === 'pending_payment').length,
    cancelled: reservationsData.reservations.filter(r => r.status === 'cancelled').length,
  } : { total: 0, confirmed: 0, pending: 0, cancelled: 0 };

  return (
    <div className="space-y-6">
      {/* Header with real-time indicator */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mes réservations</h1>
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground">
              Gérez vos réservations et suivez leur statut
            </p>
            {isFetching && !isLoading && (
              <div className="flex items-center gap-1 text-blue-600 text-sm">
                <Loader2 className="h-3 w-3 animate-spin" />
                Synchronisation...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Real-time notifications */}
      {recentReservations > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Bell className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-800">
                  Nouvelles réservations !
                </h3>
                <p className="text-sm text-blue-700">
                  {recentReservations} nouvelle(s) réservation(s) dans les 10 dernières minutes
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Real-time stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">réservations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Confirmées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.confirmed}</div>
            <p className="text-xs text-muted-foreground">prêtes pour le voyage</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">paiement requis</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Annulées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <p className="text-xs text-muted-foreground">remboursement en cours</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>

            <Select
              value={filters.status}
              onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les statuts</SelectItem>
                <SelectItem value="pending_payment">En attente de paiement</SelectItem>
                <SelectItem value="confirmed">Confirmée</SelectItem>
                <SelectItem value="cancelled">Annulée</SelectItem>
                <SelectItem value="completed">Terminée</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.productType}
              onValueChange={(value) => setFilters(prev => ({ ...prev, productType: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les types</SelectItem>
                <SelectItem value="hotel">Hôtel</SelectItem>
                <SelectItem value="car">Voiture</SelectItem>
                <SelectItem value="flight">Vol</SelectItem>
                <SelectItem value="package">Package</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setFilters({ status: '', productType: '', search: '' })}
            >
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reservations list with real-time updates */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      ) : reservationsData && reservationsData.reservations.length > 0 ? (
        <div className="space-y-4">
          {reservationsData.reservations.map((reservation) => (
            <Card key={reservation._id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">
                        Réservation #{reservation.reservationNumber}
                      </h3>
                      <Badge className={`${getStatusColor(reservation.status)} flex items-center gap-1`}>
                        {getStatusIcon(reservation.status)}
                        {getStatusLabel(reservation.status)}
                      </Badge>
                      <Badge variant="outline">
                        {getProductTypeLabel(reservation.productType)}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Créée le {formatDate(reservation.createdAt)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">
                      {formatCurrency(reservation.pricing.total)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {reservation.pricing.currency}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div className="text-sm">
                      <div>Du {formatDate(reservation.dates.start)}</div>
                      <div>Au {formatDate(reservation.dates.end)}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div className="text-sm">
                      {reservation.travelers.length} voyageur(s)
                    </div>
                  </div>

                  {reservation.paymentId && (
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <div className="text-sm">
                        Paiement effectué
                      </div>
                    </div>
                  )}
                </div>

                {reservation.specialRequests && (
                  <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm font-medium mb-1">Demandes spéciales :</div>
                    <div className="text-sm text-muted-foreground">
                      {reservation.specialRequests}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    {reservation.travelers.map(t => `${t.firstName} ${t.lastName}`).join(', ')}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Détails
                    </Button>
                    {(reservation.status === 'confirmed' || reservation.status === 'pending_payment') && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleCancelReservation(reservation._id)}
                        disabled={cancelReservationMutation.isLoading}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Annuler
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucune réservation</h3>
            <p className="text-muted-foreground">
              Vous n'avez pas encore effectué de réservation.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ReservationsPage;