// apps/web/src/pages/supplier/Inventory.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/useToast';
import { 
  Calendar,
  DollarSign,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Building,
  Car,
  Plane,
  Users,
  Bed,
  Settings,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Package,
  TrendingUp,
  BarChart3,
  Clock,
  Eye,
  Save
} from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';
import { supplierQueryConfig } from '@/config/queryConfig';
import * as supplierApi from '@/services/supplier';

const SupplierInventory = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    listingId: '',
    dateRange: 'week',
    status: '',
    page: 1
  });
  
  const [selectedItem, setSelectedItem] = useState(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [bulkUpdateData, setBulkUpdateData] = useState({
    dateFrom: '',
    dateTo: '',
    price: '',
    available: true
  });

  const { data: inventoryData, isLoading } = useQuery({
    queryKey: ['supplier-inventory', filters],
    queryFn: () => supplierApi.getInventory(getInventoryType(), filters),
    ...supplierQueryConfig
  });

  const { data: listingsData } = useQuery({
    queryKey: ['supplier-listings-for-inventory'],
    queryFn: () => supplierApi.getListings({ limit: 100 }),
    ...supplierQueryConfig
  });

  const updateInventoryMutation = useMutation({
    mutationFn: ({ type, updates }) => supplierApi.updateInventory(type, updates),
    onSuccess: () => {
      toast({
        title: "Inventaire mis à jour",
        description: "Les modifications ont été sauvegardées"
      });
      queryClient.invalidateQueries(['supplier-inventory']);
      setIsUpdateDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour l'inventaire",
        variant: "destructive"
      });
    }
  });

  const getInventoryType = () => {
    return user.role.replace('supplier_', '');
  };

  const getSupplierTypeInfo = () => {
    const typeInfo = {
      hotel: {
        icon: Building,
        label: 'Hôtel',
        itemName: 'Chambres',
        unit: 'chambre',
        priceLabel: 'Prix par nuit'
      },
      rental: {
        icon: Car,
        label: 'Location',
        itemName: 'Véhicules',
        unit: 'véhicule',
        priceLabel: 'Prix par jour'
      },
      airline: {
        icon: Plane,
        label: 'Compagnie aérienne',
        itemName: 'Vols',
        unit: 'vol',
        priceLabel: 'Prix par siège'
      }
    };
    return typeInfo[getInventoryType()] || typeInfo.hotel;
  };

  const typeInfo = getSupplierTypeInfo();
  const Icon = typeInfo.icon;

  const getAvailabilityColor = (available, stock) => {
    if (!available || stock === 0) return 'text-red-600 bg-red-50';
    if (stock < 5) return 'text-orange-600 bg-orange-50';
    return 'text-green-600 bg-green-50';
  };

  const getAvailabilityStatus = (available, stock) => {
    if (!available) return 'Indisponible';
    if (stock === 0) return 'Épuisé';
    if (stock < 5) return 'Stock faible';
    return 'Disponible';
  };

  const handleBulkUpdate = () => {
    const updates = {
      dateRange: {
        from: bulkUpdateData.dateFrom,
        to: bulkUpdateData.dateTo
      },
      updates: {
        price: bulkUpdateData.price ? parseFloat(bulkUpdateData.price) : undefined,
        available: bulkUpdateData.available
      }
    };

    updateInventoryMutation.mutate({
      type: getInventoryType(),
      updates
    });
  };

  const handleQuickStatusToggle = (item, newStatus) => {
    const updates = {
      itemId: item.id,
      updates: { available: newStatus }
    };

    updateInventoryMutation.mutate({
      type: getInventoryType(),
      updates
    });
  };

  const stats = inventoryData ? {
    totalItems: inventoryData.items?.length || 0,
    available: inventoryData.items?.filter(i => i.available && i.stock > 0).length || 0,
    unavailable: inventoryData.items?.filter(i => !i.available || i.stock === 0).length || 0,
    totalRevenue: inventoryData.totalRevenue || 0
  } : { totalItems: 0, available: 0, unavailable: 0, totalRevenue: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Package className="h-8 w-8 text-primary" />
            Gestion d'inventaire - {typeInfo.itemName}
          </h1>
          <p className="text-muted-foreground">
            Gérez la disponibilité et les prix de vos {typeInfo.itemName.toLowerCase()}
          </p>
        </div>
        <Button onClick={() => setIsUpdateDialogOpen(true)}>
          <Edit className="h-4 w-4 mr-2" />
          Mise à jour groupée
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total {typeInfo.itemName}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.available}</div>
            <p className="text-xs text-muted-foreground">en stock</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Indisponibles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unavailable}</div>
            <p className="text-xs text-muted-foreground">hors stock</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Revenus estimés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">cette période</p>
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
            <Select
              value={filters.listingId}
              onValueChange={(value) => setFilters(prev => ({ ...prev, listingId: value, page: 1 }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tous les établissements" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les établissements</SelectItem>
                {listingsData?.listings?.map((listing) => (
                  <SelectItem key={listing._id} value={listing._id}>
                    {listing.name}
                  </SelectItem>
                ))}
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
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="week">Cette semaine</SelectItem>
                <SelectItem value="month">Ce mois</SelectItem>
                <SelectItem value="quarter">Ce trimestre</SelectItem>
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
                <SelectItem value="available">Disponible</SelectItem>
                <SelectItem value="unavailable">Indisponible</SelectItem>
                <SelectItem value="low_stock">Stock faible</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setFilters({ listingId: '', dateRange: 'week', status: '', page: 1 })}
            >
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventaire détaillé</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : inventoryData && inventoryData.items && inventoryData.items.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{typeInfo.unit}</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Prix</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryData.items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div className="font-medium">
                        {item.name || `${typeInfo.unit} ${item.id}`}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {item.description || `ID: ${item.id}`}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {format(new Date(item.date), 'dd/MM/yyyy')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {formatCurrency(item.price)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {typeInfo.priceLabel}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.stock}</span>
                        {item.maxCapacity && (
                          <span className="text-muted-foreground">/ {item.maxCapacity}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getAvailabilityColor(item.available, item.stock)} border`}>
                        {getAvailabilityStatus(item.available, item.stock)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickStatusToggle(item, !item.available)}
                        >
                          {item.available ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedItem(item);
                            setIsUpdateDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-xl font-semibold mb-2">Aucun élément d'inventaire</h3>
              <p className="text-muted-foreground">
                Vos éléments d'inventaire apparaîtront ici une fois configurés
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bulk Update Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Mise à jour {selectedItem ? 'individuelle' : 'groupée'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {!selectedItem && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateFrom">Date de début</Label>
                    <Input
                      id="dateFrom"
                      type="date"
                      value={bulkUpdateData.dateFrom}
                      onChange={(e) => setBulkUpdateData(prev => ({ ...prev, dateFrom: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateTo">Date de fin</Label>
                    <Input
                      id="dateTo"
                      type="date"
                      value={bulkUpdateData.dateTo}
                      onChange={(e) => setBulkUpdateData(prev => ({ ...prev, dateTo: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="price">{typeInfo.priceLabel} (TND)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={bulkUpdateData.price}
                onChange={(e) => setBulkUpdateData(prev => ({ ...prev, price: e.target.value }))}
                placeholder="Nouveau prix"
              />
            </div>

            <div className="space-y-3">
              <Label>Disponibilité</Label>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="availability"
                    checked={bulkUpdateData.available === true}
                    onChange={() => setBulkUpdateData(prev => ({ ...prev, available: true }))}
                  />
                  <span className="text-sm">Disponible</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="availability"
                    checked={bulkUpdateData.available === false}
                    onChange={() => setBulkUpdateData(prev => ({ ...prev, available: false }))}
                  />
                  <span className="text-sm">Indisponible</span>
                </label>
              </div>
            </div>

            {selectedItem && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2">Élément sélectionné:</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedItem.name || `${typeInfo.unit} ${selectedItem.id}`}
                </p>
                <p className="text-sm text-muted-foreground">
                  Prix actuel: {formatCurrency(selectedItem.price)}
                </p>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => {
              setIsUpdateDialogOpen(false);
              setSelectedItem(null);
              setBulkUpdateData({ dateFrom: '', dateTo: '', price: '', available: true });
            }}>
              Annuler
            </Button>
            <Button onClick={handleBulkUpdate} disabled={updateInventoryMutation.isLoading}>
              <Save className="h-4 w-4 mr-2" />
              {updateInventoryMutation.isLoading ? 'Mise à jour...' : 'Appliquer'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SupplierInventory;