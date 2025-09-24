// apps/web/src/components/SearchForm.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, MapPin, Users } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const SearchForm = ({ type = 'hotel', onSearch }) => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({
    destination: '',
    checkin: null,
    checkout: null,
    guests: 1,
    from: '',
    to: '',
    departure: null,
    returnDate: null,
    passengers: 1,
    classCode: 'Y',
    pickup: '',
    dropoff: '',
    pickupDate: null,
    dropoffDate: null
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const params = new URLSearchParams();
    
    if (type === 'hotel') {
      if (searchData.destination) params.set('destination', searchData.destination);
      if (searchData.checkin) params.set('checkin', format(searchData.checkin, 'yyyy-MM-dd'));
      if (searchData.checkout) params.set('checkout', format(searchData.checkout, 'yyyy-MM-dd'));
      params.set('guests', searchData.guests.toString());
    } else if (type === 'flight') {
      if (searchData.from) params.set('from', searchData.from);
      if (searchData.to) params.set('to', searchData.to);
      if (searchData.departure) params.set('departure', format(searchData.departure, 'yyyy-MM-dd'));
      if (searchData.returnDate) params.set('returnDate', format(searchData.returnDate, 'yyyy-MM-dd'));
      params.set('passengers', searchData.passengers.toString());
      params.set('classCode', searchData.classCode);
    } else if (type === 'car') {
      if (searchData.pickup) params.set('pickup', searchData.pickup);
      if (searchData.dropoff) params.set('dropoff', searchData.dropoff);
      if (searchData.pickupDate) params.set('pickupDate', format(searchData.pickupDate, 'yyyy-MM-dd'));
      if (searchData.dropoffDate) params.set('dropoffDate', format(searchData.dropoffDate, 'yyyy-MM-dd'));
    }

    if (onSearch) {
      onSearch(Object.fromEntries(params));
    } else {
      navigate(`/${type}s?${params.toString()}`);
    }
  };

  const renderHotelForm = () => (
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
  );

  const renderFlightForm = () => (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      <Input
        placeholder="De (ex: TUN)"
        value={searchData.from}
        onChange={(e) => setSearchData(prev => ({ ...prev, from: e.target.value.toUpperCase() }))}
        maxLength={3}
      />
      
      <Input
        placeholder="Vers (ex: CDG)"
        value={searchData.to}
        onChange={(e) => setSearchData(prev => ({ ...prev, to: e.target.value.toUpperCase() }))}
        maxLength={3}
      />

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-start text-left font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {searchData.departure ? format(searchData.departure, 'dd MMM', { locale: fr }) : 'Départ'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={searchData.departure}
            onSelect={(date) => setSearchData(prev => ({ ...prev, departure: date }))}
            disabled={(date) => date < new Date()}
          />
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-start text-left font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {searchData.returnDate ? format(searchData.returnDate, 'dd MMM', { locale: fr }) : 'Retour (opt.)'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={searchData.returnDate}
            onSelect={(date) => setSearchData(prev => ({ ...prev, returnDate: date }))}
            disabled={(date) => date < searchData.departure}
          />
        </PopoverContent>
      </Popover>

      <div className="relative">
        <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          type="number"
          min="1"
          max="9"
          placeholder="Passagers"
          value={searchData.passengers}
          onChange={(e) => setSearchData(prev => ({ ...prev, passengers: parseInt(e.target.value) || 1 }))}
          className="pl-10"
        />
      </div>
    </div>
  );

  const renderCarForm = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="relative">
        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Lieu de prise en charge"
          value={searchData.pickup}
          onChange={(e) => setSearchData(prev => ({ ...prev, pickup: e.target.value }))}
          className="pl-10"
        />
      </div>

      <div className="relative">
        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Lieu de retour"
          value={searchData.dropoff}
          onChange={(e) => setSearchData(prev => ({ ...prev, dropoff: e.target.value }))}
          className="pl-10"
        />
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-start text-left font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {searchData.pickupDate ? format(searchData.pickupDate, 'dd MMM', { locale: fr }) : 'Prise en charge'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={searchData.pickupDate}
            onSelect={(date) => setSearchData(prev => ({ ...prev, pickupDate: date }))}
            disabled={(date) => date < new Date()}
          />
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-start text-left font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {searchData.dropoffDate ? format(searchData.dropoffDate, 'dd MMM', { locale: fr }) : 'Retour'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={searchData.dropoffDate}
            onSelect={(date) => setSearchData(prev => ({ ...prev, dropoffDate: date }))}
            disabled={(date) => date < searchData.pickupDate}
          />
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'hotel' && renderHotelForm()}
          {type === 'flight' && renderFlightForm()}
          {type === 'car' && renderCarForm()}

          <Button type="submit" className="w-full">
            Rechercher
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default SearchForm;