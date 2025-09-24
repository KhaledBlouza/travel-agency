// apps/web/src/components/Sidebar.jsx
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  Home,
  Users,
  Calendar,
  MessageSquare,
  Settings,
  Package,
  BarChart3,
  Building,
  Car,
  Plane,
  ShoppingCart
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const getNavigationItems = () => {
    const baseItems = [
      { label: 'Dashboard', href: getDashboardPath(), icon: Home },
    ];

    switch (user.role) {
      case 'admin':
        return [
          ...baseItems,
          { label: 'Utilisateurs', href: '/admin/users', icon: Users },
          { label: 'Packages', href: '/admin/packages', icon: Package },
          { label: 'Rapports', href: '/admin/reports', icon: BarChart3 },
        ];
      
      case 'agent':
        return [
          ...baseItems,
          { label: 'Réservations', href: '/agent/reservations', icon: Calendar },
          { label: 'Réclamations', href: '/agent/complaints', icon: MessageSquare },
        ];
      
      case 'supplier_hotel':
        return [
          ...baseItems,
          { label: 'Mes hôtels', href: '/supplier/listings', icon: Building },
          { label: 'Inventaire', href: '/supplier/inventory', icon: ShoppingCart },
          { label: 'Réservations', href: '/supplier/reservations', icon: Calendar },
        ];
      
      case 'supplier_rental':
        return [
          ...baseItems,
          { label: 'Mes véhicules', href: '/supplier/listings', icon: Car },
          { label: 'Inventaire', href: '/supplier/inventory', icon: ShoppingCart },
          { label: 'Réservations', href: '/supplier/reservations', icon: Calendar },
        ];
      
      case 'supplier_airline':
        return [
          ...baseItems,
          { label: 'Mes vols', href: '/supplier/listings', icon: Plane },
          { label: 'Inventaire', href: '/supplier/inventory', icon: ShoppingCart },
          { label: 'Réservations', href: '/supplier/reservations', icon: Calendar },
        ];
      
      default:
        return baseItems;
    }
  };

  const getDashboardPath = () => {
    switch (user.role) {
      case 'admin': return '/admin';
      case 'agent': return '/agent';
      case 'supplier_hotel':
      case 'supplier_rental':
      case 'supplier_airline':
        return '/supplier';
      default: return '/me';
    }
  };

  const navigationItems = getNavigationItems();

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-64px)] w-64 border-r bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="p-6">
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;