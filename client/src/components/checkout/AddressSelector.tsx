import React, { useState } from 'react';
import { Plus, MapPin, Check, Home, Briefcase, Building2, Trash2 } from 'lucide-react';
import { Address } from '../../types';
import { addressService, CreateAddressData } from '../../services/address.service';
import toast from 'react-hot-toast';

interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressId: string | null;
  onSelectAddress: (addressId: string) => void;
  onAddressCreated: (newAddress: Address) => void;
  onAddressDeleted: (deletedId: string) => void;
}

export function AddressSelector({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddressCreated,
  onAddressDeleted,
}: AddressSelectorProps) {
  const [isAddingNew, setIsAddingNew] = useState(addresses.length === 0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressType, setAddressType] = useState<'HOME' | 'WORK' | 'OTHER'>('HOME');
  const [isDefault, setIsDefault] = useState(false);

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (postalCode.length !== 6) {
      toast.error('Postal code must be 6 digits');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateAddressData = {
        fullName,
        phone,
        streetAddress,
        apartment: apartment || undefined,
        city,
        state,
        postalCode,
        country: 'India',
        addressType,
        isDefault,
      };

      const res = await addressService.createAddress(payload);
      if (res.success && res.data) {
        toast.success('Shipping address added successfully');
        onAddressCreated(res.data);
        onSelectAddress(res.data.id);
        setIsAddingNew(false);

        // Reset form
        setFullName('');
        setPhone('');
        setStreetAddress('');
        setApartment('');
        setCity('');
        setState('');
        setPostalCode('');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create address');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await addressService.deleteAddress(id);
      onAddressDeleted(id);
      toast.success('Address removed');
    } catch {
      toast.error('Failed to delete address');
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'HOME':
        return <Home className="w-3.5 h-3.5 text-primary-600" />;
      case 'WORK':
        return <Briefcase className="w-3.5 h-3.5 text-amber-600" />;
      default:
        return <Building2 className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-slate-900">Select Delivery Address</h3>
          <p className="text-xs text-slate-500">Choose where you want your order delivered</p>
        </div>
        {!isAddingNew && (
          <button
            onClick={() => setIsAddingNew(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-xl text-xs font-bold transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Address</span>
          </button>
        )}
      </div>

      {/* Saved Addresses Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => {
          const isSelected = selectedAddressId === addr.id;

          return (
            <div
              key={addr.id}
              onClick={() => onSelectAddress(addr.id)}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative space-y-3 ${
                isSelected
                  ? 'border-primary-600 bg-primary-50/40 shadow-md ring-2 ring-primary-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-black uppercase flex items-center gap-1">
                    {getTypeIcon(addr.addressType)}
                    <span>{addr.addressType}</span>
                  </div>
                  {addr.isDefault && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Default
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleDelete(e, addr.id)}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      isSelected
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-xs text-slate-900">{addr.fullName}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {addr.streetAddress}, {addr.apartment && `${addr.apartment}, `}
                  {addr.city}, {addr.state} - <strong>{addr.postalCode}</strong>
                </p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Mobile: {addr.phone}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add New Address Form Modal/Section */}
      {isAddingNew && (
        <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wider">
              <MapPin className="w-4 h-4 text-primary-600" />
              <span>Add New Shipping Address</span>
            </div>
            {addresses.length > 0 && (
              <button
                onClick={() => setIsAddingNew(false)}
                className="text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleCreateAddress} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Vaibhav Yadav"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  10-Digit Mobile Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Street Address / House No. / Building *
              </label>
              <input
                type="text"
                required
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Flat 402, Highline Residency, 12th Main"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Karnataka"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  6-Digit Postal PIN *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="560001"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Address Type:</span>
                {(['HOME', 'WORK', 'OTHER'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAddressType(type)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      addressType === type
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span>Set as default address</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3 text-xs font-bold"
            >
              {isSubmitting ? 'Saving Address...' : 'Save & Deliver Here'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
