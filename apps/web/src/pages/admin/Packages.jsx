// apps/web/src/pages/admin/Packages.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  Package, 
  Calendar,
  MapPin,
  DollarSign,
  Percent,
  Users,
  CheckCircle,
  XCircle,
  TrendingUp,
  Filter,
  Download,
  Star,
  Clock,
  Building,
  Car,
  Plane
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { formatCurrency, formatDate } from '@/lib/utils';
import * as adminApi from '@/services/admin';

const AdminPackages = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    page: 1
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'cards'
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    destination: '',
    validFrom: '',
    validUntil: '',
    basePrice: '',
    discount: '',
    finalPrice: '',
    maxCapacity: '',
    products: []
  });

  const { data: packagesData, isLoading } = useQuery({
    queryKey: ['admin-packages', filters],
    queryFn: () => adminApi.getPackages(filters)
  });

  const createPackageMutation = useMutation({
    mutationFn: adminApi.createPackage,
    onSuccess: () => {
      toast({
        title: "Package créé",
        description: "Le package a été créé avec succès"
      });
      queryClient.invalidateQueries(['admin-packages']);
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer le package",
        variant: "destructive"
      });
    }
  });

  const updatePackageMutation = useMutation({
    mutationFn: ({ id, data }) => adminApi.updatePackage(id, data),
    onSuccess: () => {
      toast({
        title: "Package mis à jour",
        description: "Le package a été modifié avec succès"
      });
      queryClient.invalidateQueries(['admin-packages']);
      setSelectedPackage(null);
      resetForm();
    }
  });

  const deletePackageMutation = useMutation({
    mutationFn: adminApi.deletePackage,
    onSuccess: () => {
      toast({
        title: "Package supprimé",
        description: "Le package a été supprimé avec succès"
      });
      queryClient.invalidateQueries(['admin-packages']);
    }
  });

  // Mock analytics data
  const packageStats = {
    totalPackages: packagesData?.pagination?.total || 8,
    activePackages: 6,
    totalRevenue: 45650,
    totalBookings: 156,
    avgSavings: 12450
  };

  const performanceData = [
    { name: 'Weekend Paris', bookings: 45, revenue: 15200 },
    { name: 'Découverte Tunisie', bookings: 32, revenue: 12800 },
    { name: 'City Break Istanbul', bookings: 28, revenue: 9600 },
    { name: 'Escapade Rome', bookings: 25, revenue: 8900 },
    { name: 'Aventure Marrakech', bookings: 22, revenue: 7800 }
  ];

  const categoryData = [
    { name: 'City Break', value: 40, color: '#8884d8' },
    { name: 'Aventure', value: 30, color: '#82ca9d' },
    { name: 'Détente', value: 20, color: '#ffc658' },
    { name: 'Culture', value: 10, color: '#ff7c7c' }
  ];

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      destination: '',
      validFrom: '',
      validUntil: '',
      basePrice: '',
      discount: '',
      finalPrice: '',
      maxCapacity: '',
      products: []
    });
  };

  const handleSubmit = () => {
    const packageData = {
      ...formData,
      pricing: {
        basePrice: parseFloat(formData.basePrice),
        discount: parseInt(formData.discount),
        finalPrice: parseFloat(formData.finalPrice)
      }
    };

    if (selectedPackage) {
      updatePackageMutation.mutate({ id: selectedPackage._id, data: packageData });
    } else {
      createPackageMutation.mutate(packageData);
    }
  };

  const handleEdit = (pkg) => {
    setSelectedPackage(pkg);
    setFormData({
      name: pkg.name,
      description: pkg.description,
      destination: pkg.destination || '',
      validFrom: pkg.validFrom?.split('T')[0] || '',
      validUntil: pkg.validUntil?.split('T')[0] || '',
      basePrice: pkg.pricing.basePrice.toString(),
      discount: pkg.pricing.discount.toString(),
      finalPrice: pkg.pricing.finalPrice.toString(),
      maxCapacity: pkg.maxCapacity?.toString() || '',
      products: pkg.products || []
    });
    setIsCreateDialogOpen(true);
  };

  const handleDelete = (packageId) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce package ?')) {
      deletePackageMutation.mutate(packageId);
    }
  };

  const calculateFinalPrice = () => {
    const basePrice = parseFloat(formData.basePrice) || 0;
    const discount = parseInt(formData.discount) || 0;
    const finalPrice = basePrice - (basePrice * discount / 100);
    setFormData(prev => ({ ...prev, finalPrice: finalPrice.toString() }));
  };

  const getStatusColor = (status) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800';
  };

  const getAvailabilityColor = (package_) => {
    if (!package_.maxCapacity) return 'text-muted-foreground';
    const remaining = package_.maxCapacity - (package_.soldCount || 0);
    const percentage = (remaining / package_.maxCapacity) * 100;
    
    if (percentage > 50) return 'text-green-600';
    if (percentage > 20) return 'text-orange-600';
    return 'text-red-600';
  };

  const getProductIcon = (type) => {
    switch (type) {
      case 'hotel': return <Building className="h-4 w-4" />;
      case 'car': return <Car className="h-4 w-4" />;
      case 'flight': return <Plane className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const renderPackageCard = (pkg) => {
    const savings = pkg.pricing.basePrice - pkg.pricing.finalPrice;
    const savingsPercentage = Math.round((savings / pkg.pricing.basePrice) * 100);
    const remaining = pkg.maxCapacity ? pkg.maxCapacity - (pkg.soldCount || 0) : null;

    return (
      <Card key={pkg._id} className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">{pkg.name}</CardTitle>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {pkg.destination || 'Non spécifiée'}
              </div>
            </div>
            <Badge className={getStatusColor(pkg.status)}>
              {pkg.status === 'active' ? (
                <CheckCircle className="h-3 w-3 mr-1" />
              ) : (
                <XCircle className="h-3 w-3 mr-1" />
              )}
              {pkg.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {pkg.description}
          </p>

          {/* Products included */}
          <div className="flex flex-wrap gap-1">
            {(pkg.products || []).slice(0, 3).map((product, idx) => (
              <Badge key={idx} variant="outline" className="text-xs">
                {getProductIcon(product.type)}
                <span className="ml-1 capitalize">{product.type}</span>
              </Badge>
            ))}
            {pkg.products && pkg.products.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{pkg.products.length - 3} autres
              </Badge>
            )}
          </div>

          {/* Pricing */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Prix final:</span>
              <div className="text-right">
                <div className="font-bold text-primary">
                  {formatCurrency(pkg.pricing.finalPrice)}
                </div>
                {savingsPercentage > 0 && (
                  <div className="text-xs text-green-600">
                    -{savingsPercentage}% ({formatCurrency(savings)})
                  </div>
                )}
              </div>
            </div>
            
            {remaining !== null && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Disponibilité:</span>
                <span className={getAvailabilityColor(pkg)}>
                  {remaining}/{pkg.maxCapacity} places
                </span>
              </div>
            )}
          </div>

          {/* Validity */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            Valide jusqu'au {formatDate(pkg.validUntil)}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t">
            <Button variant="outline" size="sm" className="flex-1">
              <Eye className="h-4 w-4 mr-1" />
              Voir
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleEdit(pkg)}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => handleDelete(pkg._id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Packages</h1>
          <p className="text-muted-foreground">
            Créer et gérer les offres combinées pour maximiser les ventes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setSelectedPackage(null); }}>
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Package
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {selectedPackage ? 'Modifier le package' : 'Créer un nouveau package'}
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">Informations de base</TabsTrigger>
                    <TabsTrigger value="pricing">Tarification</TabsTrigger>
                    <TabsTrigger value="products">Produits inclus</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="basic" className="space-y-4 mt-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nom du package *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Weekend Paris"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="destination">Destination *</Label>
                        <Input
                          id="destination"
                          value={formData.destination}
                          onChange={(e) => setFormData(prev => ({ ...prev, destination: e.target.value }))}
                          placeholder="Paris, France"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Découvrez la ville lumière avec ce package tout inclus..."
                        rows={4}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="validFrom">Valide du *</Label>
                        <Input
                          id="validFrom"
                          type="date"
                          value={formData.validFrom}
                          onChange={(e) => setFormData(prev => ({ ...prev, validFrom: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="validUntil">Valide jusqu'au *</Label>
                        <Input
                          id="validUntil"
                          type="date"
                          value={formData.validUntil}
                          onChange={(e) => setFormData(prev => ({ ...prev, validUntil: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="maxCapacity">Capacité maximum</Label>
                      <Input
                        id="maxCapacity"
                        type="number"
                        value={formData.maxCapacity}
                        onChange={(e) => setFormData(prev => ({ ...prev, maxCapacity: e.target.value }))}
                        placeholder="Laisser vide pour capacité illimitée"
                      />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="pricing" className="space-y-4 mt-6">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="basePrice">Prix de base (TND) *</Label>
                        <Input
                          id="basePrice"
                          type="number"
                          step="0.01"
                          value={formData.basePrice}
                          onChange={(e) => setFormData(prev => ({ ...prev, basePrice: e.target.value }))}
                          onBlur={calculateFinalPrice}
                          placeholder="650.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="discount">Remise (%) *</Label>
                        <Input
                          id="discount"
                          type="number"
                          min="0"
                          max="100"
                          value={formData.discount}
                          onChange={(e) => setFormData(prev => ({ ...prev, discount: e.target.value }))}
                          onBlur={calculateFinalPrice}
                          placeholder="15"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="finalPrice">Prix final (TND)</Label>
                        <Input
                          id="finalPrice"
                          type="number"
                          step="0.01"
                          value={formData.finalPrice}
                          onChange={(e) => setFormData(prev => ({ ...prev, finalPrice: e.target.value }))}
                          placeholder="552.50"
                        />
                      </div>
                    </div>

                    {formData.basePrice && formData.discount && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="text-sm font-medium text-green-800 mb-2">
                          Aperçu des économies
                        </div>
                        <div className="text-green-700 text-sm">
                          Le client économise {formatCurrency(
                            (parseFloat(formData.basePrice) || 0) - (parseFloat(formData.finalPrice) || 0)
                          )} soit {formData.discount}% de réduction
                        </div>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="products" className="space-y-4 mt-6">
                    <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">Configuration des produits</h3>
                      <p className="text-muted-foreground mb-4">
                        Ajoutez les hôtels, vols et services inclus dans ce package
                      </p>
                      <Button variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        Ajouter un produit
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button 
                    onClick={handleSubmit} 
                    disabled={createPackageMutation.isLoading || updatePackageMutation.isLoading}
                  >
                    {selectedPackage ? 'Mettre à jour' : 'Créer le package'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Packages</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{packageStats.totalPackages}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">{packageStats.activePackages}</span> actifs
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenus Packages</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(packageStats.totalRevenue)}</div>
            <p className="text-xs text-green-600 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1" />
              +12% ce mois
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Réservations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{packageStats.totalBookings}</div>
            <p className="text-xs text-muted-foreground">packages réservés</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Économies générées</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(packageStats.avgSavings)}</div>
            <p className="text-xs text-muted-foreground">pour les clients</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center">
              4.6
              <Star className="h-4 w-4 text-yellow-500 ml-1 fill-current" />
            </div>
            <p className="text-xs text-muted-foreground">basé sur 89 avis</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance des packages</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip formatter={(value, name) => [
                  name === 'revenue' ? formatCurrency(value) : value, 
                  name === 'revenue' ? 'Revenus' : 'Réservations'
                ]} />
                <Bar dataKey="revenue" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Répartition par catégorie</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Filters and View Toggle */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                Liste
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
                placeholder="Rechercher par nom ou destination..."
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

            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes catégories</SelectItem>
                <SelectItem value="city-break">City Break</SelectItem>
                <SelectItem value="adventure">Aventure</SelectItem>
                <SelectItem value="relaxation">Détente</SelectItem>
                <SelectItem value="culture">Culture</SelectItem>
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

      {/* Packages Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Packages ({packagesData?.pagination?.total || 0})</span>
            <Badge variant="outline">
              {packagesData?.packages?.filter(p => p.status === 'active').length || 0} actifs
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : packagesData && packagesData.packages.length > 0 ? (
            <>
              {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {packagesData.packages.map(renderPackageCard)}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Package</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead>Prix</TableHead>
                      <TableHead>Validité</TableHead>
                      <TableHead>Disponibilité</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {packagesData.packages.map((pkg) => {
                      const savings = pkg.pricing.basePrice - pkg.pricing.finalPrice;
                      const savingsPercentage = Math.round((savings / pkg.pricing.basePrice) * 100);
                      const remaining = pkg.maxCapacity ? pkg.maxCapacity - (pkg.soldCount || 0) : null;
                      
                      return (
                        <TableRow key={pkg._id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{pkg.name}</div>
                              <div className="text-sm text-muted-foreground line-clamp-1">
                                {pkg.description}
                              </div>
                              {savingsPercentage > 0 && (
                                <Badge variant="secondary" className="mt-1">
                                  -{savingsPercentage}% d'économie
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              <span>{pkg.destination || 'Non spécifiée'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{formatCurrency(pkg.pricing.finalPrice)}</div>
                              {savingsPercentage > 0 && (
                                <div className="text-sm text-muted-foreground line-through">
                                  {formatCurrency(pkg.pricing.basePrice)}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{formatDate(pkg.validFrom)}</div>
                              <div className="text-muted-foreground">au {formatDate(pkg.validUntil)}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {remaining !== null ? (
                              <div className={`text-sm ${getAvailabilityColor(pkg)}`}>
                                <div className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {remaining} / {pkg.maxCapacity}
                                </div>
                                <div className="text-xs text-muted-foreground">places restantes</div>
                              </div>
                            ) : (
                              <span className="text-sm text-muted-foreground">Illimitée</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(pkg.status)}>
                                {pkg.status === 'active' ? (
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                ) : (
                                  <XCircle className="h-3 w-3 mr-1" />
                                )}
                                {pkg.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleEdit(pkg)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleDelete(pkg._id)}
                                disabled={deletePackageMutation.isLoading}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}

              {/* Pagination */}
              {packagesData.pagination.pages > 1 && (
                <div className="flex justify-center mt-6">
                  <div className="flex gap-2">
                    {Array.from({ length: packagesData.pagination.pages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={page === packagesData.pagination.page ? 'default' : 'outline'}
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
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-xl font-semibold mb-2">Aucun package trouvé</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {filters.search || filters.status 
                  ? 'Aucun package ne correspond à vos critères de recherche. Essayez de modifier les filtres.'
                  : 'Commencez par créer votre premier package voyage pour offrir des offres attractives à vos clients.'
                }
              </p>
              <div className="flex gap-3 justify-center">
                {(filters.search || filters.status) && (
                  <Button 
                    variant="outline" 
                    onClick={() => setFilters({ search: '', status: '', page: 1 })}
                  >
                    Réinitialiser les filtres
                  </Button>
                )}
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Créer un package
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Conseils pour optimiser vos packages
          </CardTitle>
        </CardHeader>
        <CardContent className="text-blue-700 space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span>Offrez des remises de 10-20% pour encourager les réservations groupées</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span>Incluez au moins 2-3 services différents pour plus de valeur</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span>Adaptez la validité selon les saisons touristiques</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span>Mettez à jour régulièrement les disponibilités</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPackages;