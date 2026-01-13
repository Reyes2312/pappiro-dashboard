// src/components/layout/Breadcrumbs.tsx - VERSIÓN MEJORADA
import { Link, useLocation } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';

const routeNames: Record<string, string> = {
  'dashboard': 'Dashboard',
  'products': 'Gestión de Productos',
  'orders': 'Control de Pedidos',
  'users': 'Usuarios de la App',
  'operators': 'Gestión de Operadores',
  'qr-validator': 'Validación QR',
};

export function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  if (pathnames.length === 0 || (pathnames.length === 1 && pathnames[0] === 'dashboard')) {
    return null;
  }

  return (
    <nav className="flex items-center space-x-1 text-sm text-gray-600 mb-3 md:mb-4">
      <Link 
        to="/dashboard" 
        className="flex items-center text-gray-500 hover:text-gray-700 transition-colors p-1"
        title="Ir al Dashboard"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const displayName = routeNames[name] || 
          name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ');

        return (
          <div key={name} className="flex items-center">
            <ChevronRight className="h-3.5 w-3.5 text-gray-400 mx-1" />
            {isLast ? (
              <span className="font-medium text-gray-900 text-xs md:text-sm">
                {displayName}
              </span>
            ) : (
              <Link
                to={routeTo}
                className="text-gray-500 hover:text-gray-700 transition-colors text-xs md:text-sm"
              >
                {displayName}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}