import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Checkbox } from '../../components/ui/checkbox'; // ← CORREGIDO: De shadcn/ui
import { Plus, Search, Edit, Trash2, Package } from 'lucide-react'; // ← Removido Checkbox de aquí
import { Product } from '../../types';
import { mockProducts } from '../../data/mockData';
import { toast } from 'sonner';

export function ProductManager() {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'cuadernos' as Product['category'],
    price: '',
    stock: '',
    description: '',
    educationLevels: [] as Product['educationLevels'][],
  });

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      cuadernos: 'bg-blue-100 text-blue-800',
      lapices: 'bg-green-100 text-green-800',
      calculadoras: 'bg-purple-100 text-purple-800',
      mochilas: 'bg-pink-100 text-pink-800',
      libros: 'bg-yellow-100 text-yellow-800',
      'material-arte': 'bg-orange-100 text-orange-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return <Badge variant="destructive">Agotado</Badge>;
    if (stock < 5) return <Badge className="bg-red-500">Crítico</Badge>;
    if (stock < 20) return <Badge className="bg-orange-500">Bajo Stock</Badge>;
    return <Badge className="bg-green-500">Disponible</Badge>;
  };

  // RF-4.1: Crear producto
  const handleCreateProduct = () => {
    if (!formData.name || !formData.price || !formData.stock) {
      toast.error('Nombre, precio y stock son obligatorios');
      return;
    }

    const price = parseFloat(formData.price);
    const stock = parseInt(formData.stock);

    if (isNaN(price) || price <= 0) {
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    if (isNaN(stock) || stock < 0) {
      toast.error('El stock no puede ser negativo');
      return;
    }

    // Validar que el nombre no exista
    const exists = products.some(p => p.name.toLowerCase() === formData.name.toLowerCase());
    if (exists) {
      toast.error('Ya existe un producto con ese nombre');
      return;
    }

    const newProduct: Product = {
      id: `prod${products.length + 1}`,
      name: formData.name,
      category: formData.category,
      price,
      stock,
      description: formData.description,
      imageUrl: `https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80`,
      educationLevels: formData.educationLevels,
      status: 'active'
    };

    setProducts([...products, newProduct]);
    toast.success('Producto creado exitosamente (RF-4.1)');
    resetForm();
    setIsDialogOpen(false);
  };

  // RF-4.3: Modificar producto
  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      stock: product.stock.toString(),
      description: product.description,
      educationLevels: product.educationLevels,
    });
    setIsDialogOpen(true);
  };

  const handleUpdateProduct = () => {
    if (!editingProduct) return;

    const price = parseFloat(formData.price);
    const stock = parseInt(formData.stock);

    if (isNaN(price) || price <= 0) {
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    if (isNaN(stock) || stock < 0) {
      toast.error('El stock no puede ser negativo');
      return;
    }

    const updatedProducts = products.map(p =>
      p.id === editingProduct.id ? {
        ...p,
        name: formData.name,
        category: formData.category,
        price,
        stock,
        description: formData.description,
        educationLevels: formData.educationLevels,
      } : p
    );

    setProducts(updatedProducts);
    toast.success('Producto actualizado (RF-4.3)');
    resetForm();
    setIsDialogOpen(false);
  };

  // RF-4.4: Baja de producto
  const handleDeleteProduct = (productId: string) => {
    // Cambiar estado a inactivo (baja lógica)
    const updatedProducts = products.map(p =>
      p.id === productId ? { ...p, status: 'inactive' } : p
    );
    setProducts(updatedProducts);
    toast.success('Producto desactivado (RF-4.4)');
  };

  const handleReactivateProduct = (productId: string) => {
    const updatedProducts = products.map(p =>
      p.id === productId ? { ...p, status: 'active' } : p
    );
    setProducts(updatedProducts);
    toast.success('Producto reactivado');
  };

  const toggleEducationLevel = (level: Product['educationLevels'][number]) => {
    setFormData(prev => ({
      ...prev,
      educationLevels: prev.educationLevels.includes(level)
        ? prev.educationLevels.filter(l => l !== level)
        : [...prev.educationLevels, level]
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'cuadernos',
      price: '',
      stock: '',
      description: '',
      educationLevels: [],
    });
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Gestión de Productos</h2>
          <p className="text-muted-foreground">
            CRUD de productos escolares (RF-4 SRS)
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Producto (RF-4.1)
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? 'Editar Producto (RF-4.3)' : 'Crear Producto (RF-4.1)'}
              </DialogTitle>
              <DialogDescription>
                {editingProduct 
                  ? 'Modifique la información del producto'
                  : 'Registre un nuevo producto escolar'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del Producto*</Label>
                  <Input
                    id="name"
                    placeholder="Ej: Cuaderno Profesional 100 hojas"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Categoría*</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value: Product['category']) => 
                      setFormData({...formData, category: value})
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cuadernos">Cuadernos</SelectItem>
                      <SelectItem value="lapices">Lápices</SelectItem>
                      <SelectItem value="calculadoras">Calculadoras</SelectItem>
                      <SelectItem value="mochilas">Mochilas</SelectItem>
                      <SelectItem value="libros">Libros</SelectItem>
                      <SelectItem value="material-arte">Material de Arte</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Precio Unitario*</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock*</Label>
                  <Input
                    id="stock"
                    type="number"
                    placeholder="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    min="0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Descripción detallada del producto..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Niveles Educativos</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(['primaria', 'secundaria', 'preparatoria', 'universidad'] as const).map((level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <Checkbox
                        id={`level-${level}`}
                        checked={formData.educationLevels.includes(level)}
                        onCheckedChange={() => toggleEducationLevel(level)}
                      />
                      <Label
                        htmlFor={`level-${level}`}
                        className="text-sm font-normal cursor-pointer capitalize"
                      >
                        {level}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={editingProduct ? handleUpdateProduct : handleCreateProduct}>
                {editingProduct ? 'Actualizar Producto' : 'Crear Producto'}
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
            placeholder="Buscar productos por nombre o descripción (RF-4.2)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las Categorías</SelectItem>
            <SelectItem value="cuadernos">Cuadernos</SelectItem>
            <SelectItem value="lapices">Lápices</SelectItem>
            <SelectItem value="calculadoras">Calculadoras</SelectItem>
            <SelectItem value="mochilas">Mochilas</SelectItem>
            <SelectItem value="libros">Libros</SelectItem>
            <SelectItem value="material-arte">Material de Arte</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.filter(p => p.status === 'active').length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Stock Crítico</CardTitle>
            <Package className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter(p => p.stock < 5 && p.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Bajo Stock</CardTitle>
            <Package className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter(p => p.stock >= 5 && p.stock < 20 && p.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Inactivos</CardTitle>
            <Package className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter(p => p.status === 'inactive').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de productos */}
      <Card>
        <CardHeader>
          <CardTitle>Productos Registrados</CardTitle>
          <CardDescription>
            Catálogo completo de productos escolares
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-4 text-left font-medium">Producto</th>
                    <th className="p-4 text-left font-medium">Categoría</th>
                    <th className="p-4 text-left font-medium">Precio</th>
                    <th className="p-4 text-left font-medium">Stock</th>
                    <th className="p-4 text-left font-medium">Estado</th>
                    <th className="p-4 text-left font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.filter(p => p.status === 'active').map((product) => (
                    <tr key={product.id} className="border-b hover:bg-muted/50">
                      <td className="p-4">
                        <div className="font-medium">{product.name}</div>
                        <div className="text-xs text-muted-foreground">
                          ID: {product.id} • {product.educationLevels.join(', ')}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge className={getCategoryColor(product.category)}>
                          {product.category}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="font-bold">${product.price.toFixed(2)}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${
                            product.stock === 0 ? 'bg-red-500' :
                            product.stock < 5 ? 'bg-red-400' :
                            product.stock < 20 ? 'bg-orange-400' : 'bg-green-500'
                          }`} />
                          {product.stock} unidades
                        </div>
                        {getStockStatus(product.stock)}
                      </td>
                      <td className="p-4">
                        {product.status === 'active' ? (
                          <Badge className="bg-green-500">Activo</Badge>
                        ) : (
                          <Badge variant="outline">Inactivo</Badge>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditProduct(product)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Desactivar (RF-4.4)
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredProducts.filter(p => p.status === 'active').length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No se encontraron productos activos</p>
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
              <h4 className="font-bold">RF-4: Módulo de Productos</h4>
              <p className="text-sm text-muted-foreground">
                Este módulo implementa las operaciones CRUD para productos según el SRS:
              </p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                <li>• <strong>RF-4.1:</strong> Creación de productos con validaciones</li>
                <li>• <strong>RF-4.2:</strong> Lectura y consulta de productos</li>
                <li>• <strong>RF-4.3:</strong> Modificación de datos de productos</li>
                <li>• <strong>RF-4.4:</strong> Baja lógica (cambio de estado a inactivo)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}