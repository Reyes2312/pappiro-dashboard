// src/app/components/layout/DashboardLayout.tsx
import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Breadcrumbs } from './Breadcrumbs';
import { useAuth } from '../../context/AuthContext';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
  description: string;
  roles: ('admin' | 'operator')[];
}

export function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    // Estado inicial basado en tamaño de pantalla
    return window.innerWidth >= 1024;
  });
  
  const { user } = useAuth();

  useEffect(() => {
    const handleResize = () => {
      const isLargeScreen = window.innerWidth >= 1024;
      
      if (isLargeScreen) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getMenuItems = (): MenuItem[] => {
    const baseItems = [
      { 
        path: '/dashboard', 
        label: 'Dashboard', 
        icon: 'LayoutDashboard',
        description: 'Resumen y métricas',
        roles: ['admin', 'operator'],
      },
      { 
        path: '/qr-validator', 
        label: 'Validación QR', 
        icon: 'QrCode',
        description: 'Escanear códigos QR',
        roles: ['admin', 'operator'],
      },
    ];

    if (user?.role === 'admin') {
      return [
        ...baseItems,
        { 
          path: '/products', 
          label: 'Productos', 
          icon: 'Package',
          description: 'Gestionar inventario',
          roles: ['admin'],
        },
        { 
          path: '/orders', 
          label: 'Pedidos', 
          icon: 'ShoppingCart',
          description: 'Ver y gestionar pedidos',
          roles: ['admin'],
        },
        { 
          path: '/users', 
          label: 'Usuarios', 
          icon: 'Users',
          description: 'Gestionar usuarios app',
          roles: ['admin'],
        },
        { 
          path: '/operators', 
          label: 'Operadores', 
          icon: 'UserCheck',
          description: 'Gestionar operadores',
          roles: ['admin'],
        },
      ];
    }

    return baseItems;
  };

  const handleToggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />
      
      <div className="flex relative">
        <Sidebar 
          isOpen={isSidebarOpen}
          menuItems={getMenuItems()}
          onClose={() => setIsSidebarOpen(false)}
        />
        
        <main className={`
          flex-1 p-4 md:p-6 transition-all duration-300 min-w-0
          ${isSidebarOpen ? 'lg:ml-64' : ''}
          h-[calc(100vh-64px)] overflow-y-auto
        `}>
          <div className="max-w-7xl mx-auto">
            <Breadcrumbs />
            <div className="mt-4">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}