// src/app/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/dashboard/Dashboard';
import { ProductManager } from './pages/management/ProductManager';
import { OperatorManager } from './pages/management/OperatorManager';
import { OrderManager } from './pages/management/OrderManager';
import { UserManager } from './pages/management/UserManager';
import { QRValidator } from './pages/management/QRValidator';
import { DashboardLayout } from './components/layout/DashboardLayout';

// Componente de carga
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
        <p className="text-gray-600">Cargando aplicación...</p>
      </div>
    </div>
  );
}

// Componente protegido por ruta
function ProtectedRoute({ 
  children, 
  allowedRoles = ['admin', 'operator'] 
}: { 
  children: React.ReactNode; 
  allowedRoles?: ('admin' | 'operator')[] 
}) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // Verificar rol
  if (!allowedRoles.includes(user.role)) {
    // Usar toast directamente sin importar en este nivel
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

// Componente de rutas principales
function AppRoutes() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  return (
    <Routes>
      {/* Ruta pública - Login */}
      <Route path="/login" element={
        user ? <Navigate to="/dashboard" replace /> : <LoginPage />
      } />
      
      {/* Rutas protegidas */}
      <Route path="/" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        <Route path="dashboard" element={<Dashboard />} />
        
        <Route path="products" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ProductManager />
          </ProtectedRoute>
        } />
        
        <Route path="operators" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <OperatorManager />
          </ProtectedRoute>
        } />
        
        <Route path="orders" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <OrderManager />
          </ProtectedRoute>
        } />
        
        <Route path="users" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UserManager />
          </ProtectedRoute>
        } />
        
        <Route path="qr-validator" element={
          <ProtectedRoute>
            <QRValidator />
          </ProtectedRoute>
        } />
      </Route>
      
      {/* Ruta 404 */}
      <Route path="*" element={
        user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
      } />
    </Routes>
  );
}

// Componente principal
export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
        <Toaster 
          position="top-right"
          toastOptions={{
            className: 'font-sans',
            duration: 4000,
          }}
        />
      </AuthProvider>
    </Router>
  );
}