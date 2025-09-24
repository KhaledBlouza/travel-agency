// apps/web/src/pages/ComplaintsPage.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/useToast';
import { MessageSquare, Plus, Eye, Clock } from 'lucide-react';
import { createComplaintSchema } from '@travel-agency/config';
import * as complaintsApi from '@/services/complaints';

const ComplaintsPage = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);

  const { data: complaintsData, isLoading } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => complaintsApi.getComplaints()
  });

  const createComplaintMutation = useMutation({
    mutationFn: complaintsApi.createComplaint,
    onSuccess: () => {
      toast({
        title: "Réclamation créée",
        description: "Votre réclamation a été enregistrée et sera traitée rapidement"
      });
      queryClient.invalidateQueries(['complaints']);
      setShowCreateForm(false);
      reset();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer la réclamation",
        variant: "destructive"
      });
    }
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(createComplaintSchema)
  });

  const onSubmit = (data) => {
    createComplaintMutation.mutate(data);
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-red-100 text-red-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      waiting_client: 'bg-blue-100 text-blue-800',
      resolved: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mes réclamations</h1>
          <p className="text-muted-foreground">
            Gérez vos réclamations et suivez leur traitement
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle réclamation
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nouvelle réclamation</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Catégorie</Label>
                  <Select onValueChange={(value) => setValue('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="service_quality">Qualité de service</SelectItem>
                      <SelectItem value="billing">Facturation</SelectItem>
                      <SelectItem value="cancellation">Annulation</SelectItem>
                      <SelectItem value="booking_issue">Problème de réservation</SelectItem>
                      <SelectItem value="product_issue">Problème produit</SelectItem>
                      <SelectItem value="other">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="subject">Sujet</Label>
                  <Input
                    id="subject"
                    {...register('subject')}
                    placeholder="Sujet de votre réclamation"
                  />
                  {errors.subject && (
                    <p className="text-red-500 text-sm mt-1">{errors.subject.message}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  {...register('description')}
                  className="w-full min-h-[120px] p-3 border rounded-md resize-y"
                  placeholder="Décrivez votre réclamation en détail..."
                />
                {errors.description && (
                  <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
                )}
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={createComplaintMutation.isPending}
                >
                  {createComplaintMutation.isPending ? 'Création...' : 'Créer la réclamation'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Complaints List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <p>Chargement des réclamations...</p>
          </div>
        ) : complaintsData?.complaints?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Aucune réclamation trouvée</p>
            </CardContent>
          </Card>
        ) : (
          complaintsData?.complaints?.map((complaint) => (
            <Card key={complaint._id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{complaint.subject}</h3>
                      <Badge className={getStatusColor(complaint.status)}>
                        {getStatusLabel(complaint.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {getCategoryLabel(complaint.category)}
                    </p>
                    <p className="text-sm">{complaint.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(complaint.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    Voir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ComplaintsPage;