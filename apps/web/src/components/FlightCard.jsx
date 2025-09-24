// apps/web/src/components/FlightCard.jsx
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plane, Clock, Users, Heart } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const FlightCard = ({ flight, searchParams }) => {
  const buildDetailsUrl = () => {
    const params = new URLSearchParams();
    if (searchParams.departure) params.set('date', searchParams.departure);
    if (searchParams.passengers) params.set('passengers', searchParams.passengers.toString());
    if (searchParams.classCode) params.set('classCode', searchParams.classCode);
    
    return `/flights/${flight.id}?${params.toString()}`;
  };

  const getClassLabel = (classCode) => {
    return classCode === 'J' ? 'Business' : 'Économique';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Plane className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{flight.airline.name}</h3>
              <p className="text-sm text-muted-foreground">Vol {flight.flightNumber}</p>
            </div>
          </div>
          <button className="p-2 hover:bg-muted rounded-full">
            <Heart className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          {/* Departure */}
          <div className="text-center">
            <div className="text-2xl font-bold">{flight.schedule.departure}</div>
            <div className="text-sm text-muted-foreground">{flight.route.from}</div>
          </div>

          {/* Duration */}
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <div className="w-full border-t border-dashed border-muted-foreground relative">
                <Plane className="h-4 w-4 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-background text-primary" />
              </div>
            </div>
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              <Clock className="h-3 w-3" />
              {flight.schedule.duration}
            </div>
          </div>

          {/* Arrival */}
          <div className="text-center">
            <div className="text-2xl font-bold">{flight.schedule.arrival}</div>
            <div className="text-sm text-muted-foreground">{flight.route.to}</div>
          </div>
        </div>

        {flight.pricing && (
          <div className="bg-muted/50 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary">{getClassLabel(flight.pricing.classCode)}</Badge>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {flight.availability.passengers} passager(s)
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {flight.availability.available} place(s) disponible(s)
                </div>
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
        )}

        {/* Aircraft info */}
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <span>{flight.aircraft.type}</span>
          <span>Opéré par {flight.airline.name}</span>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            <span>Code vol: {flight.flightNumber}</span>
          </div>
          <Button asChild>
            <Link to={buildDetailsUrl()}>
              {flight.available === false ? 'Complet' : 'Réserver'}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default FlightCard;