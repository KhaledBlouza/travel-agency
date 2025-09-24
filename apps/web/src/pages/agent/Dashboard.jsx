// apps/web/src/pages/agent/Dashboard.jsx
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Users, 
  MessageSquare, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Phone,
  Mail,
  ArrowRight,
  Bell
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { agentQueryConfig } from '@/config/queryConfig';
import * as agentApi from '@/services/agent';

const AgentDashboard = () => {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['agent-dashboard'],
    queryFn: () => agentApi.getDashboardData(),
    ...agentQueryConfig
  });

  const { data: recentReservations } = useQuery({
    queryKey: ['agent-recent-reservations'],
    queryFn: () => agentApi.getReservations({ limit: 5 }),
    ...agentQueryConfig
  });

  const { data: pendingComplaints } = useQuery({
    queryKey: ['agent-pending-complaints'],
    queryFn: () => agentApi.getComplaints({ status: 'open', limit: 5 }),
    ...agentQueryConfig
  });

  const stats = dashboardData?.stats || {
    totalReservations: 0,
    pendingReservations: 0,
    resolvedComplaints: 0,
    activeClients: 0,
    totalRevenue: 0,
    avgResponseTime: 0
  };

  const getStatusColor = (status) => {
    const colors = {
      confirmed: 'bg-green-100 text-green-800',
      pending_payment: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
      open: 'bg-red-100 text-red-800',
      in_progress: 'bg-blue-100 text-blue-800',
      resolved: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Agent</h1>
          <p className="text-muted-foreground">
            Gérez les réservations clients et les réclamations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Réservations du jour</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReservations}</div>
            <p className="text-xs text-green-600 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1" />
              +12% vs hier
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pendingReservations}</div>
            <p className="text-xs text-muted-foreground">
              Nécessitent votre attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Réclamations résolues</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.resolvedComplaints}</div>
            <p className="text-xs text-muted-foreground">
              Cette semaine
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Temps de réponse moy.</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgResponseTime}h</div>
            <p className="text-xs text-green-600">
              -15min vs semaine dernière
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Reservations */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Réservations récentes</CardTitle>
              <Button variant="outline" size="sm">
                <ArrowRight className="h-4 w-4 mr-2" />
                Voir tout
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentReservations?.reservations?.length > 0 ? (
              <div className="space-y-4">
                {recentReservations.reservations.map((reservation) => (
                  <div key={reservation._id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">#{reservation.reservationNumber}</span>
                        <Badge className={getStatusColor(reservation.status)}>
                          {reservation.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {reservation.clientEmail}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(reservation.createdAt)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {formatCurrency(reservation.pricing?.total || 0)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {reservation.productType}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune réservation récente</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Complaints */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Réclamations urgentes
              </CardTitle>
              <Button variant="outline" size="sm">
                <ArrowRight className="h-4 w-4 mr-2" />
                Voir tout
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {pendingComplaints?.complaints?.length > 0 ? (
              <div className="space-y-4">
                {pendingComplaints.complaints.map((complaint) => (
                  <div key={complaint._id} className="p-3 border border-orange-200 rounded-lg bg-orange-50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="space-y-1">
                        <h4 className="font-medium text-sm">{complaint.subject}</h4>
                        <p className="text-xs text-muted-foreground">{complaint.clientEmail}</p>
                      </div>
                      <Badge variant="destructive" className="text-xs">
                        {complaint.priority || 'Normale'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2 mb-3">
                      {complaint.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        il y a {Math.floor((new Date() - new Date(complaint.createdAt)) / (1000 * 60 * 60))}h
                      </span>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-8">
                          <Phone className="h-3 w-3 mr-1" />
                          Appeler
                        </Button>
                        <Button size="sm" className="h-8">
                          <Mail className="h-3 w-3 mr-1" />
                          Répondre
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune réclamation urgente</p>
              </div>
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col space-y-2">
              <Calendar className="h-6 w-6" />
              <span className="text-sm">Nouvelle réservation</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2">
              <MessageSquare className="h-6 w-6" />
              <span className="text-sm">Traiter réclamation</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2">
              <Users className="h-6 w-6" />
              <span className="text-sm">Contacter client</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2">
              <TrendingUp className="h-6 w-6" />
              <span className="text-sm">Rapport journalier</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Résumé de performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.activeClients}
              </div>
              <p className="text-sm text-muted-foreground">Clients actifs ce mois</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {formatCurrency(stats.totalRevenue)}
              </div>
              <p className="text-sm text-muted-foreground">Revenus générés</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                98%
              </div>
              <p className="text-sm text-muted-foreground">Taux de satisfaction client</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AgentDashboard;