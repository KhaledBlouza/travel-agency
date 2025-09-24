// apps/web/src/pages/FlightsPage.jsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import SearchForm from '@/components/SearchForm';
import FlightCard from '@/components/FlightCard';
import FilterPanel from '@/components/FilterPanel';
import { searchFlights } from '@/services/search';
import { Button } from '@/components/ui/button';
import { Loader2, SlidersHorizontal } from 'lucide-react';

const FlightsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const searchQuery = {
    from: searchParams.get('from') || '',
    to: searchParams.get('to') || '',
    departure: searchParams.get('departure') || '',
    returnDate: searchParams.get('returnDate') || '',
    passengers: parseInt(searchParams.get('passengers')) || 1,
    classCode: searchParams.get('classCode') || 'Y',
    page: parseInt(searchParams.get('page')) || 1,
    limit: 20
  };

  const {
    data: searchResults,
    isLoading,
    error
  } = useQuery({
    queryKey: ['flights', searchQuery],
    queryFn: () => searchFlights(searchQuery),
    enabled: !!searchQuery.from && !!searchQuery.to && !!searchQuery.departure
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
        <h1 className="text-2xl font-bold mb-4">Recherche de vols</h1>
        <SearchForm type="flight" onSearch={handleSearch} />
      </div>

      {searchQuery.from && searchQuery.to && searchQuery.departure && (
        <div className="flex gap-6">
          <div className={`w-80 shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
            <FilterPanel
              type="flight"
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
                <p className="text-muted-foreground">
                  {searchResults.pagination.total} vols trouvés
                </p>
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
                  {searchResults.flights.map((flight) => (
                    <FlightCard key={flight.id} flight={flight} searchParams={searchQuery} />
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

            {searchResults && searchResults.flights.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Aucun vol trouvé pour vos critères</p>
              </div>
            )}
          </div>
        </div>
      )}

      {(!searchQuery.from || !searchQuery.to || !searchQuery.departure) && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Utilisez le formulaire ci-dessus pour rechercher des vols</p>
        </div>
      )}
    </div>
  );
};

export default FlightsPage;