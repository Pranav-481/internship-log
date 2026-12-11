import React from 'react';
import { ShoppingBag, ShieldCheck, ArrowRight } from 'lucide-react';

interface AuthSelectionProps {
    type: 'login' | 'register';
    onNavigate: (path: string) => void;
}

export const AuthSelection: React.FC<AuthSelectionProps> = ({ type, onNavigate }) => {
    const isLogin = type === 'login';

    return (
        <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-[#F7F8FA]">
            <div className="w-full max-w-3xl">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-[#171717]">
                        {isLogin ? 'Welcome Back!' : 'Create Your Account'}
                    </h1>
                    <p className="text-sm text-gray-500 mt-2">
                        {isLogin
                            ? 'Choose how you want to access SmartCart.'
                            : 'Choose your account type to continue.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <button
                        onClick={() => onNavigate(isLogin ? '/customer-login' : '/customer-register')}
                        className="group bg-white border border-gray-200 rounded-2xl p-8 text-left hover:border-blue-500 hover:shadow-lg transition-all"
                    >
                        <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center mb-5">
                            <ShoppingBag className="w-7 h-7 text-blue-600" />
                        </div>

                        <h2 className="text-xl font-bold text-gray-900">
                            Customer
                        </h2>

                        <p className="text-sm text-gray-500 mt-2 mb-6">
                            {isLogin
                                ? 'Sign in to shop products, manage your cart and track orders.'
                                : 'Create an account to explore and purchase products.'}
                        </p>

                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
                            {isLogin ? 'Customer Login' : 'Customer Registration'}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                    </button>

                    <button
                        onClick={() => onNavigate(isLogin ? '/admin-login' : '/admin-login')}
                        className="group bg-white border border-gray-200 rounded-2xl p-8 text-left hover:border-emerald-500 hover:shadow-lg transition-all"
                    >
                        <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center mb-5">
                            <ShieldCheck className="w-7 h-7 text-emerald-600" />
                        </div>

                        <h2 className="text-xl font-bold text-gray-900">
                            Administrator
                        </h2>

                        <p className="text-sm text-gray-500 mt-2 mb-6">
                            Secure access to manage products, customers and orders.
                        </p>

                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600">
                            Admin Login
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};