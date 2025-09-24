// apps/web/src/pages/agent/Reservations.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Phone,
  Mail,
  Calendar,
  Users,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Download,
  RefreshCw,
  Plus
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { agentQueryConfig } from '@/config/queryConfig';
import * as agentApi from '@/services/agent';

const AgentReservations = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    productType: '',
    dateRange: '',
    page: 1
  });
  
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  const { data: reservationsData, isLoading, isFetching } = useQuery({
    queryKey: ['agent-reservations', filters],
    queryFn: () => agentApi.getReservations(filters),
    ...agentQueryConfig
  });

  const updateReservationMutation = useMutation({
    mutationFn: ({ id, updates }) => agentApi.updateReservation(id, updates),
    onSuccess: (data) => {
      toast({
        title: "Réservation mise à jour",
        description: "Les modifications ont été sauvegardées"
      });
      queryClient.invalidateQueries(['agent-reservations']);
      setIsDetailDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour la réservation",
        variant: "destructive"
      });
    }
  });

  const contactClientMutation = useMutation({
    mutationFn: ({ reservationId, method, message }) => agentApi.contactClient(reservationId, method, message),
    onSuccess: () => {
      toast({
        title: "Client contacté",
        description: "Le message a été envoyé avec succès"
      });
    }
  });

  const getStatusColor = (status) => {
    const colors = {
      pending_payment: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      completed: 'bg-blue-100 text-blue-800 border-blue-200',
      no_show: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-3 w-3" />;
      case 'pending_payment': return <Clock className="h-3 w-3" />;
      case 'cancelled': return <XCircle className="h-3 w-3" />;
      default: return <AlertTriangle className="h-3 w-3" />;
    }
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

  const handleViewDetails = (reservation) => {
    setSelectedReservation(reservation);
    setIsDetailDialogOpen(true);
  };

  const handleStatusUpdate = (reservationId, newStatus) => {
    updateReservationMutation.mutate({
      id: reservationId,
      updates: { status: newStatus }
    });
  };

  const handleContactClient = (reservation, method) => {
    const message = method === 'email' ? 
      `Bonjour,\n\nConcernant votre réservation #${reservation.reservationNumber}...\n\nCordialement,\nÉquipe Travel Agency` :
      `Bonjour, je vous appelle concernant votre réservation #${reservation.reservationNumber}`;
    
    contactClientMutation.mutate({
      reservationId: reservation._id,
      method,
      message
    });
  };

  const stats = reservationsData ? {
    total: reservationsData.pagination?.total || 0,
    confirmed: reservationsData.reservations?.filter(r => r.status === 'confirmed').length || 0,
    pending: reservationsData.reservations?.filter(r => r.status === 'pending_payment').length || 0,
    cancelled: reservationsData.reservations?.filter(r => r.status === 'cancelled').length || 0,
  } : { total: 0, confirmed: 0, pending: 0, cancelled: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Réservations</h1>
          <p className="text-muted-foreground">
            Gérez toutes les réservations clients et leur suivi
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => queryClient.invalidateQueries(['agent-reservations'])}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle réservation
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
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
            <p className="text-xs text-muted-foreground">à traiter</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtres de recherche
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
                className="pl-10"
              />
            </div>

            <Select
              value={filters.status}
              onValueChange={(value) => setFilters(prev => ({ ...prev, status: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les statuts</SelectItem>
                <SelectItem value="pending_payment">En attente paiement</SelectItem>
                <SelectItem value="confirmed">Confirmée</SelectItem>
                <SelectItem value="cancelled">Annulée</SelectItem>
                <SelectItem value="completed">Terminée</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.productType}
              onValueChange={(value) => setFilters(prev => ({ ...prev, productType: value, page: 1 }))}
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

            <Select
              value={filters.dateRange}
              onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes les dates</SelectItem>
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="week">Cette semaine</SelectItem>
                <SelectItem value="month">Ce mois</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setFilters({ search: '', status: '', productType: '', dateRange: '', page: 1 })}
            >
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reservations Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Réservations ({reservationsData?.pagination?.total || 0})
            </CardTitle>
            {isFetching && !isLoading && (
              <div className="flex items-center gap-1 text-blue-600 text-sm">
                <RefreshCw className="h-3 w-3 animate-spin" />
                Synchronisation...
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : reservationsData && reservationsData.reservations.length > 0 ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Réservation</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reservationsData.reservations.map((reservation) => (
                    <TableRow key={reservation._id} className="hover:bg-muted/50">
                      <TableCell>
                        <div>
                          <div className="font-medium">#{reservation.reservationNumber}</div>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(reservation.createdAt)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{reservation.clientEmail}</div>
                          <div className="text-sm text-muted-foreground">
                            {reservation.travelers?.length || 0} voyageur(s)
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getProductTypeLabel(reservation.productType)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>Du {formatDate(reservation.dates.start)}</div>
                          <div>Au {formatDate(reservation.dates.end)}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {formatCurrency(reservation.pricing?.total || 0)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(reservation.status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(reservation.status)}
                          {reservation.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(reservation)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleContactClient(reservation, 'phone')}
                          >
                            <Phone className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleContactClient(reservation, 'email')}
                          >
                            <Mail className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {reservationsData.pagination.pages > 1 && (
                <div className="flex justify-center mt-6">
                  <div className="flex gap-2">
                    {Array.from({ length: reservationsData.pagination.pages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={page === reservationsData.pagination.page ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilters(prev => ({ ...prev, page }))}
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-xl font-semibold mb-2">Aucune réservation trouvée</h3>
              <p className="text-muted-foreground mb-6">
                {filters.search || filters.status || filters.productType
                  ? 'Aucune réservation ne correspond à vos critères.'
                  : 'Aucune réservation disponible pour le moment.'
                }
              </p>
              {(filters.search || filters.status || filters.productType) && (
                <Button 
                  variant="outline" 
                  onClick={() => setFilters({ search: '', status: '', productType: '', dateRange: '', page: 1 })}
                >
                  Réinitialiser les filtres
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reservation Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Détails de la réservation #{selectedReservation?.reservationNumber}
            </DialogTitle>
          </DialogHeader>
          
          {selectedReservation && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="details">Détails</TabsTrigger>
                <TabsTrigger value="client">Client</TabsTrigger>
                <TabsTrigger value="payment">Paiement</TabsTrigger>
                <TabsTrigger value="actions">Actions</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-6 mt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Type de produit</label>
                      <div className="mt-1">
                        <Badge variant="outline">
                          {getProductTypeLabel(selectedReservation.productType)}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Statut</label>
                      <div className="mt-1">
                        <Badge className={`${getStatusColor(selectedReservation.status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(selectedReservation.status)}
                          {selectedReservation.status}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Dates</label>
                      <div className="mt-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Du {formatDate(selectedReservation.dates.start)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Au {formatDate(selectedReservation.dates.end)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Montant total</label>
                      <div className="mt-1 text-2xl font-bold">
                        {formatCurrency(selectedReservation.pricing?.total || 0)}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Date de création</label>
                      <div className="mt-1">
                        {formatDate(selectedReservation.createdAt)}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Voyageurs</label>
                      <div className="mt-1 flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{selectedReservation.travelers?.length || 0} personne(s)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedReservation.specialRequests && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Demandes spéciales</label>
                    <div className="mt-1 p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm">{selectedReservation.specialRequests}</p>
                    </div>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="client" className="space-y-6 mt-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Email</label>
                      <div className="mt-1 flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{selectedReservation.clientEmail}</span>
                      </div>
                    </div>
                    
                    {selectedReservation.travelers && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Liste des voyageurs</label>
                        <div className="mt-2 space-y-2">
                          {selectedReservation.travelers.map((traveler, index) => (
                            <div key={index} className="p-3 border rounded-lg">
                              <div className="font-medium">
                                {traveler.firstName} {traveler.lastName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {traveler.email}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="payment" className="space-y-6 mt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Statut du paiement</label>
                      <div className="mt-1">
                        <Badge variant={selectedReservation.paymentStatus === 'succeeded' ? 'default' : 'secondary'}>
                          {selectedReservation.paymentStatus || 'En attente'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Montant payé</label>
                      <div className="mt-1 text-lg font-semibold">
                        {formatCurrency(selectedReservation.pricing?.total || 0)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Méthode de paiement</label>
                      <div className="mt-1">
                        Carte bancaire
                      </div>
                    </div>
                    
                    {selectedReservation.paymentId && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">ID Transaction</label>
                        <div className="mt-1 text-sm font-mono">
                          {selectedReservation.paymentId}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="actions" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Actions sur la réservation</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedReservation.status === 'pending_payment' && (
                        <Button 
                          onClick={() => handleStatusUpdate(selectedReservation._id, 'confirmed')}
                          disabled={updateReservationMutation.isLoading}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Confirmer
                        </Button>
                      )}
                      
                      {(selectedReservation.status === 'confirmed' || selectedReservation.status === 'pending_payment') && (
                        <Button 
                          variant="destructive"
                          onClick={() => handleStatusUpdate(selectedReservation._id, 'cancelled')}
                          disabled={updateReservationMutation.isLoading}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Annuler
                        </Button>
                      )}
                      
                      <Button 
                        variant="outline"
                        onClick={() => handleContactClient(selectedReservation, 'email')}
                        disabled={contactClientMutation.isLoading}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Envoyer email
                      </Button>
                      
                      <Button 
                        variant="outline"
                        onClick={() => handleContactClient(selectedReservation, 'phone')}
                        disabled={contactClientMutation.isLoading}
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        Appeler client
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Historique des actions</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">Réservation créée</div>
                          <div className="text-xs text-muted-foreground">
                            {formatDate(selectedReservation.createdAt)}
                          </div>
                        </div>
                      </div>
                      
                      {selectedReservation.paymentId && (
                        <div className="flex items-center gap-3 p-3 border rounded-lg">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">Paiement reçu</div>
                            <div className="text-xs text-muted-foreground">
                              {formatDate(selectedReservation.updatedAt)}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AgentReservations;