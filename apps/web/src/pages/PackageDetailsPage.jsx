// apps/web/src/pages/PackageDetailsPage.jsx
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getPackageDetails } from '@/services/search';
import { createHold } from '@/services/reservations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/useToast';
import { 
  Package, 
  MapPin, 
  Calendar,
  Users,
  Percent,
  Heart,
  Share2,
  Loader2,
  Clock
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

const PackageDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [bookingData, setBookingData] = useState({
    startDate: '',
    endDate: '',
    travelers: 1
  });
  const [isBooking, setIsBooking] = useState(false);

  const { data: packageData, isLoading, error } = useQuery({
    queryKey: ['package', id],
    queryFn: () => getPackageDetails(id)
  });

  const handleBookPackage = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!bookingData.startDate || !bookingData.endDate) {
      toast({
        title: "Dates requises",
        description: "Veuillez sélectionner vos dates de voyage",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsBooking(true);
      const hold = await createHold({
        productType: 'package',
        productId: id,
        dates: {
          start: bookingData.startDate,
          end: bookingData.endDate
        },
        details: {
          travelers: bookingData.travelers
        }
      });

      sessionStorage.setItem('checkoutData', JSON.stringify({
        holdKey: hold.holdKey,
        pricing: hold.pricing,
        productType: 'package',
        productName: packageData.package.name,
        itemName: 'Package complet',
        dates: {
          start: new Date(bookingData.startDate),
          end: new Date(bookingData.endDate)
        },
        travelers: bookingData.travelers
      }));

      navigate('/checkout');
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de réserver ce package",
        variant: "destructive"
      });
    } finally {
      setIsBooking(false);
    }
  };

  const getProductTypeIcon = (type) => {
    const icons = {
      hotel: '🏨',
      car: '🚗',
      flight: '✈️'
    };
    return icons[type] || '📦';
  };

  const getProductTypeLabel = (type) => {
    const labels = {
      hotel: 'Hôtel',
      car: 'Location de voiture',
      flight: 'Vol'
    };
    return labels[type] || type;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !packageData) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Package non trouvé</p>
      </div>
    );
  }

  const pkg = packageData.package;
  const savings = pkg.pricing.basePrice - pkg.pricing.finalPrice;
  const savingsPercentage = Math.round((savings / pkg.pricing.basePrice) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative">
        <div className="h-64 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg"></div>
        <div className="absolute inset-0 bg-black/30 rounded-lg"></div>
        {savingsPercentage > 0 && (
          <div className="absolute top-4 left-4 bg-red-500 text-white px-4 py-2 rounded-full font-medium flex items-center gap-2">
            <Percent className="h-4 w-4" />
            -{savingsPercentage}% d'économie
          </div>
        )}
        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="text-3xl font-bold">{pkg.name}</h1>
          {pkg.destination && (
            <div className="flex items-center gap-1 mt-1">
              <MapPin className="h-4 w-4" />
              <span>{pkg.destination}</span>
            </div>
          )}
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          <Button variant="secondary" size="icon">
            <Heart className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="icon">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description du package</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg mb-4">{pkg.description}</p>
              
              {/* Validity */}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Valide du {formatDate(pkg.validFrom)} au {formatDate(pkg.validUntil)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Included Products */}
          <Card>
            <CardHeader>
              <CardTitle>Ce qui est inclus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pkg.products.map((product, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <div className="text-3xl">
                      {getProductTypeIcon(product.type)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{getProductTypeLabel(product.type)}</h3>
                      <div className="text-sm text-muted-foreground">
                        {product.nights && `${product.nights} nuits`}
                        {product.days && `${product.days} jours`}
                        {product.classCode && ` - Classe ${product.classCode === 'J' ? 'Business' : 'Économique'}`}
                      </div>
                    </div>
                    <Badge variant="secondary">Inclus</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pricing Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Détail des prix</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Prix des services séparément :</span>
                  <span className="line-through text-muted-foreground">
                    {formatCurrency(pkg.pricing.basePrice)}
                  </span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Remise package ({pkg.pricing.discount}%) :</span>
                  <span>-{formatCurrency(savings)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span>Prix package :</span>
                  <span className="text-primary">{formatCurrency(pkg.pricing.finalPrice)}</span>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="text-green-800 font-medium">
                    Vous économisez {formatCurrency(savings)} !
                  </div>
                  <div className="text-green-600 text-sm">
                    Soit {savingsPercentage}% de réduction par rapport aux prix individuels
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booking sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Réserver ce package</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Date de début</label>
                <Input
                  type="date"
                  value={bookingData.startDate}
                  onChange={(e) => setBookingData(prev => ({ ...prev, startDate: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                  max={pkg.validUntil}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Date de fin</label>
                <Input
                  type="date"
                  value={bookingData.endDate}
                  onChange={(e) => setBookingData(prev => ({ ...prev, endDate: e.target.value }))}
                  min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                  max={pkg.validUntil}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Nombre de voyageurs</label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  value={bookingData.travelers}
                  onChange={(e) => setBookingData(prev => ({ 
                    ...prev, 
                    travelers: parseInt(e.target.value) || 1 
                  }))}
                />
              </div>

              <div className="text-center p-4 bg-primary/10 rounded-lg">
                <div className="text-sm text-muted-foreground">Prix package</div>
                <div className="text-3xl font-bold text-primary">
                  {formatCurrency(pkg.pricing.finalPrice)}
                </div>
                {savingsPercentage > 0 && (
                  <div className="text-sm text-green-600 font-medium">
                    Économie : {formatCurrency(savings)}
                  </div>
                )}
              </div>

              <Button
                onClick={handleBookPackage}
                disabled={isBooking}
                className="w-full"
              >
                {isBooking ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Réserver ce package
              </Button>
            </CardContent>
          </Card>

          {/* Availability */}
          {pkg.maxCapacity && (
            <Card>
              <CardHeader>
                <CardTitle>Disponibilité</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-3">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {pkg.maxCapacity - (pkg.soldCount || 0)} places restantes
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{
                      width: `${((pkg.soldCount || 0) / pkg.maxCapacity) * 100}%`
                    }}
                  ></div>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {pkg.soldCount || 0} / {pkg.maxCapacity} réservé(s)
                </div>
              </CardContent>
            </Card>
          )}

          {/* Validity Period */}
          <Card>
            <CardHeader>
              <CardTitle>Période de validité</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Valide jusqu'au {formatDate(pkg.validUntil)}</span>
                </div>
                <p className="text-muted-foreground">
                  Ce package peut être réservé pour tout voyage commençant avant cette date.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PackageDetailsPage;