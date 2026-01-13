// src/components/layout/Header.tsx
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Menu, 
  X, 
  Bell, 
  LogOut, 
  Building,
  Shield,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

interface HeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ isSidebarOpen, onToggleSidebar }: HeaderProps) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.info('Sesión cerrada correctamente');
  };

  const getRoleBadge = () => {
    if (!user) return null;
    
    if (user.role === 'admin') {
      return (
        <Badge className="bg-blue-600">
          <Shield className="h-3 w-3 mr-1" />
          Administrador
        </Badge>
      );
    }
    
    return (
      <Badge className="bg-green-600">
        <UserCheck className="h-3 w-3 mr-1" />
        Operador
      </Badge>
    );
  };

  const getRoleDescription = () => {
    if (!user) return '';
    
    return user.role === 'admin' 
      ? 'Control y gestión del sistema'
      : 'Validación QR y entregas';
  };

  return (
    <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left side */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="lg:hidden"
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <div className="flex items-center gap-3">
            {/* Tu logo Pappiro */}
            <img 
              src="/assets/logo-pappiro.webp" 
              alt="Pappiro Logo" 
              className="h-10 w-10 object-contain rounded-lg"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = document.createElement('div');
                fallback.className = 'h-10 w-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center';
                fallback.innerHTML = '<span class="text-white font-bold text-sm">P</span>';
                e.currentTarget.parentNode?.appendChild(fallback);
              }}
            />
            
            <div className="hidden sm:block">
              <h1 className="font-bold text-gray-800 flex items-center gap-2">
                Panel Administrativo Pappiro
              </h1>
              <div className="flex items-center gap-2 mt-1">
                {getRoleBadge()}
                <p className="text-xs text-gray-500">{getRoleDescription()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </Button>
          
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-gray-800">
              {user?.name || 'Usuario'}
            </p>
            <p className="text-xs text-gray-500">
              {user?.email || 'usuario@pappiro.com'}
            </p>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Salir
          </Button>
        </div>
      </div>
    </header>
  );
}