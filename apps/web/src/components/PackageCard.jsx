// apps/web/src/components/PackageCard.jsx
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, Calendar, Users, MapPin, Heart, Percent } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

const PackageCard = ({ package: packageItem }) => {
  const savings = packageItem.pricing.basePrice - packageItem.pricing.finalPrice;
  const savingsPercentage = Math.round((savings / packageItem.pricing.basePrice) * 100);

  const getProductTypeIcon = (type) => {
    const icons = {
      hotel: '🏨',
      car: '🚗',
      flight: '✈️'
    };
    return icons[type] || '📦';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow overflow-hidden">
      {/* Image header */}
      <div className="h-48 bg-gradient-to-br from-purple-400 to-pink-500 relative">
        <div className="absolute inset-0 bg-black/20"></div>
        {savingsPercentage > 0 && (
          <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
            <Percent className="h-3 w-3" />
            -{savingsPercentage}%
          </div>
        )}
        <button className="absolute top-4 right-4 p-2 bg-white/80 rounded-full hover:bg-white">
          <Heart className="h-4 w-4" />
        </button>
        <div className="absolute bottom-4 left-4 text-white">
          <h3 className="text-xl font-bold">{packageItem.name}</h3>
          {packageItem.destination && (
            <div className="flex items-center gap-1 mt-1">
              <MapPin className="h-4 w-4" />
              <span>{packageItem.destination}</span>
            </div>
          )}
        </div>
      </div>

      <CardContent className="p-6">
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
          {packageItem.description}
        </p>

        {/* Products included */}
        <div className="mb-4">
          <div className="text-sm font-medium mb-2">Inclus dans ce package :</div>
          <div className="flex flex-wrap gap-2">
            {packageItem.products.map((product, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                <span>{getProductTypeIcon(product.type)}</span>
                <span className="capitalize">{product.type}</span>
                {product.nights && <span>({product.nights} nuits)</span>}
                {product.days && <span>({product.days} jours)</span>}
              </Badge>
            ))}
          </div>
        </div>

        {/* Validity period */}
        <div className="text-sm text-muted-foreground mb-4 flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          Valide jusqu'au {formatDate(packageItem.validUntil)}
        </div>

        {/* Pricing */}
        <div className="space-y-2 mb-4">
          {savingsPercentage > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Prix séparé :</span>
              <span className="line-through text-muted-foreground">
                {formatCurrency(packageItem.pricing.basePrice)}
              </span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="font-medium">Prix package :</span>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {formatCurrency(packageItem.pricing.finalPrice)}
              </div>
              {savingsPercentage > 0 && (
                <div className="text-sm text-green-600 font-medium">
                  Économie de {formatCurrency(savings)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Availability */}
        {packageItem.maxCapacity && (
          <div className="text-sm text-muted-foreground mb-4 flex items-center gap-1">
            <Users className="h-3 w-3" />
            {packageItem.maxCapacity - (packageItem.soldCount || 0)} places restantes
          </div>
        )}

        <Button asChild className="w-full">
          <Link to={`/packages/${packageItem.id}`}>
            <Package className="h-4 w-4 mr-2" />
            Voir détails et réserver
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default PackageCard;