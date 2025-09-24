// apps/web/src/components/FilterPanel.jsx
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';

const FilterPanel = ({ type, filters, onFilterChange }) => {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilter = (key) => {
    const newFilters = { ...localFilters };
    delete newFilters[key];
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const renderHotelFilters = () => (
    <>
      <div className="space-y-2">
        <label className="text-sm font-medium">Prix par nuit (TND)</label>
        <div className="px-3">
          <Slider
            value={[localFilters.minPrice || 0, localFilters.maxPrice || 500]}
            onValueChange={([min, max]) => {
              handleFilterChange('minPrice', min);
              handleFilterChange('maxPrice', max);
            }}
            max={500}
            step={10}
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{localFilters.minPrice || 0} TND</span>
            <span>{localFilters.maxPrice || 500} TND</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Étoiles</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Button
              key={star}
              variant={localFilters.stars === star ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleFilterChange('stars', star)}
            >
              {star}★
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Équipements</label>
        <div className="space-y-2">
          {['WiFi', 'Piscine', 'Spa', 'Restaurant', 'Salle de sport', 'Parking'].map((amenity) => (
            <label key={amenity} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={localFilters.amenities?.includes(amenity)}
                onChange={(e) => {
                  const current = localFilters.amenities || [];
                  const updated = e.target.checked
                    ? [...current, amenity]
                    : current.filter(a => a !== amenity);
                  handleFilterChange('amenities', updated);
                }}
              />
              <span className="text-sm">{amenity}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );

  const renderCarFilters = () => (
    <>
      <div className="space-y-2">
        <label className="text-sm font-medium">Prix par jour (TND)</label>
        <div className="px-3">
          <Slider
            value={[localFilters.minPrice || 0, localFilters.maxPrice || 200]}
            onValueChange={([min, max]) => {
              handleFilterChange('minPrice', min);
              handleFilterChange('maxPrice', max);
            }}
            max={200}
            step={5}
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{localFilters.minPrice || 0} TND</span>
            <span>{localFilters.maxPrice || 200} TND</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Catégorie</label>
        <Select
          value={localFilters.category || ''}
          onValueChange={(value) => handleFilterChange('category', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Toutes catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Toutes catégories</SelectItem>
            <SelectItem value="Economy">Économique</SelectItem>
            <SelectItem value="Compact">Compacte</SelectItem>
            <SelectItem value="Mid-size">Intermédiaire</SelectItem>
            <SelectItem value="SUV">SUV</SelectItem>
            <SelectItem value="Luxury">Luxe</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Transmission</label>
        <Select
          value={localFilters.transmission || ''}
          onValueChange={(value) => handleFilterChange('transmission', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Toutes transmissions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Toutes transmissions</SelectItem>
            <SelectItem value="Manual">Manuelle</SelectItem>
            <SelectItem value="Automatic">Automatique</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Carburant</label>
        <Select
          value={localFilters.fuel || ''}
          onValueChange={(value) => handleFilterChange('fuel', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Tous carburants" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Tous carburants</SelectItem>
            <SelectItem value="Petrol">Essence</SelectItem>
            <SelectItem value="Diesel">Diesel</SelectItem>
            <SelectItem value="Hybrid">Hybride</SelectItem>
            <SelectItem value="Electric">Électrique</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );

  const renderFlightFilters = () => (
    <>
      <div className="space-y-2">
        <label className="text-sm font-medium">Classe</label>
        <Select
          value={localFilters.classCode || 'Y'}
          onValueChange={(value) => handleFilterChange('classCode', value)}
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

      <div className="space-y-2">
        <label className="text-sm font-medium">Heure de départ</label>
        <div className="space-y-2">
          {[
            { label: 'Matin (06:00-12:00)', value: 'morning' },
            { label: 'Après-midi (12:00-18:00)', value: 'afternoon' },
            { label: 'Soir (18:00-00:00)', value: 'evening' },
            { label: 'Nuit (00:00-06:00)', value: 'night' }
          ].map((timeSlot) => (
            <label key={timeSlot.value} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={localFilters.timeSlots?.includes(timeSlot.value)}
                onChange={(e) => {
                  const current = localFilters.timeSlots || [];
                  const updated = e.target.checked
                    ? [...current, timeSlot.value]
                    : current.filter(t => t !== timeSlot.value);
                  handleFilterChange('timeSlots', updated);
                }}
              />
              <span className="text-sm">{timeSlot.label}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );

  // Active filters
  const activeFilters = Object.entries(localFilters).filter(([key, value]) => {
    if (key === 'page' || key === 'limit') return false;
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined && value !== null && value !== '';
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Filtres</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Active filters */}
        {activeFilters.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Filtres actifs</div>
            <div className="flex flex-wrap gap-2">
              {activeFilters.map(([key, value]) => (
                <Badge key={key} variant="secondary" className="flex items-center gap-1">
                  <span className="text-xs">
                    {Array.isArray(value) ? `${key}: ${value.length}` : `${key}: ${value}`}
                  </span>
                  <button onClick={() => clearFilter(key)}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Type-specific filters */}
        {type === 'hotel' && renderHotelFilters()}
        {type === 'car' && renderCarFilters()}
        {type === 'flight' && renderFlightFilters()}

        {/* Clear all filters */}
        {activeFilters.length > 0 && (
          <Button
            variant="outline"
            onClick={() => {
              setLocalFilters({});
              onFilterChange({});
            }}
            className="w-full"
          >
            Effacer tous les filtres
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default FilterPanel;