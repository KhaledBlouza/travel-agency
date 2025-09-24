// apps/web/src/pages/PackagesPage.jsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import PackageCard from '@/components/PackageCard';
import { searchPackages } from '@/services/search';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Search, MapPin, Calendar } from 'lucide-react';

const PackagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchForm, setSearchForm] = useState({
    destination: searchParams.get('destination') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || ''
  });

  const searchQuery = {
    destination: searchParams.get('destination') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    type: searchParams.get('type') || '',
    page: parseInt(searchParams.get('page')) || 1,
    limit: 20
  };

  const {
    data: searchResults,
    isLoading,
    error
  } = useQuery({
    queryKey: ['packages', searchQuery],
    queryFn: () => searchPackages(searchQuery)
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const newSearchParams = new URLSearchParams();
    Object.entries(searchForm).forEach(([key, value]) => {
      if (value) {
        newSearchParams.set(key, value);
      }
    });
    setSearchParams(newSearchParams);
  };

  const handlePageChange = (page) => {
    const current = Object.fromEntries(searchParams);
    const newSearchParams = new URLSearchParams();
    Object.entries({ ...current, page }).forEach(([key, value]) => {
      if (value) {
        newSearchParams.set(key, value.toString());
      }
    });
    setSearchParams(newSearchParams);
  };

  return (
    <div className="space-y-6">
      <div className="bg-muted/20 rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Packages voyage</h1>
        <p className="text-muted-foreground mb-6">
          Découvrez nos offres spéciales combinant plusieurs services avec des tarifs avantageux
        </p>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Destination"
                    value={searchForm.destination}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, destination: e.target.value }))}
                    className="pl-10"
                  />
                </div>

                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    placeholder="Date de début"
                    value={searchForm.startDate}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, startDate: e.target.value }))}
                    className="pl-10"
                  />
                </div>

                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    placeholder="Date de fin"
                    value={searchForm.endDate}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, endDate: e.target.value }))}
                    className="pl-10"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full">
                <Search className="h-4 w-4 mr-2" />
                Rechercher des packages
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div>
        {searchResults && (
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">
              {searchResults.pagination.total} package(s) trouvé(s)
            </h2>
          </div>
        )}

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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.packages.map((packageItem) => (
                <PackageCard key={packageItem.id} package={packageItem} />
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

        {searchResults && searchResults.packages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Aucun package trouvé pour vos critères</p>
          </div>
        )}

        {!searchResults && !isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Placeholder packages */}
            <Card className="overflow-hidden">
              <div className="h-48 bg-gradient-to-r from-orange-400 to-red-500"></div>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2">Weekend Paris</h3>
                <p className="text-muted-foreground mb-4">Vol + Hôtel 3 nuits</p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold">552 TND</span>
                    <span className="text-sm text-muted-foreground line-through ml-2">650 TND</span>
                  </div>
                  <Button>Voir détails</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default PackagesPage;