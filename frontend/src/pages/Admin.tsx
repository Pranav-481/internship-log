import React, { useState, useEffect } from 'react';
import { Product, Category, Order, OrderStatus, User } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import {
  Package,
  Layers,
  ShoppingBag,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Search,
  ArrowUpDown,
  Shield,
  Truck,
  Users
} from 'lucide-react';

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'orders' | 'users'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search filter inside admin
  const [adminSearch, setAdminSearch] = useState('');

  // Product Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Product Form Fields
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formFeatured, setFormFeatured] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Category Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [prodsRes, catsRes, ordsRes, usersRes] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
        api.getOrders(),
        api.getUsers(),
      ]);
      setProducts(prodsRes.products);
      setCategories(catsRes);
      setOrders(ordsRes);
      setUsers(usersRes);
    } catch {
      showToast('Error loading administrative data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddProduct = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory(categories[0]?.name || 'Workspaces');
    setFormPrice('120.00');
    setFormStock('10');
    setFormImage('https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80');
    setFormDescription('');
    setFormSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
    setFormFeatured(false);
    setFormErrors({});
    setProductModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setFormName(prod.name);
    setFormCategory(prod.category);
    setFormPrice(String(prod.price));
    setFormStock(String(prod.stock));
    setFormImage(prod.image);
    setFormDescription(prod.description);
    setFormSku(prod.sku || '');
    setFormFeatured(!!prod.isFeatured);
    setFormErrors({});
    setProductModalOpen(true);
  };

  const validateProductForm = () => {
    const errs: Record<string, string> = {};
    if (!formName.trim()) errs.name = 'Product name is required';
    if (!formCategory) errs.category = 'Category is required';
    if (!formPrice || isNaN(Number(formPrice)) || Number(formPrice) <= 0) {
      errs.price = 'Valid price greater than $0 is required';
    }
    if (!formStock || isNaN(Number(formStock)) || Number(formStock) < 0) {
      errs.stock = 'Valid stock count is required';
    }
    if (!formDescription.trim()) errs.description = 'Product description is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProductForm()) return;

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, {
          name: formName,
          category: formCategory,
          price: Number(formPrice),
          stock: Number(formStock),
          image: formImage || editingProduct.image,
          description: formDescription,
          sku: formSku,
          isFeatured: formFeatured,
        });
        showToast(`Product "${formName}" updated`);
      } else {
        await api.createProduct({
          name: formName,
          category: formCategory,
          price: Number(formPrice),
          stock: Number(formStock),
          image: formImage,
          description: formDescription,
          sku: formSku,
          isFeatured: formFeatured,
          rating: 5.0,
          reviewCount: 0,
        });
        showToast(`Product "${formName}" created`);
      }
      setProductModalOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save product', 'error');
    }
  };

  const handleDeleteProduct = async (id: string | number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}" from the database?`)) return;
    try {
      await api.deleteProduct(id);
      showToast(`Product "${name}" deleted`, 'info');
      loadData();
    } catch {
      showToast('Failed to delete product', 'error');
    }
  };

  const handleQuickStock = async (prod: Product, delta: number) => {
    const newStock = Math.max(0, prod.stock + delta);
    try {
      await api.updateProduct(prod.id, { stock: newStock });
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, stock: newStock } : p))
      );
    } catch {
      showToast('Failed to adjust stock', 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      showToast('Category name is required', 'error');
      return;
    }
    try {
      await api.createCategory({ name: catName, description: catDesc });
      showToast(`Category "${catName}" added`);
      setCategoryModalOpen(false);
      setCatName('');
      setCatDesc('');
      loadData();
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Failed to add category';

      showToast(message, 'error');
    }
  };

  const handleDeleteCategory = async (id: string | number, name: string) => {
    if (!confirm(`Are you sure you want to delete the "${name}" category?`)) {
      return;
    }

    try {
      await api.deleteCategory(id);
      showToast(`Category "${name}" deleted successfully`, 'info');
      await loadData();
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Failed to delete category';

      showToast(message, 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, status);
      showToast(`Order status set to "${status}"`);
      loadData();
    } catch {
      showToast('Failed to update order', 'error');
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(adminSearch.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(adminSearch.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
              Administration & Operations
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] mt-1">
            Product & Store Management
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Maintain product catalog, category taxomony, inventory stocks, and customer orders.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#E5E7EB] shadow-xs">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${activeTab === 'products'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Package className="w-3.5 h-3.5" />
            Products ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${activeTab === 'categories'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Categories ({categories.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${activeTab === 'orders'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${activeTab === 'users'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Users className="w-3.5 h-3.5" />
            Users ({users.length})
          </button>
        </div>
      </div>

      {/* 1. PRODUCTS MANAGEMENT TAB */}
      {activeTab === 'products' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search products by title, SKU, category..."
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={openAddProduct}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="cursor-pointer"
            >
              Add New Product
            </Button>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock Inventory</th>
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-cover rounded-lg bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate max-w-xs">{prod.name}</p>
                          {prod.isFeatured && (
                            <span className="text-[10px] text-amber-700 font-semibold">Featured</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {prod.category}
                      </td>

                      <td className="py-3 px-4 font-bold text-slate-900 tabular-nums">
                        ${prod.price.toFixed(2)}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-semibold tabular-nums px-2 py-0.5 rounded text-[11px] ${prod.stock <= 0
                              ? 'bg-red-50 text-red-700'
                              : prod.stock <= 5
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-slate-100 text-slate-800'
                              }`}
                          >
                            {prod.stock} units
                          </span>
                          <button
                            onClick={() => handleQuickStock(prod, -1)}
                            disabled={prod.stock <= 0}
                            className="p-1 text-slate-400 hover:text-slate-800 rounded disabled:opacity-30 cursor-pointer"
                            title="Decrease stock"
                          >
                            -
                          </button>
                          <button
                            onClick={() => handleQuickStock(prod, 1)}
                            className="p-1 text-slate-400 hover:text-slate-800 rounded cursor-pointer"
                            title="Increase stock"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                        {prod.sku || '—'}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditProduct(prod)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100 cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id, prod.name)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. CATEGORIES MANAGEMENT TAB */}
      {activeTab === 'categories' && (
        <div className="mt-8 space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">
              Categories define taxonomy and filter facets in the product catalog.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setCategoryModalOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="cursor-pointer"
            >
              Add Category
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                    <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {products.filter((p) => p.category.toLowerCase() === cat.name.toLowerCase()).length} items
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {cat.description || 'No description provided.'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-400">
                    Slug: {cat.slug}
                  </span>

                  <button
                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ORDERS MANAGEMENT TAB */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status & Action</th>
                    <th className="py-3 px-4">Tracking Number</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{ord.userName}</p>
                        <p className="text-[11px] text-slate-500">{ord.userEmail}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 tabular-nums">
                        ${ord.totalAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                          className="bg-slate-100 text-slate-900 border border-slate-300 rounded px-2 py-1 text-xs font-semibold cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                        {ord.trackingNumber || 'Not assigned'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. USERS MANAGEMENT TAB (Go REST API: GET /api/users) */}
      {activeTab === 'users' && (
        <div className="mt-8 space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#171717]">Registered Users</h3>
                <p className="text-xs text-[#6B7280]">Connected to Go REST API: GET /api/users</p>
              </div>
              <span className="text-xs font-mono bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
                {users.length} Users Found
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA] text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">
                    <th className="py-3 px-6">ID</th>
                    <th className="py-3 px-6">Name</th>
                    <th className="py-3 px-6">Email</th>
                    <th className="py-3 px-6">Role</th>
                    <th className="py-3 px-6">Created At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] text-xs">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6 font-mono text-[#6B7280]">#{u.id}</td>
                      <td className="py-4 px-6 font-medium text-[#171717]">{u.name}</td>
                      <td className="py-4 px-6 text-[#6B7280]">{u.email}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${u.role === 'admin'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-slate-100 text-slate-700'
                          }`}>
                          {u.role || 'customer'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-[#6B7280]">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No users returned from Go REST API yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB] mb-6">
              <h3 className="text-base font-bold text-[#171717]">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
              </h3>
              <button
                onClick={() => setProductModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <Input
                label="Product Title"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Nordic Acoustic Studio Headphone"
                error={formErrors.name}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5 uppercase tracking-wider">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-white text-xs h-10 px-3 rounded-lg border border-[#E5E7EB] focus:outline-none focus:border-slate-900 cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Price (USD)"
                  type="number"
                  step="0.01"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="145.00"
                  error={formErrors.price}
                  required
                />

                <Input
                  label="Stock Inventory"
                  type="number"
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  placeholder="15"
                  error={formErrors.stock}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="SKU Identifier"
                  value={formSku}
                  onChange={(e) => setFormSku(e.target.value)}
                  placeholder="e.g. KNT-LMP-01"
                />

                <Input
                  label="Image URL"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={3}
                  placeholder="Precision craftsmanship notes and material specs..."
                  className="w-full p-3 text-xs border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-slate-900"
                  required
                />
                {formErrors.description && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.description}</p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="featuredToggle"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                />
                <label htmlFor="featuredToggle" className="text-xs font-medium text-slate-800 cursor-pointer">
                  Feature this product on homepage catalog showcase
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setProductModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Product
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY ADD MODAL */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] mb-4">
              <h3 className="text-sm font-bold text-slate-900">Add New Category</h3>
              <button onClick={() => setCategoryModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <Input
                label="Category Name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Ergonomics & Seating"
                required
              />
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Description
                </label>
                <textarea
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  rows={2}
                  placeholder="Category scope and details..."
                  className="w-full text-xs p-2.5 border border-[#E5E7EB] rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCategoryModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Category
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
