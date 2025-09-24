// apps/web/src/pages/FavoritesPage.jsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/useToast';
import { Heart, Trash2, ExternalLink } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import * as favoritesApi from '@/services/favorites';

const FavoritesPage = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: favoritesData, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoritesApi.getFavorites()
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: favoritesApi.removeFavorite,
    onSuccess: () => {
      toast({
        title: "Favori supprimé",
        description: "L'élément a été retiré de vos favoris"
      });
      queryClient.invalidateQueries(['favorites']);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le favori",
        variant: "destructive"
      });
    }
  });

  const getProductTypeLabel = (type) => {
    const labels = {
      hotel: 'Hôtel',
      car: 'Voiture',
      flight: 'Vol',
      package: 'Package'
    };
    return labels[type] || type;
  };

  const getProductTypeIcon = (type) => {
    const icons = {
      hotel: '🏨',
      car: '🚗',
      flight: '✈️',
      package: '📦'
    };
    return icons[type] || '❤️';
  };

  const handleRemoveFavorite = (favoriteId) => {
    if (confirm('Supprimer ce favori ?')) {
      removeFavoriteMutation.mutate(favoriteId);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mes favoris</h1>
        <p className="text-muted-foreground">
          Retrouvez tous vos produits favoris
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      ) : favoritesData && favoritesData.favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoritesData.favorites.map((favorite) => (
            <Card key={favorite._id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">
                      {getProductTypeIcon(favorite.productType)}
                    </div>
                    <div>
                      <Badge variant="outline">
                        {getProductTypeLabel(favorite.productType)}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveFavorite(favorite._id)}
                    disabled={removeFavoriteMutation.isLoading}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold">Produit favori</h3>
                  <p className="text-sm text-muted-foreground">
                    ID: {favorite.productId}
                  </p>
                  
                  {favorite.notes && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm">{favorite.notes}</p>
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground">
                    Ajouté le {new Date(favorite.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button size="sm" className="flex-1">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Voir détails
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucun favori</h3>
            <p className="text-muted-foreground mb-4">
              Vous n'avez pas encore ajouté de favoris.
            </p>
            <Button>
              Découvrir nos offres
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FavoritesPage;