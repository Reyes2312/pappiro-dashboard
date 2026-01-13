// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { toast } from 'sonner';

export type UserRole = 'admin' | 'operator';

interface User {
  email: string;
  role: UserRole;
  name: string;
  avatarColor?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Colores de avatar por rol
const getAvatarColor = (role: UserRole): string => {
  return role === 'admin' ? 'bg-gradient-to-br from-blue-500 to-indigo-600' 
                         : 'bg-gradient-to-br from-emerald-500 to-green-600';
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('pappiro_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        return {
          ...parsed,
          avatarColor: getAvatarColor(parsed.role)
        };
      }
      return null;
    } catch {
      return null;
    }
  });
  
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    try {
      // Simulación de API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Validaciones
      if (!email || !password) {
        throw new Error('Por favor ingresa tus credenciales');
      }
      
      if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
      }
      
      // Validación de dominio
      if (!email.toLowerCase().endsWith('@pappiro.com')) {
        throw new Error('Solo se permiten correos institucionales @pappiro.com');
      }
      
      // Determinar rol
      const userName = email.split('@')[0];
      const isAdmin = userName.toLowerCase().includes('admin') || 
                     userName.toLowerCase().startsWith('admin');
      const role: UserRole = isAdmin ? 'admin' : 'operator';
      
      // Crear usuario
      const userData: User = {
        email,
        role,
        name: userName.charAt(0).toUpperCase() + userName.slice(1),
        avatarColor: getAvatarColor(role)
      };
      
      // Guardar
      setUser(userData);
      localStorage.setItem('pappiro_user', JSON.stringify(userData));
      
      // Mensaje personalizado
      const roleName = role === 'admin' ? 'Administrador' : 'Operador';
      toast.success(`¡Bienvenido, ${userData.name}!`, {
        description: `Acceso como ${roleName}`,
      });
      
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al iniciar sesión';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pappiro_user');
    toast.info('Sesión cerrada', {
      description: 'Has cerrado sesión correctamente',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}