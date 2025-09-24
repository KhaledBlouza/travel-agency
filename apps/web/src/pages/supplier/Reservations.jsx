// apps/web/src/pages/supplier/Reservations.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { 
  Search, 
  Filter,
  Calendar,
  Users,
  Mail,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  MessageSquare,
  DollarSign,
  Download,
  RefreshCw,
  TrendingUp,
  Building,
  Car,
  Plane
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, formatDate } from '@/lib/utils';
import { supplierQueryConfig } from '@/config/queryConfig';
import * as supplierApi from '@/services/supplier';

const SupplierReservations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    dateRange: 'all',
    page: 1
  });
  
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [noteText, setNoteText] = useState('');

  const { data: reservationsData, isLoading, isFetching } = useQuery({
    queryKey: ['supplier-reservations', filters],
    queryFn: () => supplierApi.getReservations(filters),
    ...supplierQueryConfig
  });

  const updateReservationMutation = useMutation({
    mutationFn: ({ id, updates }) => supplierApi.updateReservation(id, updates),
    onSuccess: () => {
      toast({
        title: "Réservation mise à jour",
        description: "Les modifications ont été sauvegardées"
      });
      queryClient.invalidateQueries(['supplier-reservations']);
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

  const addNoteMutation = useMutation({
    mutationFn: ({ id, note }) => supplierApi.addReservationNote(id, note),
    onSuccess: () => {
      toast({
        title: "Note ajoutée",
        description: "La note a été ajoutée à la réservation"
      });
      queryClient.invalidateQueries(['supplier-reservations']);
      setNoteText('');
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la note",
        variant: "destructive"
      });
    }
  });

  const getSupplierTypeInfo = () => {
    const typeInfo = {
      supplier_hotel: {
        icon: Building,
        label: 'Hôtel',
        itemName: 'chambres'
      },
      supplier_rental: {
        icon: Car,
        label: 'Location',
        itemName: 'véhicules'
      },
      supplier_airline: {
        icon: Plane,
        label: 'Compagnie aérienne',
        itemName: 'vols'
      }
    };
    return typeInfo[user.role] || typeInfo.supplier_hotel;
  };

  const typeInfo = getSupplierTypeInfo();
  const Icon = typeInfo.icon;

  const getStatusColor = (status) => {
    const colors = {
      pending_payment: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      completed: 'bg-blue-100 text-blue-800 border-blue-200',
      no_show: 'bg-gray-100 text-gray-800 border-gray-200',
      checked_in: 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-3 w-3" />;
      case 'pending_payment': return <Clock className="h-3 w-3" />;
      case 'cancelled': return <XCircle className="h-3 w-3" />;
      case 'completed': return <CheckCircle className="h-3 w-3" />;
      case 'checked_in': return <Users className="h-3 w-3" />;
      default: return <AlertTriangle className="h-3 w-3" />;
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending_payment: 'En attente paiement',
      confirmed: 'Confirmée',
      cancelled: 'Annulée',
      completed: 'Terminée',
      no_show: 'Non présenté',
      checked_in: 'Arrivé'
    };
    return labels[status] || status;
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

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    
    addNoteMutation.mutate({
      id: selectedReservation._id,
      note: noteText
    });
  };

  const getUpcomingReservations = () => {
    if (!reservationsData?.reservations) return [];
    
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    return reservationsData.reservations.filter(r => {
      const checkIn = parseISO(r.dates.start);
      return checkIn >= today && checkIn <= nextWeek && r.status === 'confirmed';
    });
  };

  const stats = reservationsData ? {
    total: reservationsData.pagination?.total || 0,
    confirmed: reservationsData.reservations?.filter(r => r.status === 'confirmed').length || 0,
    pending: reservationsData.reservations?.filter(r => r.status === 'pending_payment').length || 0,
    checkedIn: reservationsData.reservations?.filter(r => r.status === 'checked_in').length || 0,
    totalRevenue: reservationsData.reservations?.reduce((sum, r) => sum + (r.pricing?.total || 0), 0) || 0
  } : { total: 0, confirmed: 0, pending: 0, checkedIn: 0, totalRevenue: 0 };

  const upcomingReservations = getUpcomingReservations();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Calendar className="h-8 w-8 text-primary" />
            Gestion des Réservations
          </h1>
          <p className="text-muted-foreground">
            Suivez et gérez toutes les réservations de vos {typeInfo.itemName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => queryClient.invalidateQueries(['supplier-reservations'])}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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
            <p className="text-xs text-muted-foreground">à venir</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">paiement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Arrivés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.checkedIn}</div>
            <p className="text-xs text-muted-foreground">actuellement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Revenus</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-green-600 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1" />
              +12% ce mois
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reservations Alert */}
      {upcomingReservations.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-800">Arrivées prochaines</h3>
                <p className="text-sm text-blue-700">
                  {upcomingReservations.length} réservation(s) confirmée(s) arrivent dans les 7 prochains jours
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
                <SelectItem value="checked_in">Arrivé</SelectItem>
                <SelectItem value="completed">Terminée</SelectItem>
                <SelectItem value="cancelled">Annulée</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.dateRange}
              onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les dates</SelectItem>
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="week">Cette semaine</SelectItem>
                <SelectItem value="month">Ce mois</SelectItem>
                <SelectItem value="upcoming">À venir</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setFilters({ search: '', status: '', dateRange: 'all', page: 1 })}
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
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : reservationsData && reservationsData.reservations.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Réservation</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Voyageurs</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservationsData.reservations.map((reservation) => (
                  <TableRow key={reservation._id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(reservation)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        
                        {reservation.status === 'confirmed' && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusUpdate(reservation._id, 'checked_in')}
                          >
                            <Users className="h-4 w-4 mr-1" />
                            Check-in
                          </Button>
                        )}
                        
                        {reservation.status === 'checked_in' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStatusUpdate(reservation._id, 'completed')}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Terminer
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-xl font-semibold mb-2">Aucune réservation trouvée</h3>
              <p className="text-muted-foreground">
                {filters.search || filters.status || filters.dateRange !== 'all'
                  ? 'Aucune réservation ne correspond à vos critères.'
                  : 'Les réservations apparaîtront ici une fois effectuées.'
                }
              </p>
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
                <TabsTrigger value="notes">Notes</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-6 mt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Statut</label>
                      <div className="mt-1">
                        <Badge className={`${getStatusColor(selectedReservation.status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(selectedReservation.status)}
                          {getStatusLabel(selectedReservation.status)}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Dates de séjour</label>
                      <div className="mt-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Arrivée: {format(parseISO(selectedReservation.dates.start), 'EEEE dd MMMM yyyy', { locale: fr })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Départ: {format(parseISO(selectedReservation.dates.end), 'EEEE dd MMMM yyyy', { locale: fr })}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Durée</label>
                      <div className="mt-1">
                        {Math.ceil((parseISO(selectedReservation.dates.end) - parseISO(selectedReservation.dates.start)) / (1000 * 60 * 60 * 24))} nuit(s)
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
                      <label className="text-sm font-medium text-muted-foreground">Date de réservation</label>
                      <div className="mt-1">
                        {formatDate(selectedReservation.createdAt)}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Nombre de voyageurs</label>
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
                    <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm">{selectedReservation.specialRequests}</p>
                    </div>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="client" className="space-y-6 mt-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Informations de contact</label>
                      <div className="mt-2 space-y-3">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedReservation.clientEmail}</span>
                          <Button variant="outline" size="sm" onClick={() => window.open(`mailto:${selectedReservation.clientEmail}`)}>
                            Envoyer email
                          </Button>
                        </div>
                        {selectedReservation.clientPhone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{selectedReservation.clientPhone}</span>
                            <Button variant="outline" size="sm" onClick={() => window.open(`tel:${selectedReservation.clientPhone}`)}>
                              Appeler
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {selectedReservation.travelers && selectedReservation.travelers.length > 0 && (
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
                              {traveler.phone && (
                                <div className="text-sm text-muted-foreground">
                                  {traveler.phone}
                                </div>
                              )}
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
                          {selectedReservation.paymentStatus === 'succeeded' ? 'Payé' : 'En attente'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Montant payé</label>
                      <div className="mt-1 text-lg font-semibold">
                        {formatCurrency(selectedReservation.pricing?.total || 0)}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Devise</label>
                      <div className="mt-1">
                        {selectedReservation.pricing?.currency || 'TND'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Méthode de paiement</label>
                      <div className="mt-1 flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span>Carte bancaire</span>
                      </div>
                    </div>
                    
                    {selectedReservation.paymentId && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">ID Transaction</label>
                        <div className="mt-1 text-sm font-mono bg-muted/50 p-2 rounded">
                          {selectedReservation.paymentId}
                        </div>
                      </div>
                    )}

                    {selectedReservation.paymentDate && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Date de paiement</label>
                        <div className="mt-1">
                          {formatDate(selectedReservation.paymentDate)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="notes" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Ajouter une note</label>
                    <Textarea
                      placeholder="Ajoutez une note interne sur cette réservation..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      className="mt-2"
                      rows={3}
                    />
                    <Button 
                      onClick={handleAddNote}
                      disabled={!noteText.trim() || addNoteMutation.isLoading}
                      className="mt-2"
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      {addNoteMutation.isLoading ? 'Ajout...' : 'Ajouter note'}
                    </Button>
                  </div>

                  {selectedReservation.notes && selectedReservation.notes.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Historique des notes</label>
                      <div className="mt-2 space-y-3">
                        {selectedReservation.notes.map((note, index) => (
                          <div key={index} className="p-3 border rounded-lg bg-muted/50">
                            <div className="text-sm">{note.text}</div>
                            <div className="text-xs text-muted-foreground mt-2">
                              Par {note.author} le {formatDate(note.createdAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedReservation.status === 'confirmed' && (
                        <Button 
                          onClick={() => handleStatusUpdate(selectedReservation._id, 'checked_in')}
                          disabled={updateReservationMutation.isLoading}
                        >
                          <Users className="h-4 w-4 mr-2" />
                          Marquer arrivé
                        </Button>
                      )}
                      
                      {selectedReservation.status === 'checked_in' && (
                        <Button 
                          onClick={() => handleStatusUpdate(selectedReservation._id, 'completed')}
                          disabled={updateReservationMutation.isLoading}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Marquer terminé
                        </Button>
                      )}
                      
                      <Button 
                        variant="outline"
                        onClick={() => window.open(`mailto:${selectedReservation.clientEmail}`)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Envoyer email
                      </Button>
                      
                      {selectedReservation.clientPhone && (
                        <Button 
                          variant="outline"
                          onClick={() => window.open(`tel:${selectedReservation.clientPhone}`)}
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Appeler client
                        </Button>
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

export default SupplierReservations;
