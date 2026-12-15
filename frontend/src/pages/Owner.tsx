import React, { useEffect, useState } from 'react';
import {
    ShieldCheck,
    Users,
    UserPlus,
    Package,
    Layers,
    ShoppingBag,
    Trash2,
    RefreshCw,
    LogOut,
    Search,
    Crown,
    Shield,
    User,
} from 'lucide-react';

import { User as UserType, Product, Category, Order } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const Owner: React.FC = () => {
    const { user, logout, isLoading: authLoading } = useAuth();
    const { showToast } = useToast();

    const [users, setUsers] = useState<UserType[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);

    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterRole, setFilterRole] = useState('all');

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [newRole, setNewRole] = useState<'admin' | 'customer'>('customer');
    const [creating, setCreating] = useState(false);

    const loadData = async () => {
        setLoading(true);

        try {
            const [usersData, productsData, categoriesData, ordersData] =
                await Promise.all([
                    api.getOwnerUsers(),
                    api.getProducts(),
                    api.getCategories(),
                    api.getOrders(),
                ]);

            setUsers(usersData);
            setProducts(productsData.products);
            setCategories(categoriesData);
            setOrders(ordersData);
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Failed to load dashboard',
                'error'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!authLoading && user?.role === 'owner') {
            loadData();
        } else if (!authLoading) {
            setLoading(false);
        }
    }, [authLoading, user?.role]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-sm text-slate-500">Loading Owner Dashboard...</p>
            </div>
        );
    }

    if (!user || user.role !== 'owner') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="bg-white border rounded-2xl p-8 text-center max-w-md">
                    <ShieldCheck className="w-12 h-12 mx-auto text-red-500 mb-4" />
                    <h1 className="text-xl font-bold text-slate-900">
                        Access Denied
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Only the Owner can access this dashboard.
                    </p>
                    <Button
                        className="mt-5"
                        onClick={() => window.location.assign('/')}
                    >
                        Return Home
                    </Button>
                </div>
            </div>
        );
    }

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim() || !email.trim() || !password.trim()) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Password must contain at least 6 characters', 'error');
            return;
        }

        setCreating(true);

        try {
            await api.ownerCreateUser({
                name: name.trim(),
                email: email.trim(),
                password,
                role: newRole,
            });

            showToast(`${newRole} account created successfully`, 'success');

            setName('');
            setEmail('');
            setPassword('');
            setNewRole('customer');
            setShowCreateForm(false);

            await loadData();
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Account creation failed',
                'error'
            );
        } finally {
            setCreating(false);
        }
    };

    const handleRoleChange = async (
        targetUser: UserType,
        role: 'admin' | 'customer'
    ) => {
        if (targetUser.role === 'owner') {
            showToast('The Owner account cannot be modified', 'error');
            return;
        }

        if (targetUser.role === role) return;

        const confirmed = window.confirm(
            `Change ${targetUser.name}'s role to ${role}?`
        );

        if (!confirmed) return;

        try {
            await api.ownerUpdateUserRole(Number(targetUser.id), role);
            showToast('User role updated successfully', 'success');
            await loadData();
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Role update failed',
                'error'
            );
        }
    };

    const handleDeleteUser = async (targetUser: UserType) => {
        if (targetUser.role === 'owner') {
            showToast('The Owner account cannot be deleted', 'error');
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete ${targetUser.name}'s account?`
        );

        if (!confirmed) return;

        try {
            await api.ownerDeleteUser(Number(targetUser.id));
            showToast('User account deleted successfully', 'success');
            await loadData();
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Failed to delete account',
                'error'
            );
        }
    };

    const filteredUsers = users.filter((u) => {
        const matchesSearch =
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase());

        const matchesRole =
            filterRole === 'all' || u.role === filterRole;

        return matchesSearch && matchesRole;
    });

    const adminCount = users.filter((u) => u.role === 'admin').length;
    const customerCount = users.filter((u) => u.role === 'customer').length;

    return (
        <div className="min-h-screen bg-[#F7F8FA]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-b border-slate-200 pb-7">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-600">
                            <Crown className="w-4 h-4" />
                            SmartCart Administration
                        </div>

                        <h1 className="text-3xl font-bold text-slate-900 mt-2">
                            Owner Dashboard
                        </h1>

                        <p className="text-sm text-slate-500 mt-1">
                            Welcome back, {user.name}. Manage your entire store from here.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={loadData}
                            leftIcon={<RefreshCw className="w-4 h-4" />}
                        >
                            Refresh
                        </Button>

                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                                logout();
                                window.location.assign('/');
                            }}
                            leftIcon={<LogOut className="w-4 h-4" />}
                        >
                            Logout
                        </Button>
                    </div>
                </div>

                {/* Owner Information */}
                <div className="mt-7 bg-slate-900 text-white rounded-2xl p-6 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-amber-400 flex items-center justify-center">
                        <Crown className="w-7 h-7 text-slate-900" />
                    </div>

                    <div>
                        <p className="text-xs text-slate-300 uppercase tracking-wider">
                            Main Owner
                        </p>
                        <h2 className="text-lg font-bold">{user.name}</h2>
                        <p className="text-sm text-slate-300">{user.email}</p>
                    </div>

                    <span className="ml-auto bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-full">
                        OWNER
                    </span>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">

                    {[
                        {
                            title: 'Total Users',
                            value: users.length,
                            icon: Users,
                            color: 'bg-blue-50 text-blue-600',
                        },
                        {
                            title: 'Administrators',
                            value: adminCount,
                            icon: Shield,
                            color: 'bg-purple-50 text-purple-600',
                        },
                        {
                            title: 'Customers',
                            value: customerCount,
                            icon: User,
                            color: 'bg-green-50 text-green-600',
                        },
                        {
                            title: 'Products',
                            value: products.length,
                            icon: Package,
                            color: 'bg-orange-50 text-orange-600',
                        },
                    ].map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="bg-white border border-slate-200 rounded-2xl p-5"
                            >
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                                    <Icon className="w-5 h-5" />
                                </div>

                                <p className="text-sm text-slate-500 mt-4">
                                    {stat.title}
                                </p>

                                <h3 className="text-2xl font-bold text-slate-900 mt-1">
                                    {stat.value}
                                </h3>
                            </div>
                        );
                    })}
                </div>

                {/* Store Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
                        <div className="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                            <Layers className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Categories</p>
                            <h3 className="text-xl font-bold">{categories.length}</h3>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
                        <div className="w-11 h-11 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center">
                            <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Total Orders</p>
                            <h3 className="text-xl font-bold">{orders.length}</h3>
                        </div>
                    </div>
                </div>

                {/* Store Management */}
                <div className="mt-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-5">
                        Store Management
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                        <button
                            onClick={() => window.location.assign('/admin')}
                            className="bg-white border border-slate-200 rounded-2xl p-6 text-left hover:shadow-md transition"
                        >
                            <Package className="w-8 h-8 text-orange-500 mb-3" />
                            <h3 className="font-bold text-slate-900">Manage Products</h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Add, edit and delete products.
                            </p>
                        </button>

                        <button
                            onClick={() => window.location.assign('/admin')}
                            className="bg-white border border-slate-200 rounded-2xl p-6 text-left hover:shadow-md transition"
                        >
                            <Layers className="w-8 h-8 text-indigo-500 mb-3" />
                            <h3 className="font-bold text-slate-900">Manage Categories</h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Create, update and delete categories.
                            </p>
                        </button>

                        <button
                            onClick={() => window.location.assign('/admin')}
                            className="bg-white border border-slate-200 rounded-2xl p-6 text-left hover:shadow-md transition"
                        >
                            <ShoppingBag className="w-8 h-8 text-pink-500 mb-3" />
                            <h3 className="font-bold text-slate-900">Manage Orders</h3>
                            <p className="text-sm text-slate-500 mt-1">
                                View and manage customer orders.
                            </p>
                        </button>

                    </div>
                </div>

                {/* User Management */}
                <div className="mt-10">

                    <div className="flex flex-col sm:flex-row justify-between gap-4 mb-5">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Account Management
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Create, manage and control Admin and Customer accounts.
                            </p>
                        </div>

                        <Button
                            onClick={() => setShowCreateForm(!showCreateForm)}
                            leftIcon={<UserPlus className="w-4 h-4" />}
                        >
                            Create Account
                        </Button>
                    </div>

                    {/* Create Account Form */}
                    {showCreateForm && (
                        <form
                            onSubmit={handleCreateUser}
                            className="bg-white border border-slate-200 rounded-2xl p-6 mb-6"
                        >
                            <h3 className="font-bold text-slate-900 mb-5">
                                Create New Account
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                <div>
                                    <label className="text-sm font-medium">Full Name</label>
                                    <Input
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Enter full name"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">Email</label>
                                    <Input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter email address"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">Password</label>
                                    <Input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Minimum 6 characters"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">Account Role</label>
                                    <select
                                        value={newRole}
                                        onChange={(e) =>
                                            setNewRole(e.target.value as 'admin' | 'customer')
                                        }
                                        className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm"
                                    >
                                        <option value="customer">Customer</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <Button type="submit" disabled={creating}>
                                    {creating ? 'Creating...' : 'Create Account'}
                                </Button>

                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setShowCreateForm(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    )}

                    {/* Search and Filter */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-5">

                        <div className="relative flex-1">
                            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search users by name or email..."
                                className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm"
                            />
                        </div>

                        <select
                            value={filterRole}
                            onChange={(e) => setFilterRole(e.target.value)}
                            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm"
                        >
                            <option value="all">All Accounts</option>
                            <option value="owner">Owner</option>
                            <option value="admin">Admins</option>
                            <option value="customer">Customers</option>
                        </select>
                    </div>

                    {/* User Table */}
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">

                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">User</th>
                                        <th className="px-5 py-4 font-semibold">Role</th>
                                        <th className="px-5 py-4 font-semibold">Created</th>
                                        <th className="px-5 py-4 font-semibold">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredUsers.map((account) => (
                                        <tr key={account.id} className="hover:bg-slate-50">

                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-900">
                                                    {account.name}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {account.email}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${account.role === 'owner'
                                                    ? 'bg-amber-100 text-amber-700'
                                                    : account.role === 'admin'
                                                        ? 'bg-purple-100 text-purple-700'
                                                        : 'bg-green-100 text-green-700'
                                                    }`}>
                                                    {account.role === 'owner' && <Crown className="w-3 h-3" />}
                                                    {account.role.toUpperCase()}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-slate-500">
                                                {account.created_at
                                                    ? new Date(account.created_at).toLocaleDateString()
                                                    : '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                {account.role === 'owner' ? (
                                                    <span className="text-xs text-slate-400 font-medium">
                                                        Protected Account
                                                    </span>
                                                ) : (
                                                    <div className="flex items-center gap-3">

                                                        <select
                                                            value={account.role}
                                                            onChange={(e) =>
                                                                handleRoleChange(
                                                                    account,
                                                                    e.target.value as 'admin' | 'customer'
                                                                )
                                                            }
                                                            className="text-xs border border-slate-200 rounded-lg px-2 py-2 bg-white"
                                                        >
                                                            <option value="customer">Customer</option>
                                                            <option value="admin">Admin</option>
                                                        </select>

                                                        <button
                                                            onClick={() => handleDeleteUser(account)}
                                                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                            title="Delete account"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>

                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="text-center py-10 text-slate-400"
                                            >
                                                No accounts found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>

                            </table>
                        </div>
                    </div>
                </div>

                {/* Footer Note */}
                <div className="mt-8 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                    <p className="text-xs text-amber-800">
                        <strong>Owner privileges:</strong> You have full store-management
                        access. The Owner account is protected and cannot be deleted or
                        demoted through this dashboard.
                    </p>
                </div>

            </div>
        </div>
    );
};