import React, { useState, useEffect } from 'react';
import { X, MapPin, Loader2, CheckCircle2, Plus, Trash2, Edit3, Star, ArrowLeft } from 'lucide-react';
import StandardAddressForm from '../ui/StandardAddressForm';
import {
    extractCustomerAddressBook,
    extractCustomerStandardAddress,
    formatStandardAddress,
    validateStandardAddress,
} from '../../utils/thaiAddress';

const LABEL_PRESETS = ['🏠 บ้าน', '🏢 ที่ทำงาน', '🏨 โรงแรม', '📍 อื่นๆ'];

export default function AddressModal({
    isAddressModalOpen,
    setIsAddressModalOpen,
    customerData,
    lineProfile,
    onSaveStandardAddress,
    isActionLoading
}) {
    const [addressBook, setAddressBook] = useState([]);
    const [mode, setMode] = useState('list'); // 'list' | 'form'
    const [editingId, setEditingId] = useState(null);
    const [addrLabel, setAddrLabel] = useState('🏠 บ้าน');
    const [isDefault, setIsDefault] = useState(true);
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
        const book = extractCustomerAddressBook(customerData || {});
        setAddressBook(book);
        if (book.length === 0) {
            const fallback = extractCustomerStandardAddress(customerData || {});
            setEditingId(null);
            setAddrLabel('🏠 บ้าน');
            setIsDefault(true);
            setAddrForm({
                name: fallback.name || lineProfile?.displayName || '',
                phone: fallback.phone || '',
                addressNo: fallback.addressNo || '',
                subDistrict: fallback.subDistrict || '',
                district: fallback.district || '',
                province: fallback.province || '',
                zipcode: fallback.zipcode || '',
                lat: fallback.lat ?? null,
                lng: fallback.lng ?? null,
                mapsUrl: fallback.mapsUrl || '',
            });
            setMode('form');
        } else {
            setMode('list');
        }
    }, [isAddressModalOpen, customerData, lineProfile]);

    if (!isAddressModalOpen) return null;

    const openAddForm = () => {
        const primary = addressBook[0] || extractCustomerStandardAddress(customerData || {});
        setErrorMsg('');
        setEditingId(null);
        setAddrLabel(addressBook.length === 0 ? '🏠 บ้าน' : '🏢 ที่ทำงาน');
        setIsDefault(addressBook.length === 0);
        setAddrForm({
            name: primary.name || lineProfile?.displayName || '',
            phone: primary.phone || '',
            addressNo: '',
            subDistrict: '',
            district: '',
            province: '',
            zipcode: '',
            lat: null,
            lng: null,
            mapsUrl: '',
        });
        setMode('form');
    };

    const openEditForm = (item) => {
        setErrorMsg('');
        setEditingId(item.id);
        setAddrLabel(item.label || '🏠 บ้าน');
        setIsDefault(Boolean(item.isDefault));
        setAddrForm({
            name: item.name || lineProfile?.displayName || '',
            phone: item.phone || '',
            addressNo: item.addressNo || '',
            subDistrict: item.subDistrict || '',
            district: item.district || '',
            province: item.province || '',
            zipcode: item.zipcode || '',
            lat: item.lat ?? null,
            lng: item.lng ?? null,
            mapsUrl: item.mapsUrl || '',
        });
        setMode('form');
    };

    const persistBook = async (nextBook, closeAfter = false) => {
        if (typeof onSaveStandardAddress === 'function') {
            await onSaveStandardAddress({ addressBook: nextBook, closeModal: closeAfter });
        }
        setAddressBook(nextBook);
    };

    const handleSetDefault = async (targetId) => {
        const nextBook = addressBook
            .map((a) => ({ ...a, isDefault: a.id === targetId }))
            .sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
        await persistBook(nextBook, false);
    };

    const handleDeleteAddress = async (targetId) => {
        const filtered = addressBook.filter((a) => a.id !== targetId);
        if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
            filtered[0].isDefault = true;
        }
        await persistBook(filtered, false);
        if (filtered.length === 0) {
            openAddForm();
        }
    };

    const handleSaveForm = async () => {
        setErrorMsg('');
        const check = validateStandardAddress(addrForm, { requireRecipient: true });
        if (!check.isValid) {
            setErrorMsg(check.errorMessage);
            return;
        }
        const entry = {
            id: editingId || `addr_${Date.now()}`,
            label: String(addrLabel || '🏠 บ้าน').trim(),
            isDefault: Boolean(isDefault || addressBook.length === 0),
            ...addrForm,
        };
        let nextBook;
        if (editingId) {
            nextBook = addressBook.map((a) =>
                a.id === editingId ? entry : entry.isDefault ? { ...a, isDefault: false } : a
            );
        } else {
            nextBook = [
                ...(entry.isDefault ? addressBook.map((a) => ({ ...a, isDefault: false })) : addressBook),
                entry,
            ];
        }
        if (nextBook.length > 0 && !nextBook.some((a) => a.isDefault)) {
            nextBook[0].isDefault = true;
        }
        nextBook.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
        await persistBook(nextBook, false);
        setMode('list');
    };

    return (
        <div className="fixed inset-0 bg-gray-900/75 backdrop-blur-sm z-[120] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in">
            <div className="bg-gray-50 w-full sm:max-w-lg rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col max-h-[92vh] overflow-hidden animate-in slide-in-from-bottom-full sm:zoom-in-95">
                <div className="bg-white p-4 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        {mode === 'form' && addressBook.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setErrorMsg('');
                                    setMode('list');
                                }}
                                className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors"
                            >
                                <ArrowLeft size={16} />
                            </button>
                        )}
                        <h2 className="text-sm font-black text-gray-900 flex items-center">
                            <MapPin size={18} className="mr-1.5 text-blue-600" />
                            {mode === 'list'
                                ? `สมุดที่อยู่จัดส่ง (${addressBook.length}/8)`
                                : editingId
                                    ? 'แก้ไขที่อยู่จัดส่ง'
                                    : 'เพิ่มที่อยู่จัดส่งใหม่'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsAddressModalOpen(false)}
                        className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="p-5 flex-1 overflow-y-auto space-y-3.5">
                    {errorMsg && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold p-3 rounded-xl">
                            {errorMsg}
                        </div>
                    )}

                    {mode === 'list' ? (
                        <>
                            <div className="space-y-2.5">
                                {addressBook.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`bg-white rounded-2xl p-3.5 border shadow-2xs space-y-2 transition-all ${
                                            item.isDefault ? 'border-blue-400 ring-1 ring-blue-500/20' : 'border-slate-200'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                                                    {item.label || '🏠 บ้าน'}
                                                </span>
                                                {item.isDefault && (
                                                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                                        ⭐ ที่อยู่หลัก
                                                    </span>
                                                )}
                                                {item.lat != null && item.lng != null && (
                                                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        🎯 มีพิกัด GPS
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(item)}
                                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors"
                                                    title="แก้ไข"
                                                >
                                                    <Edit3 size={14} />
                                                </button>
                                                {addressBook.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteAddress(item.id)}
                                                        disabled={isActionLoading}
                                                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                                                        title="ลบที่อยู่นี้"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-xs">
                                            <div className="font-black text-slate-900">
                                                {item.name} <span className="font-mono text-slate-500 font-bold ml-1">{item.phone}</span>
                                            </div>
                                            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                                                {formatStandardAddress(item, { includeRecipient: false })}
                                            </p>
                                        </div>

                                        {!item.isDefault && (
                                            <button
                                                type="button"
                                                disabled={isActionLoading}
                                                onClick={() => handleSetDefault(item.id)}
                                                className="text-[10.5px] font-black text-blue-600 hover:text-blue-700 flex items-center gap-1 pt-0.5 cursor-pointer"
                                            >
                                                <Star size={12} /> ตั้งเป็นที่อยู่จัดส่งหลัก
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {addressBook.length < 8 && (
                                <button
                                    type="button"
                                    onClick={openAddForm}
                                    className="w-full py-3 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/50 hover:bg-blue-50 text-blue-700 font-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    <Plus size={16} /> เพิ่มที่อยู่จัดส่งใหม่ (บ้าน / ที่ทำงาน / โรงแรม)
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => setIsAddressModalOpen(false)}
                                className="w-full py-3 rounded-2xl bg-slate-900 text-white font-black text-xs active:scale-[0.98] transition-all cursor-pointer"
                            >
                                เสร็จสิ้น
                            </button>
                        </>
                    ) : (
                        <>
                            {/* เลือกป้ายกำกับที่อยู่ */}
                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-slate-600">ป้ายกำกับที่อยู่</label>
                                <div className="flex gap-1.5 flex-wrap">
                                    {LABEL_PRESETS.map((preset) => (
                                        <button
                                            key={preset}
                                            type="button"
                                            onClick={() => setAddrLabel(preset)}
                                            className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                                                addrLabel === preset
                                                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50'
                                            }`}
                                        >
                                            {preset}
                                        </button>
                                    ))}
                                </div>
                            </div>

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

                            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    checked={isDefault}
                                    onChange={(e) => setIsDefault(e.target.checked)}
                                    className="w-4 h-4 accent-blue-600 rounded"
                                />
                                <span>ตั้งเป็นที่อยู่จัดส่งหลัก (ใช้เป็นค่าเริ่มต้นเวลาสั่งซื้อ)</span>
                            </label>

                            <button
                                type="button"
                                onClick={handleSaveForm}
                                disabled={isActionLoading}
                                className="w-full mt-2 bg-blue-600 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-blue-600/30 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center disabled:opacity-60"
                            >
                                {isActionLoading ? (
                                    <Loader2 size={18} className="animate-spin mr-2" />
                                ) : (
                                    <CheckCircle2 size={18} className="mr-2" />
                                )}
                                {isActionLoading ? 'กำลังบันทึก...' : 'บันทึกที่อยู่นี้'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
