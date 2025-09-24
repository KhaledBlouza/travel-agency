// apps/web/src/pages/admin/Users.jsx - Enhanced with real-time updates
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/useToast';
import { adminQueryConfig } from '@/config/queryConfig';
import { 
  Search, 
  UserCheck, 
  UserX, 
  Eye, 
  Users,
  TrendingUp,
  Filter,
  Download,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Activity,
  Loader2,
  Mail,
  Phone,
  Building,
  Calendar,
  Shield,
  Send,
  Settings,
  Bell,
  RefreshCw
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import * as adminApi from '@/services/admin';

const AdminUsers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    status: '',
    page: 1
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [isUserDetailOpen, setIsUserDetailOpen] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'

  const { 
    data: usersData, 
    isLoading, 
    isFetching, // Shows background updates
    error,
    dataUpdatedAt // Track when data was last updated
  } = useQuery({
    queryKey: ['admin-users', filters],
    queryFn: () => adminApi.getUsers(filters),
    ...adminQueryConfig, // Real-time updates every 3 seconds
    // Enhanced caching strategy
    staleTime: 5000, // Data is fresh for 5 seconds
    refetchOnWindowFocus: true,
    refetchOnReconnect: true
  });

  // Auto-refresh user stats with more frequent updates
  const { data: userStats, isFetching: isFetchingStats } = useQuery({
    queryKey: ['admin-user-stats'],
    queryFn: () => adminApi.getReports(),
    ...adminQueryConfig,
    select: (data) => data?.report?.userStats || {},
    staleTime: 10000 // Stats stay fresh for 10 seconds
  });

  // Check for recently registered users (last 5 minutes)
  const recentUsers = usersData?.users?.filter(user => {
    const createdAt = new Date(user.createdAt);
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return createdAt > fiveMinutesAgo;
  }).length || 0;

  const approveUserMutation = useMutation({
    mutationFn: adminApi.approveUser,
    onMutate: async (userId) => {
      // Optimistic update
      await queryClient.cancelQueries(['admin-users']);
      const previousUsers = queryClient.getQueryData(['admin-users', filters]);
      
      queryClient.setQueryData(['admin-users', filters], (old) => ({
        ...old,
        users: old?.users.map(user => 
          user._id === userId 
            ? { ...user, status: 'active' }
            : user
        ) || []
      }));

      return { previousUsers };
    },
    onError: (err, userId, context) => {
      // Rollback optimistic update
      queryClient.setQueryData(['admin-users', filters], context.previousUsers);
      toast({
        title: "Erreur",
        description: "Impossible d'approuver l'utilisateur",
        variant: "destructive"
      });
    },
    onSuccess: () => {
      toast({
        title: "Utilisateur approuvé",
        description: "L'utilisateur a été activé avec succès"
      });
      // Refresh all related queries
      queryClient.invalidateQueries(['admin-users']);
      queryClient.invalidateQueries(['admin-user-stats']);
    }
  });

  const suspendUserMutation = useMutation({
    mutationFn: ({ userId, reason }) => adminApi.suspendUser(userId, reason),
    onMutate: async ({ userId }) => {
      // Optimistic update
      await queryClient.cancelQueries(['admin-users']);
      const previousUsers = queryClient.getQueryData(['admin-users', filters]);
      
      queryClient.setQueryData(['admin-users', filters], (old) => ({
        ...old,
        users: old?.users.map(user => 
          user._id === userId 
            ? { ...user, status: 'suspended' }
            : user
        ) || []
      }));

      return { previousUsers };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['admin-users', filters], context.previousUsers);
      toast({
        title: "Erreur",
        description: "Impossible de suspendre l'utilisateur",
        variant: "destructive"
      });
    },
    onSuccess: () => {
      toast({
        title: "Utilisateur suspendu",
        description: "L'utilisateur a été suspendu"
      });
      queryClient.invalidateQueries(['admin-users']);
      queryClient.invalidateQueries(['admin-user-stats']);
    }
  });

  // Calculate real-time stats from current data
  const currentStats = usersData ? {
    total: usersData.pagination?.total || 0,
    active: usersData.users?.filter(u => u.status === 'active').length || 0,
    pending: usersData.users?.filter(u => u.status === 'pending').length || 0,
    suspended: usersData.users?.filter(u => u.status === 'suspended').length || 0,
  } : { total: 0, active: 0, pending: 0, suspended: 0 };

  const handleApprove = (userId) => {
    if (confirm('Approuver cet utilisateur ?')) {
      approveUserMutation.mutate(userId);
    }
  };

  const handleSuspend = (userId) => {
    const reason = prompt('Raison de la suspension :');
    if (reason) {
      suspendUserMutation.mutate({ userId, reason });
    }
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setIsUserDetailOpen(true);
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries(['admin-users']);
    queryClient.invalidateQueries(['admin-user-stats']);
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-green-100 text-green-800 border-green-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      suspended: 'bg-red-100 text-red-800 border-red-200',
      banned: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-3 w-3" />;
      case 'pending': return <AlertTriangle className="h-3 w-3" />;
      case 'suspended': return <XCircle className="h-3 w-3" />;
      default: return <AlertTriangle className="h-3 w-3" />;
    }
  };

  const getRoleLabel = (role) => {
    const labels = {
      client: 'Client',
      agent: 'Agent',
      admin: 'Admin',
      supplier_hotel: 'Fournisseur Hôtel',
      supplier_rental: 'Fournisseur Location',
      supplier_airline: 'Fournisseur Aérien'
    };
    return labels[role] || role;
  };

  const getUserInitials = (user) => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName[0]}${user.profile.lastName[0]}`.toUpperCase();
    }
    return user.email.substring(0, 2).toUpperCase();
  };

  const renderUserCard = (user) => (
    <Card key={user._id} className="hover:shadow-lg transition-all duration-200 cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {getUserInitials(user)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{user.email}</h3>
              <p className="text-sm text-muted-foreground">
                {user.profile?.companyName || 
                 `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() ||
                 'Nom non renseigné'}
              </p>
            </div>
          </div>
          <Badge className={`${getStatusColor(user.status)} flex items-center gap-1`}>
            {getStatusIcon(user.status)}
            {user.status}
          </Badge>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Rôle:</span>
            <Badge variant="outline">
              {getRoleLabel(user.role)}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Inscrit le:</span>
            <span>{formatDate(user.createdAt)}</span>
          </div>
          {user.lastLoginAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Dernière connexion:</span>
              <span>{formatDate(user.lastLoginAt)}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleViewUser(user)} className="flex-1">
            <Eye className="h-4 w-4 mr-1" />
            Voir
          </Button>
          {user.status === 'pending' && (
            <Button
              size="sm"
              onClick={() => handleApprove(user._id)}
              disabled={approveUserMutation.isLoading}
            >
              <UserCheck className="h-4 w-4" />
            </Button>
          )}
          {user.status === 'active' && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleSuspend(user._id)}
              disabled={suspendUserMutation.isLoading}
            >
              <UserX className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header with real-time indicator */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Utilisateurs</h1>
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground">
              Gérer tous les comptes utilisateurs et leurs permissions
            </p>
            {(isFetching && !isLoading) || isFetchingStats ? (
              <div className="flex items-center gap-1 text-blue-600 text-sm">
                <Loader2 className="h-3 w-3 animate-spin" />
                Synchronisation...
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                Dernière maj: {new Date(dataUpdatedAt).toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Real-time notifications */}
      {recentUsers > 0 && (
        <Alert className="border-blue-200 bg-blue-50">
          <Bell className="h-4 w-4" />
          <AlertDescription>
            <strong>Nouveaux utilisateurs!</strong> {recentUsers} inscription(s) dans les 5 dernières minutes.
          </AlertDescription>
        </Alert>
      )}

      {/* Real-time Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentStats.total}</div>
            <p className="text-xs text-green-600 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1" />
              +{recentUsers} récemment
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Actifs</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{currentStats.active}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((currentStats.active / currentStats.total) * 100) || 0}% du total
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{currentStats.pending}</div>
            <p className="text-xs text-muted-foreground">
              Approbation requise
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspendus</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{currentStats.suspended}</div>
            <p className="text-xs text-muted-foreground">
              Action requise
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and View Toggle */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres et recherche
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'table' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('table')}
              >
                Tableau
              </Button>
              <Button
                variant={viewMode === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('cards')}
              >
                Cartes
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par email ou nom..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
                className="pl-10"
              />
            </div>

            <Select
              value={filters.role}
              onValueChange={(value) => setFilters(prev => ({ ...prev, role: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Rôle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les rôles</SelectItem>
                <SelectItem value="client">Client</SelectItem>
                <SelectItem value="agent">Agent</SelectItem>
                <SelectItem value="supplier_hotel">Fournisseur Hôtel</SelectItem>
                <SelectItem value="supplier_rental">Fournisseur Location</SelectItem>
                <SelectItem value="supplier_airline">Fournisseur Aérien</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.status}
              onValueChange={(value) => setFilters(prev => ({ ...prev, status: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les statuts</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="active">Actif</SelectItem>
                <SelectItem value="suspended">Suspendu</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setFilters({ search: '', role: '', status: '', page: 1 })}
            >
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Utilisateurs ({usersData?.pagination?.total || 0})</span>
            <div className="flex gap-2">
              <Badge variant="outline" className="bg-green-50 text-green-700">
                {currentStats.active} actifs
              </Badge>
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                {currentStats.pending} en attente
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : usersData && usersData.users.length > 0 ? (
            <>
              {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {usersData.users.map(renderUserCard)}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Dernière activité</TableHead>
                      <TableHead>Créé le</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usersData.users.map((user) => (
                      <TableRow key={user._id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                                {getUserInitials(user)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{user.email}</div>
                              <div className="text-sm text-muted-foreground">
                                {user.profile?.companyName || 
                                 `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() ||
                                 'Nom non renseigné'}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getRoleLabel(user.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(user.status)} flex items-center gap-1 w-fit`}>
                            {getStatusIcon(user.status)}
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {user.lastLoginAt ? (
                              <span>{formatDate(user.lastLoginAt)}</span>
                            ) : (
                              <span className="text-muted-foreground">Jamais connecté</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {formatDate(user.createdAt)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="outline" size="sm" onClick={() => handleViewUser(user)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            {user.status === 'pending' && (
                              <Button
                                size="sm"
                                onClick={() => handleApprove(user._id)}
                                disabled={approveUserMutation.isLoading}
                              >
                                <UserCheck className="h-4 w-4" />
                              </Button>
                            )}
                            {user.status === 'active' && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleSuspend(user._id)}
                                disabled={suspendUserMutation.isLoading}
                              >
                                <UserX className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {/* Pagination */}
              {usersData.pagination.pages > 1 && (
                <div className="flex justify-center mt-6">
                  <div className="flex gap-2">
                    {Array.from({ length: usersData.pagination.pages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={page === usersData.pagination.page ? 'default' : 'outline'}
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
              <Users className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-xl font-semibold mb-2">Aucun utilisateur trouvé</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {filters.search || filters.role || filters.status
                  ? 'Aucun utilisateur ne correspond à vos critères de recherche.'
                  : 'Il n\'y a actuellement aucun utilisateur dans le système.'
                }
              </p>
              {(filters.search || filters.role || filters.status) && (
                <Button 
                  variant="outline" 
                  onClick={() => setFilters({ search: '', role: '', status: '', page: 1 })}
                >
                  Réinitialiser les filtres
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* User Detail Dialog */}
      <Dialog open={isUserDetailOpen} onOpenChange={setIsUserDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {selectedUser ? getUserInitials(selectedUser) : 'U'}
                </AvatarFallback>
              </Avatar>
              Détails de l'utilisateur
            </DialogTitle>
          </DialogHeader>
          
          {selectedUser && (
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="info">Informations</TabsTrigger>
                <TabsTrigger value="activity">Activité</TabsTrigger>
                <TabsTrigger value="actions">Actions</TabsTrigger>
              </TabsList>
              
              <TabsContent value="info" className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Email</label>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{selectedUser.email}</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Statut</label>
                      <div className="mt-1">
                        <Badge className={`${getStatusColor(selectedUser.status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(selectedUser.status)}
                          {selectedUser.status}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Rôle</label>
                      <div className="mt-1">
                        <Badge variant="outline">
                          {getRoleLabel(selectedUser.role)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {selectedUser.profile?.firstName && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Nom complet</label>
                        <div className="mt-1">
                          {selectedUser.profile.firstName} {selectedUser.profile.lastName}
                        </div>
                      </div>
                    )}
                    
                    {selectedUser.profile?.companyName && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Entreprise</label>
                        <div className="flex items-center gap-2 mt-1">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedUser.profile.companyName}</span>
                        </div>
                      </div>
                    )}
                    
                    {selectedUser.profile?.phone && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Téléphone</label>
                        <div className="flex items-center gap-2 mt-1">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedUser.profile.phone}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6 pt-4 border-t">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Date d'inscription</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{formatDate(selectedUser.createdAt)}</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Dernière connexion</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Activity className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {selectedUser.lastLoginAt ? 
                          formatDate(selectedUser.lastLoginAt) : 
                          'Jamais connecté'
                        }
                      </span>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="activity" className="space-y-4">
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Historique d'activité</h3>
                  <p className="text-muted-foreground">
                    L'historique d'activité détaillé sera disponible prochainement
                  </p>
                </div>
                
                {/* Mock activity data */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Connexion réussie</div>
                      <div className="text-xs text-muted-foreground">Il y a 2 heures</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Profil mis à jour</div>
                      <div className="text-xs text-muted-foreground">Il y a 1 jour</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Compte créé</div>
                      <div className="text-xs text-muted-foreground">{formatDate(selectedUser.createdAt)}</div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="actions" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {selectedUser.status === 'pending' && (
                    <Button 
                      onClick={() => handleApprove(selectedUser._id)}
                      disabled={approveUserMutation.isLoading}
                      className="w-full"
                    >
                      <UserCheck className="h-4 w-4 mr-2" />
                      Approuver
                    </Button>
                  )}
                  
                  {selectedUser.status === 'active' && (
                    <Button 
                      variant="destructive"
                      onClick={() => handleSuspend(selectedUser._id)}
                      disabled={suspendUserMutation.isLoading}
                      className="w-full"
                    >
                      <UserX className="h-4 w-4 mr-2" />
                      Suspendre
                    </Button>
                  )}
                  
                  <Button variant="outline" className="w-full">
                    <Send className="h-4 w-4 mr-2" />
                    Envoyer email
                  </Button>
                  
                  <Button variant="outline" className="w-full">
                    <Settings className="h-4 w-4 mr-2" />
                    Modifier rôle
                  </Button>
                  
                  <Button variant="outline" className="w-full col-span-2">
                    <Shield className="h-4 w-4 mr-2" />
                    Réinitialiser mot de passe
                  </Button>
                </div>
                
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium text-yellow-800">Actions sensibles</div>
                    <div className="text-sm text-yellow-700 mt-1">
                      Certaines actions nécessitent une confirmation supplémentaire et peuvent affecter l'accès de l'utilisateur à la plateforme.
                    </div>
                  </AlertDescription>
                </Alert>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Quick Actions Banner */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Shield className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-800">Gestion des utilisateurs</h3>
                <p className="text-sm text-blue-700">
                  {currentStats.pending} utilisateur(s) en attente d'approbation
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="bg-white">
                Approuver tous
              </Button>
              <Button variant="outline" size="sm" className="bg-white">
                Voir les alertes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error State */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium text-red-800">Erreur de chargement</div>
            <div className="text-sm text-red-700 mt-1">
              Impossible de charger les données utilisateurs. Veuillez réessayer.
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default AdminUsers;