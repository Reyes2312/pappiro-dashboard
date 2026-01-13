// src/components/layout/Sidebar.tsx - VERSIÓN CORREGIDA
import { NavLink } from 'react-router-dom';
import { Badge } from '../ui/badge';
import { 
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  UserCheck,
  QrCode,
  Shield,
  UserCog,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useRef } from 'react';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
  description: string;
  roles: ('admin' | 'operator')[];
  badge?: string;
}

interface SidebarProps {
  isOpen: boolean;
  menuItems: MenuItem[];
  onClose: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  UserCheck,
  QrCode,
  Shield,
  UserCog,
  BarChart3,
};

// Función cn local mejorada
function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function Sidebar({ isOpen, menuItems, onClose }: SidebarProps) {
  const { user } = useAuth();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Efecto para manejar el scroll del sidebar
  useEffect(() => {
    const handleScroll = (e: WheelEvent) => {
      const sidebar = sidebarRef.current;
      if (!sidebar) return;

      // Solo manejar scroll vertical dentro del sidebar
      if (sidebar.contains(e.target as Node)) {
        e.preventDefault();
        sidebar.scrollTop += e.deltaY;
      }
    };

    document.addEventListener('wheel', handleScroll, { passive: false });
    
    return () => {
      document.removeEventListener('wheel', handleScroll);
    };
  }, []);

  return (
    <aside
      className={cn(
        'fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r transition-transform duration-300 ease-in-out',
        'shadow-lg lg:shadow-none lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}
      ref={sidebarRef}
    >
      <div className="h-full flex flex-col">
        {/* Encabezado del sidebar (si es necesario) */}
        <div className="lg:hidden p-4 border-b bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <span className="font-semibold text-gray-800">Panel Pappiro</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-gray-100"
            >
              <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Contenedor principal del sidebar con scroll */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <nav className="p-3 space-y-1 mt-16 lg:mt-0 flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 180px)' }}>
            {menuItems
              .filter(item => item.roles.includes(user?.role || 'admin'))
              .map((item) => {
                const Icon = iconMap[item.icon] || LayoutDashboard;
                
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    end={item.path === '/dashboard'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group',
                        'text-sm font-medium',
                        isActive
                          ? 'bg-blue-50 text-blue-700 border-l-3 border-l-blue-600'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span>{item.label}</span>
                        {item.badge && (
                          <Badge 
                            variant="outline" 
                            className="text-[10px] h-5 px-1.5 py-0 border-blue-200 bg-blue-50 text-blue-700"
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {item.description}
                      </div>
                    </div>
                  </NavLink>
                );
              })}
          </nav>

          {/* Información del sistema - MEJORADA */}
          <div className="p-3 border-t bg-gradient-to-r from-gray-50 to-blue-50/50 mt-auto">
            <div className="text-xs">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="h-3 w-3 text-gray-600" />
                <span className="font-medium text-gray-700">
                  {user?.role === 'admin' ? 'Acceso Administrativo' : 'Acceso Operador'}
                </span>
              </div>
              
              <div className="p-2 bg-white/80 rounded border border-gray-200">
                <p className="text-[10px] text-gray-500 font-medium mb-1">
                  SRS IEEE-830 Compliant
                </p>
                <p className="text-[9px] text-gray-500">
                  {user?.role === 'admin' 
                    ? 'Dashboard RF-7 • CRUD Completo'
                    : 'Validación QR RF-6.2'
                  }
                </p>
                <div className="mt-1 pt-1 border-t border-gray-100">
                  <p className="text-[9px] text-gray-400">
                    Pappiro V1.0 • {new Date().toLocaleDateString('es-MX', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}