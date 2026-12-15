import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import {
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

interface LoginProps {
  onNavigate: (path: string) => void;
  onSuccessRedirect?: string;
  loginType?: 'customer' | 'admin';
}

export const Login: React.FC<LoginProps> = ({
  onNavigate,
  onSuccessRedirect = '/',
  loginType = 'customer',
}) => {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs: {
      email?: string;
      password?: string;
    } = {};

    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please provide a valid email format';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    setErrors(errs);

    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const loggedInUser = await login({
        email,
        password,
      });

      if (
        (loginType === 'customer' &&
          loggedInUser.role !== 'customer') ||
        (loginType === 'admin' &&
          loggedInUser.role !== 'admin' &&
          loggedInUser.role !== 'owner')
      ) {
        throw new Error(
          `This account cannot access the ${loginType} login page.`
        );
      }

      showToast('Successfully signed in');

      if (loggedInUser.role === 'owner') {
        onNavigate('/owner');
      } else if (loggedInUser.role === 'admin') {
        onNavigate('/admin');
      } else {
        onNavigate(onSuccessRedirect);
      }
    } catch (err: any) {
      setErrors({
        general:
          err.message ||
          'Authentication failed. Please verify credentials.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = async (
    demoEmail: string,
    demoPass: string
  ) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setIsSubmitting(true);

    setErrors({});

    try {
      const loggedInUser = await login({
        email: demoEmail,
        password: demoPass,
      });

      const roleName =
        loggedInUser.role === 'owner'
          ? 'Owner'
          : loggedInUser.role === 'admin'
            ? 'Administrator'
            : 'Customer';

      showToast(`Signed in as ${roleName}`);

      if (loggedInUser.role === 'owner') {
        onNavigate('/owner');
      } else if (loggedInUser.role === 'admin') {
        onNavigate('/admin');
      } else {
        onNavigate(onSuccessRedirect);
      }
    } catch (err: any) {
      showToast(err.message || 'Demo login error', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">

        {/* Header */}
        <div className="text-center mb-8">
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
            SmartCart Account
          </span>

          <h1 className="text-2xl font-bold tracking-tight text-[#171717] mt-1">
            Sign In
          </h1>

          <p className="text-xs text-[#6B7280] mt-1.5">
            Access your orders, saved addresses, wishlist, and cart.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-xs">

          {errors.general && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />

              <p className="text-xs text-red-700 leading-relaxed">
                {errors.general}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@domain.com"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email}
              autoComplete="email"
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              error={errors.password}
              autoComplete="current-password"
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2 cursor-pointer"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>

          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">

            <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider text-center">
              Quick Demo Logins
            </p>

            <div className="grid grid-cols-2 gap-2">

              <button
                type="button"
                onClick={() =>
                  handleQuickDemo('alex@domain.com', 'password123')
                }
                disabled={isSubmitting}
                className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <UserCheck className="w-3 h-3 text-slate-500" />
                Customer
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickDemo('admin@smartcart.com', 'admin123')
                }
                disabled={isSubmitting}
                className="py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Admin
              </button>

            </div>
          </div>

        </div>

        {/* Switch Link */}
        <div className="text-center mt-6">
          <p className="text-xs text-[#6B7280]">
            Don't have an account yet?{' '}

            <button
              onClick={() => onNavigate('/register')}
              className="font-semibold text-[#171717] hover:underline cursor-pointer"
            >
              Create Account
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};