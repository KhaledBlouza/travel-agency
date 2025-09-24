// apps/web/src/pages/CheckoutPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/useToast';
import { Calendar, Users, CreditCard, MapPin, Clock } from 'lucide-react';
import { processPayment } from '@/services/reservations';
import { formatCurrency, formatDate } from '@/lib/utils';

const CheckoutPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [checkoutData, setCheckoutData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [travelerData, setTravelerData] = useState([]);

  useEffect(() => {
    const data = sessionStorage.getItem('checkoutData');
    if (!data) {
      navigate('/');
      return;
    }

    const parsed = JSON.parse(data);
    setCheckoutData(parsed);
    
    // Initialize traveler data
    const defaultTravelers = [{
      firstName: user?.profile?.firstName || '',
      lastName: user?.profile?.lastName || '',
      email: user?.email || '',
      phone: user?.profile?.phone || ''
    }];
    setTravelerData(defaultTravelers);
  }, [navigate, user]);

  const handlePayment = async () => {
    if (!checkoutData) return;

    try {
      setIsProcessing(true);
      
      const paymentData = {
        reservationId: checkoutData.reservationId,
        amount: checkoutData.pricing.total,
        currency: checkoutData.pricing.currency || 'TND'
      };

      await processPayment(paymentData);
      
      toast({
        title: "Paiement en cours",
        description: "Votre paiement est en cours de traitement"
      });

      // Clear checkout data
      sessionStorage.removeItem('checkoutData');
      
      // Redirect to reservations
      navigate('/me/reservations');
      
    } catch (error) {
      toast({
        title: "Erreur de paiement",
        description: error.response?.data?.message || "Impossible de traiter le paiement",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!checkoutData) {
    return <div>Chargement...</div>;
  }

  const getProductTypeIcon = (type) => {
    const icons = {
      hotel: '🏨',
      car: '🚗',
      flight: '✈️',
      package: '📦'
    };
    return icons[type] || '📦';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Finaliser votre réservation</h1>
        <p className="text-muted-foreground">
          Vérifiez vos informations et procédez au paiement
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reservation details */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">{getProductTypeIcon(checkoutData.productType)}</span>
                Détails de la réservation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold">{checkoutData.productName}</h3>
                <p className="text-muted-foreground">{checkoutData.itemName}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div className="text-sm">
                    <div>Du {formatDate(checkoutData.dates.start)}</div>
                    <div>Au {formatDate(checkoutData.dates.end)}</div>
                  </div>
                </div>

                {checkoutData.travelers && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div className="text-sm">
                      {checkoutData.travelers} voyageur(s)
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Prix de base</span>
                    <span>{formatCurrency(checkoutData.pricing.basePrice || checkoutData.pricing.total)}</span>
                  </div>
                  {checkoutData.pricing.taxes > 0 && (
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Taxes</span>
                      <span>{formatCurrency(checkoutData.pricing.taxes)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-lg border-t pt-2">
                    <span>Total</span>
                    <span>{formatCurrency(checkoutData.pricing.total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Traveler information */}
          <Card>
            <CardHeader>
              <CardTitle>Informations voyageur</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {travelerData.map((traveler, index) => (
                <div key={index} className="space-y-4 p-4 border rounded-lg">
                  <h4 className="font-medium">Voyageur {index + 1}</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="Prénom"
                      value={traveler.firstName}
                      onChange={(e) => {
                        const updated = [...travelerData];
                        updated[index].firstName = e.target.value;
                        setTravelerData(updated);
                      }}
                    />
                    <Input
                      placeholder="Nom"
                      value={traveler.lastName}
                      onChange={(e) => {
                        const updated = [...travelerData];
                        updated[index].lastName = e.target.value;
                        setTravelerData(updated);
                      }}
                    />
                  </div>
                  <Input
                    type="email"
                    placeholder="Email"
                    value={traveler.email}
                    onChange={(e) => {
                      const updated = [...travelerData];
                      updated[index].email = e.target.value;
                      setTravelerData(updated);
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Payment section */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Paiement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertDescription>
                  Paiement sécurisé simulé pour cette démonstration
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Numéro de carte</label>
                  <Input placeholder="1234 5678 9012 3456" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date d'expiration</label>
                    <Input placeholder="MM/AA" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">CVV</label>
                    <Input placeholder="123" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom sur la carte</label>
                  <Input placeholder="Nom complet" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total à payer</span>
                  <span>{formatCurrency(checkoutData.pricing.total)}</span>
                </div>

                <Button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="w-full"
                  size="lg"
                >
                  {isProcessing ? 'Traitement...' : `Payer ${formatCurrency(checkoutData.pricing.total)}`}
                </Button>

                <div className="text-xs text-muted-foreground text-center">
                  En procédant au paiement, vous acceptez nos conditions générales
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;