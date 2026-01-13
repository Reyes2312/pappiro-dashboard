// src/app/pages/management/QRValidator.tsx - VERSIÓN CORREGIDA
import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Label } from '../../components/ui/label';
import { 
  QrCode, Camera, CheckCircle, XCircle, Search,
  Package, User, DollarSign, Calendar, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

// Datos de ejemplo (temporal)
const mockOrders = [
  {
    id: 'ORD-001',
    qrCode: 'PAPPIRO-ORD001-2024-ABC123',
    user: { name: 'Juan Pérez', email: 'juan@estudiante.com' },
    status: 'ready',
    total: 245.50,
    createdAt: new Date(),
    items: [
      { product: { name: 'Cuaderno Profesional', price: 85.00 }, quantity: 2 },
      { product: { name: 'Lápices Técnicos', price: 25.50 }, quantity: 3 }
    ]
  },
  {
    id: 'ORD-002',
    qrCode: 'PAPPIRO-ORD002-2024-DEF456',
    user: { name: 'María García', email: 'maria@profesor.com' },
    status: 'processing',
    total: 189.75,
    createdAt: new Date(),
    items: [
      { product: { name: 'Calculadora Científica', price: 150.00 }, quantity: 1 },
      { product: { name: 'Borradores', price: 13.25 }, quantity: 3 }
    ]
  }
];

export function QRValidator() {
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>('manual');
  const [qrCode, setQrCode] = useState('');
  const [scannedOrder, setScannedOrder] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);

  // Simular escaneo de QR
  const handleScan = () => {
    if (!qrCode.trim()) {
      toast.error('Ingrese un código QR');
      return;
    }

    setIsValidating(true);
    
    // Simular tiempo de validación
    setTimeout(() => {
      const order = mockOrders.find(o => o.qrCode === qrCode);
      
      if (order) {
        setScannedOrder(order);
        toast.success('QR válido encontrado');
      } else {
        setScannedOrder(null);
        toast.error('Código QR no válido');
      }
      
      setIsValidating(false);
    }, 1000);
  };

  const handleValidatePickup = () => {
    if (!scannedOrder) return;

    toast.success(`Pedido ${scannedOrder.id} marcado como entregado`);
    setScannedOrder(null);
    setQrCode('');
  };

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case 'ready': return <Badge className="bg-green-500">Listo para Recoger</Badge>;
      case 'processing': return <Badge className="bg-blue-500">Procesando</Badge>;
      case 'pending': return <Badge className="bg-yellow-500">Pendiente</Badge>;
      case 'picked-up': return <Badge className="bg-gray-500">Ya Entregado</Badge>;
      case 'cancelled': return <Badge variant="destructive">Cancelado</Badge>;
      default: return <Badge>Desconocido</Badge>;
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Validación de QR</h2>
        <p className="text-gray-600">
          Módulo para operadores - Escanee códigos QR para entregas (RF-6.2 SRS)
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Panel de escaneo */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Escanear Código QR
              </CardTitle>
              <CardDescription>
                Utilice la cámara o ingrese manualmente el código
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Selector de modo */}
              <div className="flex gap-2">
                <Button
                  variant={scanMode === 'manual' ? 'default' : 'outline'}
                  onClick={() => setScanMode('manual')}
                  className="flex-1"
                >
                  <Search className="mr-2 h-4 w-4" />
                  Ingreso Manual
                </Button>
                <Button
                  variant={scanMode === 'camera' ? 'default' : 'outline'}
                  onClick={() => setScanMode('camera')}
                  className="flex-1"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Usar Cámara
                </Button>
              </div>

              {/* Entrada manual */}
              {scanMode === 'manual' && (
                <div className="space-y-3">
                  <Label htmlFor="qrCode">Código QR del Pedido</Label>
                  <Input
                    id="qrCode"
                    placeholder="Ej: PAPPIRO-ORD001-2024-ABC123"
                    value={qrCode}
                    onChange={(e) => setQrCode(e.target.value)}
                    className="font-mono"
                  />
                  <Button 
                    onClick={handleScan} 
                    className="w-full"
                    disabled={isValidating}
                  >
                    {isValidating ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                        Validando...
                      </>
                    ) : (
                      <>
                        <QrCode className="mr-2 h-4 w-4" />
                        Validar Código
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* Simulación de cámara */}
              {scanMode === 'camera' && (
                <div className="space-y-3">
                  <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-64 h-64 border-2 border-green-500 rounded-lg relative">
                        {/* Simulación de scanner */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-green-500 animate-pulse" />
                      </div>
                    </div>
                    <div className="relative z-10 text-center">
                      <Camera className="h-16 w-16 text-white/50 mx-auto mb-4" />
                      <p className="text-white/70">Simulación de cámara</p>
                      <p className="text-sm text-white/50 mt-2">
                        En producción, se integraría con API de cámara
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">
                      O ingrese el código manualmente:
                    </p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Código QR"
                        value={qrCode}
                        onChange={(e) => setQrCode(e.target.value)}
                        className="font-mono"
                      />
                      <Button onClick={handleScan}>
                        Validar
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Información del pedido escaneado */}
          {scannedOrder && (
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="h-5 w-5" />
                  Pedido Validado Correctamente
                </CardTitle>
                <CardDescription>
                  Información del pedido listo para entrega
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-gray-600">ID del Pedido</Label>
                      <div className="font-bold text-lg">{scannedOrder.id}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Estado</Label>
                      <div>{getOrderStatusBadge(scannedOrder.status)}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-gray-600">Cliente</Label>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>{scannedOrder.user.name}</span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Total</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        <span className="font-bold">${scannedOrder.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm text-gray-600">Fecha</Label>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(scannedOrder.createdAt).toLocaleString('es-MX')}</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm text-gray-600">Productos</Label>
                    <div className="space-y-2 mt-2">
                      {scannedOrder.items.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center bg-white p-3 rounded border">
                          <div>
                            <div className="font-medium">{item.product.name}</div>
                            <div className="text-sm text-gray-600">
                              Cantidad: {item.quantity}
                            </div>
                          </div>
                          <div className="font-medium">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <Button 
                      onClick={handleValidatePickup}
                      className="w-full bg-green-600 hover:bg-green-700"
                      size="lg"
                    >
                      <CheckCircle className="mr-2 h-5 w-5" />
                      Confirmar Entrega
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Panel de información y stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Pedidos Listos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockOrders
                  .filter(order => order.status === 'ready')
                  .slice(0, 3)
                  .map(order => (
                    <div key={order.id} className="p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{order.id}</div>
                          <div className="text-sm text-gray-600">
                            {order.user.name}
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          Listo
                        </Badge>
                      </div>
                      <div className="text-sm mt-2">
                        Total: <span className="font-bold">${order.total.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
              </div>
              {mockOrders.filter(o => o.status === 'ready').length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No hay pedidos listos para recoger</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Información del Operador</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Operador Actual:</span>
                  <span className="font-medium">Operador Tienda 1</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Entregas Hoy:</span>
                  <span className="font-bold text-green-600">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Por Validar:</span>
                  <span className="font-bold text-orange-600">3</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <QrCode className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold">RF-6.2: Validación de QR</h4>
                  <p className="text-sm text-gray-600">
                    Este módulo permite a operadores validar códigos QR para confirmar entregas según el SRS.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}