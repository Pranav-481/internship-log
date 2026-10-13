import React from 'react';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full bg-white border-t border-[#E5E7EB] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3">
            <span className="text-base font-bold tracking-tight text-[#171717]">
              SmartCart
            </span>
            <p className="text-xs text-[#6B7280] leading-relaxed max-w-xs">
              Curated precision everyday essentials, architectural desk pieces, and acoustic equipment. Built for longevity and quiet elegance.
            </p>
          </div>

          {/* Catalog Links */}
          <div>
            <h4 className="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3">
              Catalog
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280]">
              <li>
                <button
                  onClick={() => onNavigate('/products')}
                  className="hover:text-[#171717] transition-colors"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/products?category=Workspaces')}
                  className="hover:text-[#171717] transition-colors"
                >
                  Workspaces & Lamps
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/products?category=Audio')}
                  className="hover:text-[#171717] transition-colors"
                >
                  Audio & Acoustics
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/products?category=Timepieces')}
                  className="hover:text-[#171717] transition-colors"
                >
                  Timepieces & Objects
                </button>
              </li>
            </ul>
          </div>

          {/* Account & Support */}
          <div>
            <h4 className="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3">
              Account
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280]">
              <li>
                <button
                  onClick={() => onNavigate('/login')}
                  className="hover:text-[#171717] transition-colors"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/register')}
                  className="hover:text-[#171717] transition-colors"
                >
                  Create Account
                </button>
              </li>
              <li>
                <span className="text-slate-400">Order Tracking</span>
              </li>
              <li>
                <span className="text-slate-400">Return Policy</span>
              </li>
            </ul>
          </div>

          {/* Backend Integration Note */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3">
              API Architecture
            </h4>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Standard REST API connector initialized for Golang & PostgreSQL backend endpoints at <code className="bg-slate-100 px-1 py-0.5 rounded text-[11px] text-slate-800">/api/*</code>.
            </p>
            <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Go REST API Ready</span>
            </div>
          </div>
        </div>

        {/* Bottom Line */}
        <div className="mt-12 pt-6 border-t border-[#F0F2F5] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7280] gap-4">
          <p>© {new Date().getFullYear()} SmartCart. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs">
            <span>Privacy Notice</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Terms of Service</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Worldwide Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
