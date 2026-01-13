// src/pages/dashboard/Dashboard.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { 
  ShoppingCart, Users, TrendingUp, Package, 
  AlertTriangle, DollarSign, GraduationCap, BookOpen,
  BarChart3, PieChart as PieChartIcon, Shield, Building,
  Clock, CheckCircle, Truck, Package2
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { dashboardMetrics, mockProducts, mockOrders } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

export function Dashboard() {
  const metrics = dashboardMetrics;
  const { user } = useAuth();
  
  // Datos para gráficos
  const usersByRoleData = [
    { name: 'Estudiantes', value: metrics.usersByRole.students, color: '#3b82f6', icon: GraduationCap },
    { name: 'Profesores', value: metrics.usersByRole.teachers, color: '#8b5cf6', icon: BookOpen },
  ];

  // Ventas por categoría
  const salesByCategory = mockOrders.reduce((acc, order) => {
    order.items.forEach(item => {
      const category = item.product.category;
      acc[category] = (acc[category] || 0) + (item.product.price * item.quantity);
    });
    return acc;
  }, {} as Record<string, number>);

  const categoryData = Object.entries(salesByCategory).map(([category, total]) => ({
    category: category.charAt(0).toUpperCase() + category.slice(1),
    total,
    fill: {
      'cuadernos': '#3b82f6',
      'lápices': '#10b981',
      'calculadoras': '#8b5cf6',
      'mochilas': '#ec4899',
      'libros': '#f59e0b',
      'material de arte': '#f97316',
    }[category] || '#94a3b8'
  }));

  // Pedidos recientes
  const recentOrders = [...mockOrders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Inventario crítico
  const criticalInventory = mockProducts
    .filter(p => p.stock < 20)
    .slice(0, 5);

  // Métricas rápidas
  const quickStats = [
    {
      title: 'Usuarios Activos',
      value: metrics.totalUsers,
      change: '+12%',
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      description: 'Estudiantes y profesores'
    },
    {
      title: 'Ingresos Mensuales',
      value: `$${(metrics.totalSales / 1000).toFixed(1)}k`,
      change: '+15.3%',
      icon: DollarSign,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50',
      description: 'Ventas del mes actual'
    },
    {
      title: 'Pedidos Pendientes',
      value: metrics.pendingOrders,
      change: `${((metrics.pendingOrders / metrics.totalOrders) * 100).toFixed(0)}%`,
      icon: ShoppingCart,
      color: 'text-amber-500',
      bgColor: 'bg-amber-50',
      description: 'Por procesar'
    },
    {
      title: 'Alerta Stock',
      value: metrics.lowStockProducts,
      change: 'Reabastecer',
      icon: AlertTriangle,
      color: 'text-rose-500',
      bgColor: 'bg-rose-50',
      description: 'Productos con stock bajo'
    }
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Panel de Control
          </h1>
          <p className="text-gray-600 mt-1">
            Bienvenido, {user?.name}. Aquí está el resumen de tu negocio.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${user?.avatarColor} text-white font-semibold`}>
            {user?.name.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-gray-900">{user?.name}</p>
            <p className="text-sm text-gray-500">
              {user?.role === 'admin' ? 'Administrador' : 'Operador'}
            </p>
          </div>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-gray-700">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
                  </div>
                  <Badge 
                    className={
                      stat.title.includes('Alerta') 
                        ? 'bg-rose-100 text-rose-700 hover:bg-rose-100'
                        : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                    }
                    variant="outline"
                  >
                    {stat.change}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución de usuarios */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              Distribución de Usuarios
            </CardTitle>
            <CardDescription>
              Proporción entre estudiantes y profesores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={usersByRoleData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {usersByRoleData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value} usuarios`, 'Cantidad']}
                    contentStyle={{ 
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {usersByRoleData.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <Icon className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">{item.name}</span>
                    <span className="font-medium">{item.value}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Ventas por categoría */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-emerald-500" />
              Ventas por Categoría
            </CardTitle>
            <CardDescription>
              Distribución de ingresos del mes actual
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis 
                    dataKey="category" 
                    angle={-45} 
                    textAnchor="end" 
                    height={50}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    tickFormatter={(value) => `$${value}`}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value) => [`$${value}`, 'Ventas']}
                    labelFormatter={(label) => `Categoría: ${label}`}
                    contentStyle={{ 
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb'
                    }}
                  />
                  <Bar 
                    dataKey="total" 
                    radius={[6, 6, 0, 0]}
                    name="Ventas"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tablas informativas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pedidos recientes */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-amber-500" />
                  Pedidos Recientes
                </CardTitle>
                <CardDescription>
                  Últimos pedidos realizados
                </CardDescription>
              </div>
              <Button variant="outline" size="sm">
                Ver todos
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/50">
                    <TableHead className="font-medium">Cliente</TableHead>
                    <TableHead className="font-medium">Fecha</TableHead>
                    <TableHead className="font-medium">Estado</TableHead>
                    <TableHead className="font-medium text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-gray-50/50 transition-colors">
                      <TableCell>
                        <div>
                          <p className="font-medium">{order.user.name}</p>
                          <p className="text-sm text-gray-500">
                            {order.user.role === 'student' ? 'Estudiante' : 'Profesor'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(order.createdAt).toLocaleDateString('es-MX', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={
                            order.status === 'picked-up' 
                              ? 'border-green-200 bg-green-50 text-green-700'
                              : order.status === 'ready'
                              ? 'border-blue-200 bg-blue-50 text-blue-700'
                              : order.status === 'processing'
                              ? 'border-amber-200 bg-amber-50 text-amber-700'
                              : 'border-gray-200 bg-gray-50 text-gray-700'
                          }
                        >
                          {order.status === 'picked-up' ? 'Entregado' :
                           order.status === 'ready' ? 'Listo' :
                           order.status === 'processing' ? 'Procesando' : 'Pendiente'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ${order.total.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Inventario crítico */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Package2 className="h-5 w-5 text-rose-500" />
                  Inventario Crítico
                </CardTitle>
                <CardDescription>
                  Productos que necesitan reabastecimiento
                </CardDescription>
              </div>
              <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">
                {criticalInventory.length} productos
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3">
              {criticalInventory.map((product) => (
                <div 
                  key={product.id} 
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                      <Package className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500 capitalize">
                        {product.category} • Código: {product.id}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${
                      product.stock < 5 ? 'text-rose-600' :
                      product.stock < 10 ? 'text-amber-600' : 'text-gray-600'
                    }`}>
                      {product.stock} unidades
                    </div>
                    <div className="text-xs text-gray-500">
                      ${product.price.toFixed(2)} c/u
                    </div>
                  </div>
                </div>
              ))}
              
              {criticalInventory.length === 0 && (
                <div className="text-center py-8">
                  <div className="h-12 w-12 mx-auto mb-3 rounded-full bg-emerald-100 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-emerald-600" />
                  </div>
                  <p className="font-medium text-gray-900">Inventario en niveles óptimos</p>
                  <p className="text-gray-500 text-sm mt-1">
                    Todos los productos tienen stock suficiente
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer informativo */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 border">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <Building className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Pappiro Administración</h3>
              <p className="text-sm text-gray-600">
                Gestión integral de papelería educativa
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="text-center">
              <div className="font-bold text-gray-900">{metrics.totalUsers}</div>
              <div className="text-gray-500">Usuarios</div>
            </div>
            <div className="h-6 w-px bg-gray-300"></div>
            <div className="text-center">
              <div className="font-bold text-gray-900">{metrics.totalOrders}</div>
              <div className="text-gray-500">Pedidos</div>
            </div>
            <div className="h-6 w-px bg-gray-300"></div>
            <div className="text-center">
              <div className="font-bold text-gray-900">{criticalInventory.length}</div>
              <div className="text-gray-500">Alertas</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}