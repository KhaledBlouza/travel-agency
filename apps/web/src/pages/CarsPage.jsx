// apps/web/src/pages/CarsPage.jsx - Enhanced version
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import SearchForm from '@/components/SearchForm';
import CarCard from '@/components/CarCard';
import FilterPanel from '@/components/FilterPanel';
import { searchCars } from '@/services/search';
import { Button } from '@/components/ui/button';
import { Loader2, SlidersHorizontal } from 'lucide-react';
import { criticalQueryConfig } from '@/config/queryConfig';

const CarsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const searchQuery = {
    pickup: searchParams.get('pickup') || '',
    dropoff: searchParams.get('dropoff') || '',
    pickupDate: searchParams.get('pickupDate') || '',
    dropoffDate: searchParams.get('dropoffDate') || '',
    page: parseInt(searchParams.get('page')) || 1,
    limit: 20,
    category: searchParams.get('category') || undefined,
    transmission: searchParams.get('transmission') || undefined,
    fuel: searchParams.get('fuel') || undefined,
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')) : undefined
  };

  const {
    data: searchResults,
    isLoading,
    error,
    isFetching // Add this to show background loading
  } = useQuery({
    queryKey: ['cars', searchQuery],
    queryFn: () => searchCars(searchQuery),
    enabled: !!searchQuery.pickup && !!searchQuery.pickupDate && !!searchQuery.dropoffDate,
    ...criticalQueryConfig // Real-time updates for search results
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

  return (
    <div className="space-y-6">
      <div className="bg-muted/20 rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Location de voitures</h1>
        <SearchForm type="car" onSearch={handleSearch} />
      </div>

      {searchQuery.pickup && searchQuery.pickupDate && (
        <div className="flex gap-6">
          <div className={`w-80 shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
            <FilterPanel
              type="car"
              filters={searchQuery}
              onFilterChange={handleFilterChange}
            />
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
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
                    {searchResults.pagination.total} véhicules trouvés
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

            {isLoading && (
              <div className="flex justify-center py-8">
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
                <div className="grid gap-4">
                  {searchResults.rentals.map((rental) => (
                    <CarCard key={rental.id} rental={rental} searchParams={searchQuery} />
                  ))}
                </div>

                {searchResults.pagination.pages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="flex gap-2">
                      {Array.from({ length: searchResults.pagination.pages }, (_, i) => i + 1).map((page) => (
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

            {searchResults && searchResults.rentals.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Aucun véhicule trouvé pour vos critères</p>
              </div>
            )}
          </div>
        </div>
      )}

      {!searchQuery.pickup && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Utilisez le formulaire ci-dessus pour rechercher des véhicules</p>
        </div>
      )}
    </div>
  );
};

export default CarsPage;