// apps/web/src/pages/FlightDetailsPage.jsx
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getFlightDetails } from '@/services/search';
import { createHold } from '@/services/reservations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/useToast';
import { 
  Plane, 
  Clock, 
  Users,
  CalendarIcon,
  Heart,
  Share2,
  Loader2
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const FlightDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [bookingData, setBookingData] = useState({
    date: new URLSearchParams(window.location.search).get('date') || '',
    passengers: parseInt(new URLSearchParams(window.location.search).get('passengers')) || 1,
    classCode: new URLSearchParams(window.location.search).get('classCode') || 'Y'
  });
  const [isBooking, setIsBooking] = useState(false);

  const { data: flight, isLoading, error } = useQuery({
    queryKey: ['flight', id, bookingData],
    queryFn: () => getFlightDetails(id, bookingData)
  });

  const handleBookFlight = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!bookingData.date) {
      toast({
        title: "Date requise",
        description: "Veuillez sélectionner une date de vol",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsBooking(true);
      const hold = await createHold({
        productType: 'flight',
        productId: id,
        dates: {
          start: bookingData.date,
          end: bookingData.date
        },
        details: {
          passengers: bookingData.passengers,
          classCode: bookingData.classCode
        }
      });

      sessionStorage.setItem('checkoutData', JSON.stringify({
        holdKey: hold.holdKey,
        pricing: hold.pricing,
        productType: 'flight',
        productName: `${flight.airline.name} - Vol ${flight.flightNumber}`,
        itemName: `${flight.route.from} → ${flight.route.to}`,
        dates: {
          start: new Date(bookingData.date),
          end: new Date(bookingData.date)
        },
        passengers: bookingData.passengers
      }));

      navigate('/checkout');
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de réserver ce vol",
        variant: "destructive"
      });
    } finally {
      setIsBooking(false);
    }
  };

  const getClassLabel = (classCode) => {
    return classCode === 'J' ? 'Business' : 'Économique';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !flight) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Vol non trouvé</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative">
        <div className="h-64 bg-gradient-to-r from-blue-500 to-sky-600 rounded-lg"></div>
        <div className="absolute inset-0 bg-black/30 rounded-lg"></div>
        <div className="absolute bottom-4 left-4 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <Plane className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{flight.airline.name}</h1>
              <p className="text-lg">Vol {flight.flightNumber}</p>
            </div>
          </div>
          <div className="text-lg">
            {flight.route.from} → {flight.route.to}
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
          {/* Flight Info */}
          <Card>
            <CardHeader>
              <CardTitle>Informations de vol</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-8 text-center mb-6">
                <div>
                  <div className="text-3xl font-bold">{flight.schedule.departure}</div>
                  <div className="text-lg text-muted-foreground">{flight.route.from}</div>
                  <div className="text-sm text-muted-foreground">Départ</div>
                </div>
                
                <div className="flex flex-col items-center justify-center">
                  <div className="w-full border-t border-dashed border-muted-foreground relative mb-2">
                    <Plane className="h-5 w-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-background text-primary" />
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {flight.schedule.duration}
                  </div>
                </div>
                
                <div>
                  <div className="text-3xl font-bold">{flight.schedule.arrival}</div>
                  <div className="text-lg text-muted-foreground">{flight.route.to}</div>
                  <div className="text-sm text-muted-foreground">Arrivée</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Appareil :</strong> {flight.aircraft.type}
                </div>
                <div>
                  <strong>Compagnie :</strong> {flight.airline.name}
                </div>
                <div>
                  <strong>Durée :</strong> {flight.schedule.duration}
                </div>
                <div>
                  <strong>Code vol :</strong> {flight.flightNumber}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Classes disponibles */}
          {flight.pricing && (
            <Card>
              <CardHeader>
                <CardTitle>Classe sélectionnée</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {getClassLabel(flight.pricing.classCode)}
                      </h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        {flight.availability.passengers} passager(s)
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {flight.availability.available} place(s) disponible(s)
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">
                        {formatCurrency(flight.pricing.totalPrice)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatCurrency(flight.pricing.pricePerPassenger)} / passager
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Policies */}
          {flight.policies && (
            <Card>
              <CardHeader>
                <CardTitle>Conditions de transport</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Bagages</h4>
                  <p className="text-sm text-muted-foreground">
                    {flight.policies.baggage || "Se référer aux conditions de la compagnie"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Modifications et annulations</h4>
                  <p className="text-sm text-muted-foreground">
                    {flight.policies.cancellation || "Selon les conditions tarifaires"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Remboursement</h4>
                  <p className="text-sm text-muted-foreground">
                    {flight.policies.refund || "Non remboursable sauf conditions particulières"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Operating Days */}
          <Card>
            <CardHeader>
              <CardTitle>Jours d'exploitation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 text-xs text-center">
                {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map((day, index) => (
                  <div
                    key={day}
                    className={`p-2 rounded ${
                      flight.operatingDays?.includes(index)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Booking form */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Réserver ce vol</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Date de vol</label>
                <Input
                  type="date"
                  value={bookingData.date}
                  onChange={(e) => setBookingData(prev => ({ ...prev, date: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Nombre de passagers</label>
                <Input
                  type="number"
                  min="1"
                  max="9"
                  value={bookingData.passengers}
                  onChange={(e) => setBookingData(prev => ({ 
                    ...prev, 
                    passengers: parseInt(e.target.value) || 1 
                  }))}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Classe</label>
                <Select
                  value={bookingData.classCode}
                  onValueChange={(value) => setBookingData(prev => ({ ...prev, classCode: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Y">Économique</SelectItem>
                    <SelectItem value="J">Business</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {flight.pricing && (
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground">Total</div>
                  <div className="text-2xl font-bold">{formatCurrency(flight.pricing.totalPrice)}</div>
                  <div className="text-sm text-muted-foreground">
                    pour {bookingData.passengers} passager(s)
                  </div>
                </div>
              )}

              <Button
                onClick={handleBookFlight}
                disabled={isBooking || !flight.available}
                className="w-full"
              >
                {isBooking ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {flight.available === false ? 'Vol complet' : 'Réserver ce vol'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FlightDetailsPage;