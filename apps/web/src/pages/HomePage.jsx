// apps/web/src/pages/HomePage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, MapPin, Users, Search } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const HomePage = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({
    destination: '',
    checkin: null,
    checkout: null,
    guests: 1
  });

  const handleSearch = (type) => {
    const params = new URLSearchParams();
    if (searchData.destination) params.set('destination', searchData.destination);
    if (searchData.checkin) params.set('checkin', format(searchData.checkin, 'yyyy-MM-dd'));
    if (searchData.checkout) params.set('checkout', format(searchData.checkout, 'yyyy-MM-dd'));
    params.set('guests', searchData.guests.toString());

    navigate(`/${type}?${params.toString()}`);
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Découvrez le monde avec nous
        </h1>
        <p className="text-xl mb-8 max-w-2xl mx-auto">
          Réservez vos hôtels, voitures et vols en toute simplicité. 
          Des offres exceptionnelles vous attendent.
        </p>

        {/* Search Form */}
        <Card className="max-w-4xl mx-auto">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Destination"
                  value={searchData.destination}
                  onChange={(e) => setSearchData(prev => ({ ...prev, destination: e.target.value }))}
                  className="pl-10"
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {searchData.checkin ? format(searchData.checkin, 'dd MMM', { locale: fr }) : 'Arrivée'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={searchData.checkin}
                    onSelect={(date) => setSearchData(prev => ({ ...prev, checkin: date }))}
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {searchData.checkout ? format(searchData.checkout, 'dd MMM', { locale: fr }) : 'Départ'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={searchData.checkout}
                    onSelect={(date) => setSearchData(prev => ({ ...prev, checkout: date }))}
                    disabled={(date) => date < searchData.checkin || date < new Date()}
                  />
                </PopoverContent>
              </Popover>

              <div className="relative">
                <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  min="1"
                  max="10"
                  placeholder="Voyageurs"
                  value={searchData.guests}
                  onChange={(e) => setSearchData(prev => ({ ...prev, guests: parseInt(e.target.value) || 1 }))}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <Button onClick={() => handleSearch('hotels')} className="w-full">
                <Search className="mr-2 h-4 w-4" />
                Rechercher des hôtels
              </Button>
              <Button onClick={() => handleSearch('cars')} variant="outline" className="w-full">
                <Search className="mr-2 h-4 w-4" />
                Louer une voiture
              </Button>
              <Button onClick={() => handleSearch('flights')} variant="outline" className="w-full">
                <Search className="mr-2 h-4 w-4" />
                Réserver un vol
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Pourquoi nous choisir ?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Recherche simple</h3>
              <p className="text-muted-foreground">
                Trouvez facilement l'hôtel, la voiture ou le vol qui vous convient
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Service client</h3>
              <p className="text-muted-foreground">
                Une équipe dédiée pour vous accompagner à chaque étape
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Destinations variées</h3>
              <p className="text-muted-foreground">
                Un large choix de destinations pour tous vos voyages
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Popular Packages */}
      <section className="py-16 bg-muted/20 rounded-lg">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Packages populaires</h2>
          <p className="text-muted-foreground">
            Découvrez nos offres spéciales combinant plusieurs services
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

          <Card className="overflow-hidden">
            <div className="h-48 bg-gradient-to-r from-green-400 to-blue-500"></div>
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-2">Découverte Provence</h3>
              <p className="text-muted-foreground mb-4">Vol + Voiture + Hôtel</p>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold">890 TND</span>
                  <span className="text-sm text-muted-foreground line-through ml-2">1050 TND</span>
                </div>
                <Button>Voir détails</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="h-48 bg-gradient-to-r from-purple-400 to-pink-500"></div>
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-2">City Break Istanbul</h3>
              <p className="text-muted-foreground mb-4">Vol + Hôtel 4 nuits</p>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold">720 TND</span>
                  <span className="text-sm text-muted-foreground line-through ml-2">850 TND</span>
                </div>
                <Button>Voir détails</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-8">
          <Button variant="outline" asChild>
            <a href="/packages">Voir tous les packages</a>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;