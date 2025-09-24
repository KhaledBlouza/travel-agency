// apps/web/src/pages/CarDetailsPage.jsx
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getCarDetails } from '@/services/search';
import { createHold } from '@/services/reservations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/useToast';
import { 
  Car, 
  MapPin, 
  Users, 
  Settings, 
  Fuel,
  CalendarIcon,
  Heart,
  Share2,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';

const CarDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [bookingData, setBookingData] = useState({
    pickupDate: null,
    dropoffDate: null,
    selectedCarType: null
  });
  const [isBooking, setIsBooking] = useState(false);

  const { data: rental, isLoading, error } = useQuery({
    queryKey: ['car', id],
    queryFn: () => getCarDetails(id)
  });

  const handleBookCar = async (carType) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!bookingData.pickupDate || !bookingData.dropoffDate) {
      toast({
        title: "Dates requises",
        description: "Veuillez sélectionner vos dates de location",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsBooking(true);
      const hold = await createHold({
        productType: 'car',
        productId: id,
        itemId: carType.id,
        dates: {
          start: format(bookingData.pickupDate, 'yyyy-MM-dd'),
          end: format(bookingData.dropoffDate, 'yyyy-MM-dd')
        }
      });

      sessionStorage.setItem('checkoutData', JSON.stringify({
        holdKey: hold.holdKey,
        pricing: hold.pricing,
        productType: 'car',
        productName: rental.name,
        itemName: `${carType.brand} ${carType.model}`,
        dates: {
          start: bookingData.pickupDate,
          end: bookingData.dropoffDate
        }
      }));

      navigate('/checkout');
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de réserver ce véhicule",
        variant: "destructive"
      });
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !rental) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Agence de location non trouvée</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative">
        <div className="h-64 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg"></div>
        <div className="absolute inset-0 bg-black/30 rounded-lg"></div>
        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="text-3xl font-bold">{rental.name}</h1>
          <div className="flex items-center gap-1 mt-1">
            <MapPin className="h-4 w-4" />
            <span>{rental.address.city}</span>
          </div>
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
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{rental.description}</p>
            </CardContent>
          </Card>

          {/* Car types */}
          <Card>
            <CardHeader>
              <CardTitle>Véhicules disponibles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {rental.carTypes.map((carType) => (
                <div key={carType.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Car className="h-8 w-8 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{carType.brand} {carType.model}</h3>
                        <Badge variant="secondary">{carType.category}</Badge>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>{carType.seats} places</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Settings className="h-4 w-4" />
                            <span>{carType.transmission === 'Manual' ? 'Manuelle' : 'Automatique'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Fuel className="h-4 w-4" />
                            <span>{carType.fuel}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      {carType.pricing ? (
                        <>
                          <div className="text-2xl font-bold">
                            {formatCurrency(carType.pricing.totalPrice)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {formatCurrency(carType.pricing.pricePerDay)} / jour
                          </div>
                        </>
                      ) : (
                        <div className="text-lg font-semibold">
                          À partir de {formatCurrency(carType.basePrice)} / jour
                        </div>
                      )}
                    </div>
                  </div>

                  {carType.features && carType.features.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {carType.features.map((feature) => (
                        <Badge key={feature} variant="outline">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <Button
                    onClick={() => handleBookCar(carType)}
                    disabled={isBooking}
                    className="w-full"
                  >
                    {isBooking ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Réserver
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Booking sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Réservez votre véhicule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Prise en charge</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {bookingData.pickupDate ? 
                        format(bookingData.pickupDate, 'dd MMM yyyy', { locale: fr }) : 
                        'Date de prise en charge'
                      }
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={bookingData.pickupDate}
                      onSelect={(date) => setBookingData(prev => ({ ...prev, pickupDate: date }))}
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <label className="text-sm font-medium">Retour</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {bookingData.dropoffDate ? 
                        format(bookingData.dropoffDate, 'dd MMM yyyy', { locale: fr }) : 
                        'Date de retour'
                      }
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={bookingData.dropoffDate}
                      onSelect={(date) => setBookingData(prev => ({ ...prev, dropoffDate: date }))}
                      disabled={(date) => date < bookingData.pickupDate}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {rental.lowestPrice && (
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground">À partir de</div>
                  <div className="text-2xl font-bold">{formatCurrency(rental.lowestPrice)}</div>
                  <div className="text-sm text-muted-foreground">par jour</div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Policies */}
          <Card>
            <CardHeader>
              <CardTitle>Conditions de location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {rental.policies?.minAge && (
                <div>
                  <strong>Âge minimum :</strong> {rental.policies.minAge} ans
                </div>
              )}
              {rental.policies?.deposit && (
                <div>
                  <strong>Caution :</strong> {formatCurrency(rental.policies.deposit)}
                </div>
              )}
              {rental.policies?.mileage && (
                <div>
                  <strong>Kilométrage :</strong> {rental.policies.mileage}
                </div>
              )}
              {rental.policies?.insurance && (
                <div>
                  <strong>Assurance :</strong> {rental.policies.insurance}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CarDetailsPage;