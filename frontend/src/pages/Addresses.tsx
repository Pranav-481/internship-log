import React, { useState, useEffect } from 'react';
import { Address } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { MapPin, Plus, Edit2, Trash2, CheckCircle2, X } from 'lucide-react';

export const Addresses: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  // Form State
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [isDefault, setIsDefault] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadAddresses = async () => {
    setIsLoading(true);
    try {
      const data = await api.getAddresses(user?.id);
      setAddresses(data);
    } catch {
      showToast('Could not load shipping addresses', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, [user]);

  const openAddModal = () => {
    setEditingAddress(null);
    setRecipientName(user?.name || '');
    setPhone('');
    setStreet('');
    setApartment('');
    setCity('');
    setState('');
    setPostalCode('');
    setCountry('United States');
    setIsDefault(addresses.length === 0);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (addr: Address) => {
    setEditingAddress(addr);
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setStreet(addr.street);
    setApartment(addr.apartment || '');
    setCity(addr.city);
    setState(addr.state);
    setPostalCode(addr.postalCode);
    setCountry(addr.country);
    setIsDefault(addr.isDefault);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!recipientName.trim()) errs.recipientName = 'Recipient name is required';
    if (!phone.trim()) errs.phone = 'Phone number is required';
    if (!street.trim()) errs.street = 'Street address is required';
    if (!city.trim()) errs.city = 'City is required';
    if (!state.trim()) errs.state = 'State / Province is required';
    if (!postalCode.trim()) errs.postalCode = 'Postal code is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      if (editingAddress) {
        await api.updateAddress(editingAddress.id, {
          recipientName,
          phone,
          street,
          apartment,
          city,
          state,
          postalCode,
          country,
          isDefault,
        });
        showToast('Address updated successfully');
      } else {
        await api.createAddress({
          userId: user?.id || 'usr-guest',
          recipientName,
          phone,
          street,
          apartment,
          city,
          state,
          postalCode,
          country,
          isDefault,
        });
        showToast('Address added to your account');
      }
      setModalOpen(false);
      loadAddresses();
    } catch (err: any) {
      showToast(err.message || 'Failed to save address', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      await api.deleteAddress(id);
      showToast('Address removed', 'info');
      loadAddresses();
    } catch {
      showToast('Failed to delete address', 'error');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await api.updateAddress(id, { isDefault: true });
      showToast('Default address updated');
      loadAddresses();
    } catch {
      showToast('Failed to set default address', 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
            Account Preferences
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] mt-1">
            Shipping Addresses
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Manage your dispatch destinations for seamless checkout.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={openAddModal}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Add New Address
        </Button>
      </div>

      {/* Address Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className={`p-6 rounded-2xl bg-white border transition-all ${
              addr.isDefault
                ? 'border-slate-900 shadow-xs ring-1 ring-slate-900'
                : 'border-[#E5E7EB] hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-[#171717]">{addr.recipientName}</h3>
                {addr.isDefault && (
                  <span className="text-[10px] uppercase font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Default
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(addr)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Edit address"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors cursor-pointer"
                  title="Delete address"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-1 text-xs text-slate-600 leading-relaxed">
              <p>{addr.street} {addr.apartment ? `, ${addr.apartment}` : ''}</p>
              <p>{addr.city}, {addr.state} {addr.postalCode}</p>
              <p>{addr.country}</p>
              <p className="pt-2 text-slate-500 font-mono text-[11px]">{addr.phone}</p>
            </div>

            {!addr.isDefault && (
              <div className="mt-5 pt-3 border-t border-slate-100">
                <button
                  onClick={() => handleSetDefault(addr.id)}
                  className="text-xs font-semibold text-slate-900 hover:underline cursor-pointer"
                >
                  Set as default shipping address
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB] mb-6">
              <h3 className="text-base font-bold text-[#171717]">
                {editingAddress ? 'Edit Shipping Address' : 'New Shipping Address'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Recipient Name"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Alex Mercer"
                  error={errors.recipientName}
                  required
                />
                <Input
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  error={errors.phone}
                  required
                />
              </div>

              <Input
                label="Street Address"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="742 Evergreen Terrace"
                error={errors.street}
                required
              />

              <Input
                label="Apartment, Suite, Unit (Optional)"
                value={apartment}
                onChange={(e) => setApartment(e.target.value)}
                placeholder="Apt 4B"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco"
                  error={errors.city}
                  required
                />
                <Input
                  label="State / Province"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="CA"
                  error={errors.state}
                  required
                />
                <Input
                  label="Postal Code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94107"
                  error={errors.postalCode}
                  required
                />
              </div>

              <Input
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="United States"
                required
              />

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isDefaultAddr"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                />
                <label htmlFor="isDefaultAddr" className="text-xs text-slate-700 cursor-pointer">
                  Set as default shipping address
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                >
                  Save Address
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
