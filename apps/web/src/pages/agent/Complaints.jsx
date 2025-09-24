// apps/web/src/pages/agent/Complaints.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import { 
  Search, 
  Filter, 
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  Mail,
  Phone,
  Calendar,
  ArrowRight,
  Send,
  RefreshCw,
  Eye,
  Edit,
  Archive,
  Star,
  Flag
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { agentQueryConfig } from '@/config/queryConfig';
import * as agentApi from '@/services/agent';

const AgentComplaints = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    category: '',
    page: 1
  });
  
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');

  const { data: complaintsData, isLoading, isFetching } = useQuery({
    queryKey: ['agent-complaints', filters],
    queryFn: () => agentApi.getComplaints(filters),
    ...agentQueryConfig
  });

  const updateComplaintMutation = useMutation({
    mutationFn: ({ id, updates }) => agentApi.updateComplaint(id, updates),
    onSuccess: () => {
      toast({
        title: "Réclamation mise à jour",
        description: "Les modifications ont été sauvegardées"
      });
      queryClient.invalidateQueries(['agent-complaints']);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour la réclamation",
        variant: "destructive"
      });
    }
  });

  const replyToComplaintMutation = useMutation({
    mutationFn: ({ id, message }) => agentApi.replyToComplaint(id, message),
    onSuccess: () => {
      toast({
        title: "Réponse envoyée",
        description: "Votre réponse a été envoyée au client"
      });
      queryClient.invalidateQueries(['agent-complaints']);
      setReplyMessage('');
      setIsDetailDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer la réponse",
        variant: "destructive"
      });
    }
  });

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-red-100 text-red-800 border-red-200',
      in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
      waiting_client: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      resolved: 'bg-green-100 text-green-800 border-green-200',
      closed: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open': return <AlertTriangle className="h-3 w-3" />;
      case 'in_progress': return <Clock className="h-3 w-3" />;
      case 'resolved': return <CheckCircle className="h-3 w-3" />;
      case 'closed': return <Archive className="h-3 w-3" />;
      default: return <MessageSquare className="h-3 w-3" />;
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'text-green-600',
      medium: 'text-yellow-600',
      high: 'text-red-600',
      urgent: 'text-red-800 font-bold'
    };
    return colors[priority] || 'text-gray-600';
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'urgent') return <Flag className="h-3 w-3 text-red-600" />;
    if (priority === 'high') return <Flag className="h-3 w-3 text-orange-600" />;
    return null;
  };

  const getStatusLabel = (status) => {
    const labels = {
      open: 'Ouverte',
      in_progress: 'En cours',
      waiting_client: 'En attente client',
      resolved: 'Résolue',
      closed: 'Fermée'
    };
    return labels[status] || status;
  };

  const getCategoryLabel = (category) => {
    const labels = {
      service_quality: 'Qualité de service',
      billing: 'Facturation',
      cancellation: 'Annulation',
      booking_issue: 'Problème de réservation',
      product_issue: 'Problème produit',
      other: 'Autre'
    };
    return labels[category] || category;
  };

  const handleViewDetails = (complaint) => {
    setSelectedComplaint(complaint);
    setIsDetailDialogOpen(true);
  };

  const handleStatusUpdate = (complaintId, newStatus) => {
    updateComplaintMutation.mutate({
      id: complaintId,
      updates: { status: newStatus }
    });
  };

  const handlePriorityUpdate = (complaintId, newPriority) => {
    updateComplaintMutation.mutate({
      id: complaintId,
      updates: { priority: newPriority }
    });
  };

  const handleReply = () => {
    if (!replyMessage.trim()) {
      toast({
        title: "Message requis",
        description: "Veuillez saisir votre réponse",
        variant: "destructive"
      });
      return;
    }

    replyToComplaintMutation.mutate({
      id: selectedComplaint._id,
      message: replyMessage
    });
  };

  const stats = complaintsData ? {
    total: complaintsData.pagination?.total || 0,
    open: complaintsData.complaints?.filter(c => c.status === 'open').length || 0,
    inProgress: complaintsData.complaints?.filter(c => c.status === 'in_progress').length || 0,
    resolved: complaintsData.complaints?.filter(c => c.status === 'resolved').length || 0,
    urgent: complaintsData.complaints?.filter(c => c.priority === 'urgent').length || 0,
  } : { total: 0, open: 0, inProgress: 0, resolved: 0, urgent: 0 };

  const getTimeAgo = (date) => {
    const now = new Date();
    const past = new Date(date);
    const diffInHours = Math.floor((now - past) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Il y a moins d\'1h';
    if (diffInHours < 24) return `Il y a ${diffInHours}h`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `Il y a ${diffInDays} jour${diffInDays > 1 ? 's' : ''}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Réclamations</h1>
          <p className="text-muted-foreground">
            Traitez et résolvez les réclamations clients
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => queryClient.invalidateQueries(['agent-complaints'])}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">réclamations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Ouvertes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.open}</div>
            <p className="text-xs text-muted-foreground">à traiter</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">En cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
            <p className="text-xs text-muted-foreground">en traitement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Résolues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
            <p className="text-xs text-muted-foreground">ce mois</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Urgentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-800">{stats.urgent}</div>
            <p className="text-xs text-muted-foreground">priorité haute</p>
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
                <SelectItem value="open">Ouverte</SelectItem>
                <SelectItem value="in_progress">En cours</SelectItem>
                <SelectItem value="waiting_client">En attente client</SelectItem>
                <SelectItem value="resolved">Résolue</SelectItem>
                <SelectItem value="closed">Fermée</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.priority}
              onValueChange={(value) => setFilters(prev => ({ ...prev, priority: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Priorité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes priorités</SelectItem>
                <SelectItem value="low">Faible</SelectItem>
                <SelectItem value="medium">Moyenne</SelectItem>
                <SelectItem value="high">Haute</SelectItem>
                <SelectItem value="urgent">Urgente</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.category}
              onValueChange={(value) => setFilters(prev => ({ ...prev, category: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes catégories</SelectItem>
                <SelectItem value="service_quality">Qualité service</SelectItem>
                <SelectItem value="billing">Facturation</SelectItem>
                <SelectItem value="cancellation">Annulation</SelectItem>
                <SelectItem value="booking_issue">Réservation</SelectItem>
                <SelectItem value="product_issue">Produit</SelectItem>
                <SelectItem value="other">Autre</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setFilters({ search: '', status: '', priority: '', category: '', page: 1 })}
            >
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Complaints List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Réclamations ({complaintsData?.pagination?.total || 0})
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
          ) : complaintsData && complaintsData.complaints.length > 0 ? (
            <div className="space-y-4">
              {complaintsData.complaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleViewDetails(complaint)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{complaint.subject}</h3>
                        <div className="flex items-center gap-2">
                          {getPriorityIcon(complaint.priority)}
                          <Badge className={`${getStatusColor(complaint.status)} flex items-center gap-1`}>
                            {getStatusIcon(complaint.status)}
                            {getStatusLabel(complaint.status)}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {complaint.clientEmail}
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {getCategoryLabel(complaint.category)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {getTimeAgo(complaint.createdAt)}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {complaint.description}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <span className={`text-xs font-medium ${getPriorityColor(complaint.priority)}`}>
                        {complaint.priority?.toUpperCase()}
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                  
                  {complaint.assignedAgent && (
                    <div className="text-xs text-muted-foreground">
                      Assigné à: {complaint.assignedAgent}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-xl font-semibold mb-2">Aucune réclamation trouvée</h3>
              <p className="text-muted-foreground mb-6">
                {filters.search || filters.status || filters.priority || filters.category
                  ? 'Aucune réclamation ne correspond à vos critères.'
                  : 'Aucune réclamation disponible pour le moment.'
                }
              </p>
              {(filters.search || filters.status || filters.priority || filters.category) && (
                <Button 
                  variant="outline" 
                  onClick={() => setFilters({ search: '', status: '', priority: '', category: '', page: 1 })}
                >
                  Réinitialiser les filtres
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Complaint Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Détails de la réclamation - {selectedComplaint?.subject}
            </DialogTitle>
          </DialogHeader>
          
          {selectedComplaint && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="details">Détails</TabsTrigger>
                <TabsTrigger value="history">Historique</TabsTrigger>
                <TabsTrigger value="reply">Répondre</TabsTrigger>
                <TabsTrigger value="actions">Actions</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-6 mt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Statut</label>
                      <div className="mt-1">
                        <Badge className={`${getStatusColor(selectedComplaint.status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(selectedComplaint.status)}
                          {getStatusLabel(selectedComplaint.status)}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Priorité</label>
                      <div className="mt-1 flex items-center gap-2">
                        {getPriorityIcon(selectedComplaint.priority)}
                        <span className={`font-medium ${getPriorityColor(selectedComplaint.priority)}`}>
                          {selectedComplaint.priority?.charAt(0).toUpperCase() + selectedComplaint.priority?.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Catégorie</label>
                      <div className="mt-1">
                        <Badge variant="outline">
                          {getCategoryLabel(selectedComplaint.category)}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Date de création</label>
                      <div className="mt-1 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDate(selectedComplaint.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Client</label>
                      <div className="mt-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedComplaint.clientEmail}</span>
                        </div>
                        {selectedComplaint.clientPhone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{selectedComplaint.clientPhone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {selectedComplaint.reservationNumber && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Réservation liée</label>
                        <div className="mt-1">
                          <Badge variant="secondary">
                            #{selectedComplaint.reservationNumber}
                          </Badge>
                        </div>
                      </div>
                    )}
                    
                    {selectedComplaint.assignedAgent && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Agent assigné</label>
                        <div className="mt-1">
                          <span>{selectedComplaint.assignedAgent}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Description de la réclamation</label>
                  <div className="mt-2 p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm leading-relaxed">{selectedComplaint.description}</p>
                  </div>
                </div>

                {selectedComplaint.attachments && selectedComplaint.attachments.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Pièces jointes</label>
                    <div className="mt-2 space-y-2">
                      {selectedComplaint.attachments.map((attachment, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 border rounded">
                          <span className="text-sm">{attachment.name}</span>
                          <Button variant="outline" size="sm">Télécharger</Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="history" className="space-y-4 mt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 border rounded-lg bg-blue-50">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-sm">Réclamation créée</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(selectedComplaint.createdAt)}
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Par {selectedComplaint.clientEmail}
                      </div>
                    </div>
                  </div>

                  {selectedComplaint.responses && selectedComplaint.responses.map((response, index) => (
                    <div key={index} className="flex items-start gap-3 p-4 border rounded-lg">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-sm">
                            Réponse de {response.agentName || 'Agent'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatDate(response.createdAt)}
                          </div>
                        </div>
                        <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                          {response.message}
                        </div>
                      </div>
                    </div>
                  ))}

                  {selectedComplaint.status === 'resolved' && (
                    <div className="flex items-center gap-3 p-4 border rounded-lg bg-green-50">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div className="flex-1">
                        <div className="font-medium text-sm text-green-800">
                          Réclamation résolue
                        </div>
                        <div className="text-sm text-green-700">
                          {formatDate(selectedComplaint.resolvedAt || selectedComplaint.updatedAt)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="reply" className="space-y-4 mt-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Votre réponse</label>
                    <Textarea
                      placeholder="Saisissez votre réponse au client..."
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      className="mt-2 min-h-[120px]"
                    />
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      Cette réponse sera envoyée par email au client
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline">
                        Sauvegarder brouillon
                      </Button>
                      <Button onClick={handleReply} disabled={replyToComplaintMutation.isLoading}>
                        <Send className="h-4 w-4 mr-2" />
                        {replyToComplaintMutation.isLoading ? 'Envoi...' : 'Envoyer réponse'}
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="actions" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Changer le statut</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedComplaint.status !== 'in_progress' && (
                        <Button 
                          variant="outline"
                          onClick={() => handleStatusUpdate(selectedComplaint._id, 'in_progress')}
                          disabled={updateComplaintMutation.isLoading}
                        >
                          <Clock className="h-4 w-4 mr-2" />
                          Prendre en charge
                        </Button>
                      )}
                      
                      {selectedComplaint.status !== 'waiting_client' && (
                        <Button 
                          variant="outline"
                          onClick={() => handleStatusUpdate(selectedComplaint._id, 'waiting_client')}
                          disabled={updateComplaintMutation.isLoading}
                        >
                          <User className="h-4 w-4 mr-2" />
                          En attente client
                        </Button>
                      )}
                      
                      {selectedComplaint.status !== 'resolved' && (
                        <Button 
                          onClick={() => handleStatusUpdate(selectedComplaint._id, 'resolved')}
                          disabled={updateComplaintMutation.isLoading}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Marquer résolu
                        </Button>
                      )}
                      
                      <Button 
                        variant="destructive"
                        onClick={() => handleStatusUpdate(selectedComplaint._id, 'closed')}
                        disabled={updateComplaintMutation.isLoading}
                      >
                        <Archive className="h-4 w-4 mr-2" />
                        Fermer
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Changer la priorité</h3>
                    <div className="grid grid-cols-4 gap-2">
                      {['low', 'medium', 'high', 'urgent'].map((priority) => (
                        <Button
                          key={priority}
                          variant={selectedComplaint.priority === priority ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handlePriorityUpdate(selectedComplaint._id, priority)}
                          disabled={updateComplaintMutation.isLoading}
                        >
                          {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Actions client</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <Button 
                        variant="outline"
                        onClick={() => window.open(`mailto:${selectedComplaint.clientEmail}`)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Envoyer email
                      </Button>
                      
                      {selectedComplaint.clientPhone && (
                        <Button 
                          variant="outline"
                          onClick={() => window.open(`tel:${selectedComplaint.clientPhone}`)}
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Appeler client
                        </Button>
                      )}
                      
                      <Button variant="outline">
                        <Star className="h-4 w-4 mr-2" />
                        Suivre client
                      </Button>
                      
                      <Button variant="outline">
                        <Eye className="h-4 w-4 mr-2" />
                        Voir profil
                      </Button>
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

export default AgentComplaints;