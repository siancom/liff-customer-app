import React, { useState, useEffect } from 'react';
import { X, MapPin, Loader2, CheckCircle2 } from 'lucide-react';
import StandardAddressForm from '../ui/StandardAddressForm';
import {
    extractCustomerStandardAddress,
    validateStandardAddress,
} from '../../utils/thaiAddress';

export default function AddressModal({
    isAddressModalOpen,
    setIsAddressModalOpen,
    customerData,
    lineProfile,
    onSaveStandardAddress,
    isActionLoading
}) {
    const [addrForm, setAddrForm] = useState({
        name: '',
        phone: '',
        addressNo: '',
        subDistrict: '',
        district: '',
        province: '',
        zipcode: '',
        lat: null,
        lng: null,
        mapsUrl: '',
    });
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (!isAddressModalOpen) return;
        setErrorMsg('');
        const extracted = extractCustomerStandardAddress(customerData || {});
        setAddrForm({
            name: extracted.name || lineProfile?.displayName || '',
            phone: extracted.phone || '',
            addressNo: extracted.addressNo || '',
            subDistrict: extracted.subDistrict || '',
            district: extracted.district || '',
            province: extracted.province || '',
            zipcode: extracted.zipcode || '',
            lat: extracted.lat ?? null,
            lng: extracted.lng ?? null,
            mapsUrl: extracted.mapsUrl || '',
        });
    }, [isAddressModalOpen, customerData, lineProfile]);

    if (!isAddressModalOpen) return null;

    const handleSave = async () => {
        setErrorMsg('');
        const check = validateStandardAddress(addrForm, { requireRecipient: true });
        if (!check.isValid) {
            setErrorMsg(check.errorMessage);
            return;
        }
        if (typeof onSaveStandardAddress === 'function') {
            await onSaveStandardAddress(addrForm);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900/75 backdrop-blur-sm z-[120] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in">
            <div className="bg-gray-50 w-full sm:max-w-lg rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col max-h-[92vh] overflow-hidden animate-in slide-in-from-bottom-full sm:zoom-in-95">
                <div className="bg-white p-4 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <h2 className="text-sm font-black text-gray-900 flex items-center">
                        <MapPin size={18} className="mr-2 text-blue-600" /> ที่อยู่จัดส่งสินค้ามาตรฐาน
                    </h2>
                    <button
                        type="button"
                        onClick={() => setIsAddressModalOpen(false)}
                        className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="p-5 flex-1 overflow-y-auto space-y-4">
                    {errorMsg && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold p-3 rounded-xl">
                            {errorMsg}
                        </div>
                    )}

                    <StandardAddressForm
                        value={addrForm}
                        onChange={(next) => {
                            setAddrForm(next);
                            if (errorMsg) setErrorMsg('');
                        }}
                        showRecipient={true}
                        showSmartPaste={true}
                        showPreview={true}
                        required={true}
                        accentColor="blue"
                    />

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={isActionLoading}
                        className="w-full mt-2 bg-blue-600 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-blue-600/30 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center disabled:opacity-60"
                    >
                        {isActionLoading ? (
                            <Loader2 size={18} className="animate-spin mr-2" />
                        ) : (
                            <CheckCircle2 size={18} className="mr-2" />
                        )}
                        {isActionLoading ? 'กำลังบันทึก...' : 'บันทึกที่อยู่จัดส่งมาตรฐาน'}
                    </button>
                </div>
            </div>
        </div>
    );
}
