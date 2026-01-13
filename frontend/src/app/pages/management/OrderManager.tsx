import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Search, QrCode, Eye, CheckCircle, XCircle, Clock, Package, User, DollarSign } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Order } from '../../types';
import { mockOrders } from '../../data/mockData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { toast } from 'sonner';

export function OrderManager() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const getStatusBadge = (status: Order['status']) => {
    const badges = {
      pending: <Badge className="bg-yellow-500">Pendiente</Badge>,
      processing: <Badge className="bg-blue-500">Procesando</Badge>,
      ready: <Badge className="bg-green-500">Listo para Recoger</Badge>,
      'picked-up': <Badge className="bg-gray-500">Entregado</Badge>,
      cancelled: <Badge variant="destructive">Cancelado</Badge>,
    };
    return badges[status];
  };

  const getPaymentStatusBadge = (status: Order['paymentStatus']) => {
    const badges = {
      pending: <Badge variant="outline" className="text-yellow-600 border-yellow-300">Pago Pendiente</Badge>,
      completed: <Badge variant="outline" className="text-green-600 border-green-300">Pagado</Badge>,
      failed: <Badge variant="outline" className="text-red-600 border-red-300">Pago Fallido</Badge>,
    };
    return badges[status];
  };

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
    
    const order = orders.find(o => o.id === orderId);
    if (order) {
      toast.success(`Pedido ${orderId} actualizado a: ${newStatus === 'processing' ? 'Procesando' : 'Listo para recoger'}`);
    }
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders(orders.map(order =>
      order.id === orderId ? { ...order, status: 'cancelled' } : order
    ));
    toast.success(`Pedido ${orderId} cancelado`);
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          order.user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeOrders = orders.filter(o => !['picked-up', 'cancelled'].includes(o.status));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Gestión de Pedidos</h2>
          <p className="text-muted-foreground">
            Administra pedidos desde la app móvil (solo hasta estado "Listo")
          </p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Pedidos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.filter(o => o.status === 'pending').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Procesando</CardTitle>
            <Package className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.filter(o => o.status === 'processing').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Listos</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.filter(o => o.status === 'ready').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por ID de pedido o nombre de cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los Estados</SelectItem>
            <SelectItem value="pending">Pendiente</SelectItem>
            <SelectItem value="processing">Procesando</SelectItem>
            <SelectItem value="ready">Listo</SelectItem>
            <SelectItem value="picked-up">Entregado</SelectItem>
            <SelectItem value="cancelled">Cancelado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de pedidos - Tabla mejorada */}
      <Card>
        <CardHeader>
          <CardTitle>Pedidos Activos</CardTitle>
          <CardDescription>
            {activeOrders.length} pedidos pendientes de entrega
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Pedido</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Productos</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Pago</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-muted/50">
                    <TableCell className="font-mono text-sm font-medium">
                      {order.id}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{order.user.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {order.user.role === 'student' ? 'Estudiante' : 'Profesor'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {order.items.length} producto{order.items.length !== 1 ? 's' : ''}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {order.items.map(item => item.product.name).join(', ')}
                      </div>
                    </TableCell>
                    <TableCell className="font-bold">
                      ${order.total.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell>
                      {getPaymentStatusBadge(order.paymentStatus)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {/* Ver QR */}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedOrder(order)}
                            >
                              <QrCode className="h-3 w-3" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Código QR - Pedido {order.id}</DialogTitle>
                              <DialogDescription>
                                Este código será escaneado por el operador para confirmar entrega
                              </DialogDescription>
                            </DialogHeader>
                            <div className="flex flex-col items-center justify-center py-4">
                              <QRCodeSVG value={order.qrCode} size={200} />
                              <p className="mt-4 font-mono text-sm bg-muted p-2 rounded">
                                {order.qrCode}
                              </p>
                            </div>
                            <div className="text-sm space-y-2">
                              <div className="flex justify-between">
                                <span className="font-medium">Cliente:</span>
                                <span>{order.user.name}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="font-medium">Total:</span>
                                <span className="font-bold">${order.total.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="font-medium">Estado:</span>
                                <span>{order.status === 'ready' ? 'Listo para recoger' : order.status}</span>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        {/* Cambiar estado según SRS: Solo hasta "ready" */}
                        {order.status === 'pending' && (
                          <Button
                            size="sm"
                            onClick={() => updateOrderStatus(order.id, 'processing')}
                          >
                            <Clock className="mr-1 h-3 w-3" />
                            Procesar
                          </Button>
                        )}

                        {order.status === 'processing' && (
                          <Button
                            size="sm"
                            onClick={() => updateOrderStatus(order.id, 'ready')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Marcar Listo
                          </Button>
                        )}

                        {/* NO hay botón para "Entregar" porque eso lo hace QRValidator */}

                        {/* Cancelar solo si no está entregado o cancelado */}
                        {!['picked-up', 'cancelled', 'ready'].includes(order.status) && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleCancelOrder(order.id)}
                          >
                            <XCircle className="mr-1 h-3 w-3" />
                            Cancelar
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No se encontraron pedidos</p>
              <p className="text-sm text-muted-foreground mt-1">
                Ajuste los filtros de búsqueda
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Información SRS */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Package className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold">Gestión de Pedidos - Flujo Web</h4>
              <p className="text-sm text-muted-foreground">
                En la plataforma web, los administradores pueden gestionar pedidos hasta el estado "Listo para recoger".
                La entrega final (marcar como "Entregado") se realiza desde el módulo QRValidator por operadores.
              </p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                <li>• <strong>Pendiente → Procesando:</strong> Preparación del pedido</li>
                <li>• <strong>Procesando → Listo:</strong> Pedido listo para recoger</li>
                <li>• <strong>Listo → Entregado:</strong> Solo vía QRValidator (operadores)</li>
                <li>• <strong>Cancelación:</strong> Solo en estados Pendiente/Procesando</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}