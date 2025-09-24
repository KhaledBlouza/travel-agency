// apps/web/src/pages/HotelsPage.jsx - Enhanced version
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import SearchForm from '@/components/SearchForm';
import FilterPanel from '@/components/FilterPanel';
import { searchHotels } from '@/services/search';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, 
  SlidersHorizontal, 
  MapPin, 
  Star, 
  Users, 
  Wifi, 
  Car, 
  Utensils,
  Waves,
  Heart,
  Eye,
  Calendar,
  TrendingUp,
  Filter,
  Grid,
  List
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { criticalQueryConfig } from '@/config/queryConfig';

const HotelsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  const searchQuery = {
    destination: searchParams.get('destination') || '',
    checkin: searchParams.get('checkin') || '',
    checkout: searchParams.get('checkout') || '',
    guests: parseInt(searchParams.get('guests')) || 1,
    page: parseInt(searchParams.get('page')) || 1,
    limit: 20,
    stars: searchParams.get('stars') ? parseInt(searchParams.get('stars')) : undefined,
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')) : undefined,
    amenities: searchParams.get('amenities') ? searchParams.get('amenities').split(',') : undefined,
    sortBy: searchParams.get('sortBy') || 'price'
  };

  const {
    data: searchResults,
    isLoading,
    error,
    isFetching
  } = useQuery({
    queryKey: ['hotels', searchQuery],
    queryFn: () => searchHotels(searchQuery),
    enabled: !!searchQuery.destination && !!searchQuery.checkin && !!searchQuery.checkout,
    ...criticalQueryConfig
  });

  const handleSearch = (params) => {
    const newSearchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        newSearchParams.set(key, value.toString());
      }
    });
    setSearchParams(newSearchParams);
  };

  const handleFilterChange = (filters) => {
    const current = Object.fromEntries(searchParams);
    handleSearch({ ...current, ...filters, page: 1 });
  };

  const handlePageChange = (page) => {
    const current = Object.fromEntries(searchParams);
    handleSearch({ ...current, page });
  };

  const handleSortChange = (sortBy) => {
    const current = Object.fromEntries(searchParams);
    handleSearch({ ...current, sortBy, page: 1 });
  };

  const getAmenityIcon = (amenity) => {
    const icons = {
      'WiFi': Wifi,
      'Parking': Car,
      'Restaurant': Utensils,
      'Piscine': Waves,
      'Spa': Star,
      'Salle de sport': Users
    };
    return icons[amenity] || Star;
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const renderHotelCard = (hotel) => (
    <Card key={hotel.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
      <div className="relative">
        <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-500 relative overflow-hidden">
          {hotel.images && hotel.images.length > 0 ? (
            <img 
              src={hotel.images[0]} 
              alt={hotel.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500" />
          )}
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-300"></div>
          
          <div className="absolute top-3 left-3">
            <Badge className="bg-white/90 text-black font-semibold">
              {hotel.category || 'Hôtel'}
            </Badge>
          </div>
          
          <div className="absolute top-3 right-3 flex gap-2">
            <button className="p-2 bg-white/80 rounded-full hover:bg-white transition-colors">
              <Heart className="h-4 w-4" />
            </button>
          </div>

          {hotel.discount && (
            <div className="absolute bottom-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
              -{hotel.discount}%
            </div>
          )}
        </div>

        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-xl font-semibold mb-1 group-hover:text-primary transition-colors">
                {hotel.name}
              </h3>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                <MapPin className="h-3 w-3" />
                <span>{hotel.location || hotel.address?.city}</span>
              </div>
              <div className="flex items-center gap-1 mb-3">
                {renderStars(hotel.stars || 4)}
                <span className="text-sm text-muted-foreground ml-1">
                  ({hotel.reviews || 0} avis)
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {formatCurrency(hotel.lowestPrice || hotel.price)}
              </div>
              <div className="text-sm text-muted-foreground">par nuit</div>
              {hotel.originalPrice && hotel.originalPrice > hotel.lowestPrice && (
                <div className="text-sm text-muted-foreground line-through">
                  {formatCurrency(hotel.originalPrice)}
                </div>
              )}
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {hotel.description || "Profitez d'un séjour confortable dans cet établissement de qualité."}
          </p>

          {hotel.amenities && hotel.amenities.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {hotel.amenities.slice(0, 4).map((amenity) => {
                const Icon = getAmenityIcon(amenity);
                return (
                  <Badge key={amenity} variant="outline" className="text-xs flex items-center gap-1">
                    <Icon className="h-3 w-3" />
                    {amenity}
                  </Badge>
                );
              })}
              {hotel.amenities.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{hotel.amenities.length - 4} autres
                </Badge>
              )}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {hotel.rating && (
                <div className="flex items-center gap-1 bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                  <TrendingUp className="h-3 w-3" />
                  {hotel.rating}/10
                </div>
              )}
              {hotel.freeWifi && (
                <Badge variant="secondary" className="text-xs">
                  <Wifi className="h-3 w-3 mr-1" />
                  WiFi gratuit
                </Badge>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-1" />
                Détails
              </Button>
              <Button size="sm">Réserver</Button>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  );

  const renderHotelList = (hotel) => (
    <Card key={hotel.id} className="hover:shadow-lg transition-shadow">
      <CardContent className="p-0">
        <div className="flex">
          <div className="w-64 h-48 flex-shrink-0 relative overflow-hidden">
            {hotel.images && hotel.images.length > 0 ? (
              <img 
                src={hotel.images[0]} 
                alt={hotel.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500" />
            )}
            <button className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white">
              <Heart className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 p-6">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-1">{hotel.name}</h3>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                  <MapPin className="h-3 w-3" />
                  <span>{hotel.location || hotel.address?.city}</span>
                </div>
                <div className="flex items-center gap-1 mb-3">
                  {renderStars(hotel.stars || 4)}
                  <span className="text-sm text-muted-foreground ml-2">
                    ({hotel.reviews || 0} avis)
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(hotel.lowestPrice || hotel.price)}
                </div>
                <div className="text-sm text-muted-foreground">par nuit</div>
              </div>
            </div>

            <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
              {hotel.description || "Profitez d'un séjour confortable dans cet établissement de qualité."}
            </p>

            {hotel.amenities && hotel.amenities.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {hotel.amenities.slice(0, 6).map((amenity) => {
                  const Icon = getAmenityIcon(amenity);
                  return (
                    <Badge key={amenity} variant="outline" className="text-xs flex items-center gap-1">
                      <Icon className="h-3 w-3" />
                      {amenity}
                    </Badge>
                  );
                })}
              </div>
            )}

            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                {hotel.rating && (
                  <div className="flex items-center gap-1 bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                    <TrendingUp className="h-3 w-3" />
                    {hotel.rating}/10
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Voir détails
                </Button>
                <Button size="sm">Réserver</Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-4">Trouvez votre hôtel idéal</h1>
        <p className="text-blue-100 mb-6">Des milliers d'établissements vous attendent partout dans le monde</p>
        <SearchForm type="hotel" onSearch={handleSearch} />
      </div>

      {searchQuery.destination && searchQuery.checkin && searchQuery.checkout && (
        <div className="flex gap-6">
          {/* Enhanced Filter Panel */}
          <div className={`w-80 shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
            <FilterPanel
              type="hotel"
              filters={searchQuery}
              onFilterChange={handleFilterChange}
            />
          </div>

          <div className="flex-1">
            {/* Enhanced Controls */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="md:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Filtres
                </Button>
                
                {searchResults && (
                  <div className="flex items-center gap-2">
                    <p className="text-muted-foreground">
                      {searchResults.pagination.total} hôtels trouvés
                    </p>
                    {isFetching && !isLoading && (
                      <div className="flex items-center gap-1 text-blue-600 text-sm">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Mise à jour...
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4">
                <select
                  value={searchQuery.sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="price">Prix croissant</option>
                  <option value="-price">Prix décroissant</option>
                  <option value="rating">Note croissante</option>
                  <option value="-rating">Note décroissante</option>
                  <option value="stars">Étoiles croissantes</option>
                  <option value="-stars">Étoiles décroissantes</option>
                </select>

                <div className="flex items-center border rounded-lg">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {isLoading && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            )}

            {error && (
              <div className="text-center py-8">
                <p className="text-red-500">Erreur lors de la recherche</p>
              </div>
            )}

            {searchResults && (
              <>
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {searchResults.hotels.map(renderHotelCard)}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {searchResults.hotels.map(renderHotelList)}
                  </div>
                )}

                {searchResults.pagination.pages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="flex gap-2">
                      {Array.from({ length: Math.min(searchResults.pagination.pages, 10) }, (_, i) => i + 1).map((page) => (
                        <Button
                          key={page}
                          variant={page === searchResults.pagination.page ? 'default' : 'outline'}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {searchResults && searchResults.hotels.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Aucun hôtel trouvé</h3>
                <p className="text-muted-foreground mb-4">
                  Essayez de modifier vos critères de recherche
                </p>
                <Button variant="outline" onClick={() => handleSearch({ destination: searchQuery.destination })}>
                  Réinitialiser les filtres
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {!searchQuery.destination && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <MapPin className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Commencez votre recherche</h3>
          <p className="text-muted-foreground">
            Utilisez le formulaire ci-dessus pour trouver l'hôtel parfait
          </p>
        </div>
      )}
    </div>
  );
};

export default HotelsPage;