// src/app/components/OperatorManager.tsx
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { 
  Search, UserPlus, UserCheck, UserX, Edit, 
  Trash2, Mail, User, Key
} from 'lucide-react';
import { Operator } from '../../types';
import { mockOperators } from '../../data/mockData';
import { toast } from 'sonner';

export function OperatorManager() {
  const [operators, setOperators] = useState<Operator[]>(mockOperators);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOperator, setEditingOperator] = useState<Operator | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    status: 'active' as 'active' | 'suspended'
  });

  // Filtrar operadores según SRS RF-3
  const filteredOperators = operators.filter(operator => {
    const matchesSearch = operator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         operator.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || operator.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Operator['status']) => {
    return status === 'active' ? 
      <Badge className="bg-green-500">Activo</Badge> : 
      <Badge variant="destructive">Suspendido</Badge>;
  };

  // RF-3.1: Crear operador
  const handleCreateOperator = () => {
    if (!formData.name || !formData.email) {
      toast.error('Nombre y correo son obligatorios');
      return;
    }

    const newOperator: Operator = {
      id: `op${operators.length + 1}`,
      name: formData.name,
      email: formData.email,
      role: 'operator',
      status: formData.status,
      createdAt: new Date().toISOString()
    };

    setOperators([...operators, newOperator]);
    toast.success('Operador creado exitosamente (RF-3.1)');
    resetForm();
    setIsDialogOpen(false);
  };

  // RF-3.2: Leer operador (ya implementado en búsqueda)
  // RF-3.3: Modificar operador
  const handleEditOperator = (operator: Operator) => {
    setEditingOperator(operator);
    setFormData({
      name: operator.name,
      email: operator.email,
      password: '',
      status: operator.status
    });
    setIsDialogOpen(true);
  };

  const handleUpdateOperator = () => {
    if (!editingOperator) return;

    const updatedOperators = operators.map(op =>
      op.id === editingOperator.id ? {
        ...op,
        name: formData.name,
        status: formData.status,
        ...(formData.password && { password: formData.password }) // Solo actualiza si hay nueva contraseña
      } : op
    );

    setOperators(updatedOperators);
    toast.success('Operador actualizado (RF-3.3)');
    resetForm();
    setIsDialogOpen(false);
  };

  // RF-3.4: Baja de operador
  const handleSuspendOperator = (operatorId: string) => {
    const updatedOperators = operators.map(op =>
      op.id === operatorId ? { ...op, status: 'suspended' } : op
    );
    setOperators(updatedOperators);
    toast.success('Operador suspendido (RF-3.4)');
  };

  const handleActivateOperator = (operatorId: string) => {
    const updatedOperators = operators.map(op =>
      op.id === operatorId ? { ...op, status: 'active' } : op
    );
    setOperators(updatedOperators);
    toast.success('Operador activado');
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', status: 'active' });
    setEditingOperator(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Gestión de Operadores</h2>
          <p className="text-muted-foreground">
            CRUD de operadores para validación QR (RF-3 SRS)
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true); }}>
              <UserPlus className="mr-2 h-4 w-4" />
              Nuevo Operador (RF-3.1)
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingOperator ? 'Editar Operador (RF-3.3)' : 'Crear Operador (RF-3.1)'}
              </DialogTitle>
              <DialogDescription>
                {editingOperator 
                  ? 'Modifique los datos del operador' 
                  : 'Registre un nuevo operador para validación QR'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Nombre Completo
                </Label>
                <Input
                  id="name"
                  placeholder="Nombre del operador"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Correo Electrónico
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="operador@pappiro.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  disabled={!!editingOperator} // No se puede modificar email según SRS
                />
                {editingOperator && (
                  <p className="text-xs text-muted-foreground">
                    El correo no puede modificarse (RF-3.3)
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  {editingOperator ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={editingOperator ? "Dejar en blanco para no cambiar" : "••••••••"}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Estado</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value: 'active' | 'suspended') => 
                    setFormData({...formData, status: value})
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Activo</SelectItem>
                    <SelectItem value="suspended">Suspendido</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={editingOperator ? handleUpdateOperator : handleCreateOperator}>
                {editingOperator ? 'Actualizar Operador' : 'Crear Operador'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar operadores por nombre o correo (RF-3.2)..."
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
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Activos</SelectItem>
            <SelectItem value="suspended">Suspendidos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Operadores</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{operators.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Operadores Activos</CardTitle>
            <UserCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {operators.filter(o => o.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Operadores Suspendidos</CardTitle>
            <UserX className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {operators.filter(o => o.status === 'suspended').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de operadores */}
      <Card>
        <CardHeader>
          <CardTitle>Operadores Registrados</CardTitle>
          <CardDescription>
            Lista completa de operadores para validación QR
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-4 text-left font-medium">Operador</th>
                    <th className="p-4 text-left font-medium">Correo</th>
                    <th className="p-4 text-left font-medium">Estado</th>
                    <th className="p-4 text-left font-medium">Registro</th>
                    <th className="p-4 text-left font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOperators.map((operator) => (
                    <tr key={operator.id} className="border-b hover:bg-muted/50">
                      <td className="p-4">
                        <div className="font-medium">{operator.name}</div>
                        <div className="text-xs text-muted-foreground">ID: {operator.id}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {operator.email}
                        </div>
                      </td>
                      <td className="p-4">{getStatusBadge(operator.status)}</td>
                      <td className="p-4">
                        <div className="text-sm">
                          {new Date(operator.createdAt).toLocaleDateString('es-MX')}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditOperator(operator)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Editar
                          </Button>
                          {operator.status === 'active' ? (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleSuspendOperator(operator.id)}
                            >
                              <UserX className="h-3 w-3 mr-1" />
                              Suspender (RF-3.4)
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleActivateOperator(operator.id)}
                            >
                              <UserCheck className="h-3 w-3 mr-1" />
                              Activar
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredOperators.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <UserCheck className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No se encontraron operadores</p>
              <p className="text-sm text-muted-foreground mt-1">
                Utilice diferentes criterios de búsqueda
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
              <UserCheck className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold">RF-3: Módulo de Operadores</h4>
              <p className="text-sm text-muted-foreground">
                Este módulo implementa las operaciones CRUD para operadores según el SRS:
              </p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                <li>• <strong>RF-3.1:</strong> Creación de operadores</li>
                <li>• <strong>RF-3.2:</strong> Lectura y consulta de operadores</li>
                <li>• <strong>RF-3.3:</strong> Modificación de datos (excepto correo)</li>
                <li>• <strong>RF-3.4:</strong> Suspensión de cuentas</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}