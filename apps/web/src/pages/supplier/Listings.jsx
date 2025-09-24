// apps/web/src/pages/supplier/Listings.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { 
  Search, 
  Filter, 
  Plus,
  Edit,
  Eye,
  Trash2,
  MapPin,
  Star,
  Building,
  Car,
  Plane,
  Users,
  Bed,
  Settings,
  ToggleLeft,
  ToggleRight,
  Calendar,
  DollarSign,
  Image,
  Save,
  X
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { supplierQueryConfig } from '@/config/queryConfig';
import * as supplierApi from '@/services/supplier';

const SupplierListings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    page: 1
  });
  
  const [selectedListing, setSelectedListing] = useState(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: {
      street: '',
      city: '',
      country: '',
      postalCode: ''
    },
    features: [],
    images: []
  });

  const { data: listingsData, isLoading } = useQuery({
    queryKey: ['supplier-listings', filters],
    queryFn: () => supplierApi.getListings(filters),
    ...supplierQueryConfig
  });

  const createListingMutation = useMutation({
    mutationFn: supplierApi.createListing,
    onSuccess: () => {
      toast({
        title: "Listing créé",
        description: "Votre nouveau listing a été créé avec succès"
      });
      queryClient.invalidateQueries(['supplier-listings']);
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer le listing",
        variant: "destructive"
      });
    }
  });

  const updateListingMutation = useMutation({
    mutationFn: ({ id, data }) => supplierApi.updateListing(id, data),
    onSuccess: () => {
      toast({
        title: "Listing mis à jour",
        description: "Les modifications ont été sauvegardées"
      });
      queryClient.invalidateQueries(['supplier-listings']);
      setIsEditDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le listing",
        variant: "destructive"
      });
    }
  });

  const deleteListingMutation = useMutation({
    mutationFn: supplierApi.deleteListing,
    onSuccess: () => {
      toast({
        title: "Listing supprimé",
        description: "Le listing a été supprimé avec succès"
      });
      queryClient.invalidateQueries(['supplier-listings']);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le listing",
        variant: "destructive"
      });
    }
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => supplierApi.updateListing(id, { status }),
    onSuccess: () => {
      toast({
        title: "Statut mis à jour",
        description: "Le statut du listing a été modifié"
      });
      queryClient.invalidateQueries(['supplier-listings']);
    }
  });

  const getSupplierTypeInfo = () => {
    const typeInfo = {
      supplier_hotel: {
        icon: Building,
        label: 'Hôtel',
        itemName: 'chambres',
        features: ['WiFi', 'Climatisation', 'Room Service', 'Spa', 'Piscine', 'Restaurant']
      },
      supplier_rental: {
        icon: Car,
        label: 'Location',
        itemName: 'véhicules',
        features: ['GPS', 'Climatisation', 'Bluetooth', 'Caméra de recul', 'Sièges cuir']
      },
      supplier_airline: {
        icon: Plane,
        label: 'Compagnie aérienne',
        itemName: 'vols',
        features: ['WiFi gratuit', 'Repas inclus', 'Divertissement', 'Prises électriques']
      }
    };
    return typeInfo[user.role] || typeInfo.supplier_hotel;
  };

  const typeInfo = getSupplierTypeInfo();
  const Icon = typeInfo.icon;

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      address: {
        street: '',
        city: '',
        country: '',
        postalCode: ''
      },
      features: [],
      images: []
    });
    setSelectedListing(null);
  };

  const handleCreateListing = () => {
    setIsCreateDialogOpen(true);
    resetForm();
  };

  const handleEditListing = (listing) => {
    setSelectedListing(listing);
    setFormData({
      name: listing.name,
      description: listing.description,
      address: listing.address || {
        street: '',
        city: '',
        country: '',
        postalCode: ''
      },
      features: listing.features || [],
      images: listing.images || []
    });
    setIsEditDialogOpen(true);
  };

  const handleSubmit = () => {
    const data = {
      ...formData,
      type: user.role.replace('supplier_', '')
    };

    if (selectedListing) {
      updateListingMutation.mutate({ id: selectedListing._id, data });
    } else {
      createListingMutation.mutate(data);
    }
  };

  const handleDeleteListing = (listingId) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce listing ?')) {
      deleteListingMutation.mutate(listingId);
    }
  };

  const handleToggleStatus = (listing) => {
    const newStatus = listing.status === 'active' ? 'inactive' : 'active';
    toggleStatusMutation.mutate({ id: listing._id, status: newStatus });
  };

  const stats = listingsData ? {
    total: listingsData.pagination?.total || 0,
    active: listingsData.listings?.filter(l => l.status === 'active').length || 0,
    inactive: listingsData.listings?.filter(l => l.status === 'inactive').length || 0,
  } : { total: 0, active: 0, inactive: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Icon className="h-8 w-8 text-primary" />
            Mes {typeInfo.label}s
          </h1>
          <p className="text-muted-foreground">
            Gérez vos {typeInfo.itemName} et leur disponibilité
          </p>
        </div>
        <Button onClick={handleCreateListing}>
          <Plus className="h-4 w-4 mr-2" />
          Nouveau {typeInfo.label}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">{typeInfo.itemName}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Actifs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <p className="text-xs text-muted-foreground">en ligne</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Inactifs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
            <p className="text-xs text-muted-foreground">hors ligne</p>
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <SelectItem value="active">Actif</SelectItem>
                <SelectItem value="inactive">Inactif</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setFilters({ search: '', status: '', page: 1 })}
            >
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : listingsData && listingsData.listings.length > 0 ? (
          listingsData.listings.map((listing) => (
            <Card key={listing._id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-500 relative">
                  <div className="absolute top-3 right-3 flex gap-2">
                    <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                      {listing.status}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{listing.name}</h3>
                      {listing.address && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                          <MapPin className="h-3 w-3" />
                          <span>{listing.address.city}, {listing.address.country}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleStatus(listing)}
                        className="p-1 hover:bg-muted rounded"
                      >
                        {listing.status === 'active' ? (
                          <ToggleRight className="h-5 w-5 text-green-600" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {listing.description}
                  </p>

                  {listing.features && listing.features.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {listing.features.slice(0, 3).map((feature) => (
                        <Badge key={feature} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                      {listing.features.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{listing.features.length - 3} autres
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      Créé le {new Date(listing.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditListing(listing)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteListing(listing._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Icon className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h3 className="text-xl font-semibold mb-2">Aucun {typeInfo.label.toLowerCase()} trouvé</h3>
            <p className="text-muted-foreground mb-6">
              Commencez par créer votre premier {typeInfo.label.toLowerCase()}
            </p>
            <Button onClick={handleCreateListing}>
              <Plus className="h-4 w-4 mr-2" />
              Créer un {typeInfo.label.toLowerCase()}
            </Button>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen || isEditDialogOpen} onOpenChange={() => {
        setIsCreateDialogOpen(false);
        setIsEditDialogOpen(false);
        resetForm();
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedListing ? 'Modifier' : 'Créer un nouveau'} {typeInfo.label.toLowerCase()}
            </DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Informations de base</TabsTrigger>
              <TabsTrigger value="location">Adresse</TabsTrigger>
              <TabsTrigger value="features">Caractéristiques</TabsTrigger>
            </TabsList>
            
            <TabsContent value="basic" className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nom *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={`Nom de votre ${typeInfo.label.toLowerCase()}`}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder={`Décrivez votre ${typeInfo.label.toLowerCase()}...`}
                  rows={4}
                />
              </div>
            </TabsContent>
            
            <TabsContent value="location" className="space-y-4 mt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="street">Rue</Label>
                  <Input
                    id="street"
                    value={formData.address.street}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, street: e.target.value }
                    }))}
                    placeholder="123 Rue de la Paix"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Ville *</Label>
                  <Input
                    id="city"
                    value={formData.address.city}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, city: e.target.value }
                    }))}
                    placeholder="Paris"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Pays *</Label>
                  <Input
                    id="country"
                    value={formData.address.country}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, country: e.target.value }
                    }))}
                    placeholder="France"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Code postal</Label>
                  <Input
                    id="postalCode"
                    value={formData.address.postalCode}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, postalCode: e.target.value }
                    }))}
                    placeholder="75001"
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="features" className="space-y-4 mt-6">
              <div>
                <Label className="text-base font-medium mb-3 block">
                  Sélectionnez les caractéristiques disponibles
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  {typeInfo.features.map((feature) => (
                    <label key={feature} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.features.includes(feature)}
                        onChange={(e) => {
                          const updated = e.target.checked
                            ? [...formData.features, feature]
                            : formData.features.filter(f => f !== feature);
                          setFormData(prev => ({ ...prev, features: updated }));
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{feature}</span>
                    </label>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => {
              setIsCreateDialogOpen(false);
              setIsEditDialogOpen(false);
              resetForm();
            }}>
              Annuler
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={createListingMutation.isLoading || updateListingMutation.isLoading}
            >
              <Save className="h-4 w-4 mr-2" />
              {selectedListing ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SupplierListings;