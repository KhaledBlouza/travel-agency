// apps/web/src/pages/supplier/Dashboard.jsx - Enhanced with real-time updates
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Building, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  Plus,
  Settings,
  BarChart3,
  Loader2,
  Bell
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { supplierQueryConfig } from '@/config/queryConfig';
import * as supplierApi from '@/services/supplier';

const SupplierDashboard = () => {
  const { user } = useAuth();

  const { data: listings, isFetching: listingsFetching } = useQuery({
    queryKey: ['supplier-listings'],
    queryFn: () => supplierApi.getListings({ limit: 5 }),
    ...supplierQueryConfig // Real-time updates every 7 seconds
  });

  const { data: reservations, isFetching: reservationsFetching } = useQuery({
    queryKey: ['supplier-reservations'],
    queryFn: () => supplierApi.getReservations({ limit: 10 }),
    ...supplierQueryConfig
  });

  const getSupplierTypeLabel = (role) => {
    const labels = {
      supplier_hotel: 'Hôtel',
      supplier_rental: 'Location de voitures',
      supplier_airline: 'Compagnie aérienne'
    };
    return labels[role] || role;
  };

  // Calculate real-time stats
  const totalReservations = reservations?.reservations.length || 0;
  const confirmedReservations = reservations?.reservations.filter(r => r.status === 'confirmed').length || 0;
  const totalRevenue = reservations?.reservations
    .filter(r => r.status === 'confirmed')
    .reduce((sum, r) => sum + r.pricing.total, 0) || 0;

  // Check for new reservations (last 5 minutes)
  const recentReservations = reservations?.reservations.filter(r => {
    const createdAt = new Date(r.createdAt);
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return createdAt > fiveMinutesAgo;
  }).length || 0;

  return (
    <div className="space-y-6">
      {/* Header with real-time indicator */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Fournisseur</h1>
          <p className="text-muted-foreground">
            Gérez vos {getSupplierTypeLabel(user.role).toLowerCase()}s et réservations
          </p>
        </div>
        {(listingsFetching || reservationsFetching) && (
          <div className="flex items-center gap-1 text-blue-600 text-sm">
            <Loader2 className="h-3 w-3 animate-spin" />
            Synchronisation...
          </div>
        )}
      </div>

      {/* Real-time notifications */}
      {recentReservations > 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Bell className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-green-800">
                  Nouvelles réservations !
                </h3>
                <p className="text-sm text-green-700">
                  {recentReservations} nouvelle(s) réservation(s) dans les 5 dernières minutes
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Overview Stats with real-time updates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mes listings</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{listings?.pagination.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {listings?.listings.filter(l => l.status === 'active').length || 0} actifs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Réservations</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReservations}</div>
            <p className="text-xs text-muted-foreground">
              {confirmedReservations} confirmées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenus</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Ce mois
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taux d'occupation</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalReservations > 0 ? Math.round((confirmedReservations / totalReservations) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Réservations confirmées
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Listings with live updates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Mes {getSupplierTypeLabel(user.role).toLowerCase()}s</span>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {listings && listings.listings.length > 0 ? (
              <div className="space-y-3">
                {listings.listings.slice(0, 5).map((listing) => (
                  <div key={listing._id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium">{listing.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {listing.address?.city}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                        {listing.status}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  Voir tous mes listings
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  Aucun listing créé
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Créer mon premier listing
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Reservations with live updates */}
        <Card>
          <CardHeader>
            <CardTitle>Réservations récentes</CardTitle>
          </CardHeader>
          <CardContent>
            {reservations && reservations.reservations.length > 0 ? (
              <div className="space-y-3">
                {reservations.reservations.slice(0, 5).map((reservation) => (
                  <div key={reservation._id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium">#{reservation.reservationNumber}</div>
                      <div className="text-sm text-muted-foreground">
                        {reservation.clientId?.email}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        {formatCurrency(reservation.pricing.total)}
                      </div>
                      <Badge variant={
                        reservation.status === 'confirmed' ? 'default' :
                        reservation.status === 'pending_payment' ? 'secondary' : 'outline'
                      }>
                        {reservation.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  Voir toutes les réservations
                </Button>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                Aucune réservation
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex-col">
              <Plus className="h-6 w-6 mb-2" />
              Nouveau listing
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Settings className="h-6 w-6 mb-2" />
              Gérer inventaire
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <BarChart3 className="h-6 w-6 mb-2" />
              Mes statistiques
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SupplierDashboard;