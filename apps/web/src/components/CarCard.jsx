// apps/web/src/components/CarCard.jsx
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Car, Users, Settings, Fuel, Heart } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const CarCard = ({ rental, searchParams }) => {
  const buildDetailsUrl = () => {
    const params = new URLSearchParams();
    if (searchParams.pickupDate) params.set('pickupDate', searchParams.pickupDate);
    if (searchParams.dropoffDate) params.set('dropoffDate', searchParams.dropoffDate);
    
    return `/cars/${rental.id}?${params.toString()}`;
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-0">
        <div className="flex">
          {/* Image */}
          <div className="w-64 h-48 flex-shrink-0">
            <div className="w-full h-full bg-gradient-to-br from-green-400 to-blue-500 rounded-l-lg relative">
              <button className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white">
                <Heart className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-xl font-semibold">{rental.name}</h3>
                <p className="text-muted-foreground text-sm">{rental.address.city}</p>
              </div>
              <div className="text-right">
                {rental.lowestPrice && (
                  <>
                    <div className="text-2xl font-bold">
                      {formatCurrency(rental.lowestPrice)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      pour la période
                    </div>
                  </>
                )}
              </div>
            </div>

            <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
              {rental.description}
            </p>

            {/* Car types preview */}
            {rental.carTypes && rental.carTypes.length > 0 && (
              <div className="mb-4">
                <div className="text-sm font-medium mb-2">Véhicules disponibles :</div>
                <div className="space-y-2">
                  {rental.carTypes.slice(0, 2).map((carType) => (
                    <div key={carType.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Car className="h-5 w-5 text-primary" />
                        <div>
                          <div className="font-medium">{carType.brand} {carType.model}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {carType.seats} places
                            </span>
                            <span className="flex items-center gap-1">
                              <Settings className="h-3 w-3" />
                              {carType.transmission === 'Manual' ? 'Manuelle' : 'Automatique'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Fuel className="h-3 w-3" />
                              {carType.fuel}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary">{carType.category}</Badge>
                        <div className="text-sm font-medium mt-1">
                          {formatCurrency(carType.pricing?.pricePerDay || carType.basePrice)}/jour
                        </div>
                      </div>
                    </div>
                  ))}
                  {rental.carTypes.length > 2 && (
                    <div className="text-sm text-muted-foreground text-center">
                      +{rental.carTypes.length - 2} autres véhicules disponibles
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {rental.supplier?.profile?.companyName && (
                  <span>Par {rental.supplier.profile.companyName}</span>
                )}
              </div>
              <Button asChild>
                <Link to={buildDetailsUrl()}>
                  Voir détails et réserver
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CarCard;
