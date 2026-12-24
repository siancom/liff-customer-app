import React, { useState, useEffect } from 'react';
import { Camera, X, CheckCircle, Save, AlertCircle } from 'lucide-react';
import { doc, updateDoc, addDoc } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { getAppCollection, getAppDoc, storage } from '../../config/firebase';
import SignaturePad from '../SignaturePad';
import StandardAddressForm from '../ui/StandardAddressForm';
import { buildCustomerAddressFirestorePayload, extractCustomerStandardAddress } from '../../utils/thaiAddress';

// Reusable Input Field Component
const InputField = ({ label, type = "text", value, onChange, placeholder, required, maxLength, error, success }) => (
  <div>
    <label className="block text-xs font-bold text-gray-500 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        className={`w-full bg-slate-50 border ${error ? 'border-red-400' : success ? 'border-green-400' : 'border-slate-200'} rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${success ? 'pr-10' : ''}`}
      />
      {success && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
          <CheckCircle size={18} />
        </div>
      )}
    </div>
    {error && <p className="text-red-500 text-[10px] mt-1 font-bold">{error}</p>}
  </div>
);

export default function VipRegistrationModal({ isOpen, onClose, customerData, showToast, dbCustomersRaw }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    nickname: '',
    idCard: '',
    dob: '',
    age: '',
    gender: 'หญิง',
    addressNo: '',
    village: '',
    soi: '',
    road: '',
    subDistrict: '',
    district: '',
    province: '',
    zipcode: '',
    phone: '',
    email: ''
  });
  
  const [cardImage, setCardImage] = useState(null);
  const [signatureImage, setSignatureImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [phoneWarning, setPhoneWarning] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [referralCode, setReferralCode] = useState('');

  useEffect(() => {
    if (isOpen && !customerData) {
      try {
        const pending = localStorage.getItem('iris_pending_ref_code') || '';
        if (pending) setReferralCode(pending);
      } catch {}
    }
  }, [isOpen, customerData]);

  useEffect(() => {
    if (isOpen && customerData) {
      const extracted = extractCustomerStandardAddress(customerData);
      const fullName = String(customerData.name || customerData['ชื่อ'] || '').trim();
      setFormData(prev => ({
        ...prev,
        firstName: customerData.firstName || fullName.split(' ')[0] || '',
        lastName: customerData.lastName || fullName.split(' ').slice(1).join(' ') || '',
        phone: customerData.cleanPhone || customerData.เบอร์โทร || '',
        addressNo: extracted.addressNo || prev.addressNo,
        subDistrict: extracted.subDistrict || prev.subDistrict,
        district: extracted.district || prev.district,
        province: extracted.province || prev.province,
        zipcode: extracted.zipcode || prev.zipcode,
      }));
    }
  }, [isOpen, customerData]);

  useEffect(() => {
    const phone = formData.phone || '';
    const cleanPhone = phone.replace(/\D/g, '');

    if (!cleanPhone) {
      setPhoneWarning('');
      setIsPhoneValid(false);
      return;
    }

    if (cleanPhone.length < 10) {
      setPhoneWarning('เบอร์โทรศัพท์ไม่ครบ 10 หลัก');
      setIsPhoneValid(false);
      return;
    }

    if (!customerData && dbCustomersRaw) {
      const exists = dbCustomersRaw.some(c => {
        const p = c.เบอร์โทร || c.computedPhone || c.phone || c.cleanPhone || '';
        return p.replace(/\D/g, '') === cleanPhone;
      });
      if (exists) {
        setPhoneWarning('เบอร์โทรศัพท์นี้มีในระบบแล้ว กรุณาเข้าสู่ระบบแทน');
        setIsPhoneValid(false);
      } else {
        setPhoneWarning('');
        setIsPhoneValid(true);
      }
    } else {
      setPhoneWarning('');
      setIsPhoneValid(true);
    }
  }, [formData.phone, customerData, dbCustomersRaw]);

  if (!isOpen) return null;

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 600;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              width = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setCardImage(dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDobChange = (e) => {
    const val = e.target.value;
    let newAge = formData.age;
    
    const yearMatch = val.match(/\d{4}/);
    if (yearMatch) {
      const year = parseInt(yearMatch[0], 10);
      const currentYearCE = new Date().getFullYear();
      if (year > 2400 && year <= currentYearCE + 543) {
        newAge = String(currentYearCE + 543 - year);
      } else if (year > 1900 && year <= currentYearCE) {
        newAge = String(currentYearCE - year);
      }
    }
    
    setFormData({...formData, dob: val, age: newAge});
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    if (!formData.firstName || !formData.lastName || !formData.nickname || !formData.phone) {
      setErrorMsg('กรุณากรอกชื่อ นามสกุล ชื่อเล่น และเบอร์โทรศัพท์');
      return;
    }
    if (phoneWarning) {
      setErrorMsg('กรุณาแก้ไขเบอร์โทรศัพท์ เนื่องจากมีในระบบแล้ว');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Determine if new customer or VIP upgrade
      const isNewCustomer = !customerData;
      let targetCustomerId = customerData?.id;

      const computedName = `${formData.firstName} ${formData.lastName}`.trim();
      const standardAddrPayload = buildCustomerAddressFirestorePayload({
        name: computedName,
        phone: formData.phone,
        addressNo: [formData.addressNo, formData.village, formData.soi, formData.road].filter(Boolean).join(' ').trim(),
        subDistrict: formData.subDistrict,
        district: formData.district,
        province: formData.province,
        zipcode: formData.zipcode,
      });

      // 2. Create customer record first if new
      if (isNewCustomer) {
         const newDocRef = await addDoc(getAppCollection('customers'), {
            "ชื่อ": computedName,
            "เบอร์โทร": formData.phone,
            computedName: computedName,
            computedPhone: formData.phone,
            nickname: formData.nickname,
            idCard: formData.idCard,
            dob: formData.dob,
            age: formData.age,
            gender: formData.gender,
            ...standardAddrPayload,
            village: formData.village,
            soi: formData.soi,
            road: formData.road,
            email: formData.email,
            createdAt: new Date(),
            updatedAt: new Date()
         });
         targetCustomerId = newDocRef.id;
      }

      // 3. Upload Images to Storage
      let cardUrl = '';
      let sigUrl = '';
      
      if (cardImage) {
        const cardRef = ref(storage, `customer_documents/${targetCustomerId}/vip_card_${Date.now()}.jpg`);
        await uploadString(cardRef, cardImage, 'data_url');
        cardUrl = await getDownloadURL(cardRef);
      }
      
      if (signatureImage) {
        const sigRef = ref(storage, `customer_documents/${targetCustomerId}/vip_sig_${Date.now()}.png`);
        await uploadString(sigRef, signatureImage, 'data_url');
        sigUrl = await getDownloadURL(sigRef);
      }

      // 4. Save document records
      if (cardUrl) {
        await addDoc(getAppCollection('customer_documents'), {
          customerId: targetCustomerId,
          title: 'รูปถ่ายบัตรสมาชิก (จากแอป)',
          fileUrl: cardUrl,
          createdAt: new Date(),
          uploadedBy: 'Customer (LIFF)'
        });
      }
      if (sigUrl) {
        await addDoc(getAppCollection('customer_documents'), {
          customerId: targetCustomerId,
          title: 'ลายเซ็น (จากแอป)',
          fileUrl: sigUrl,
          createdAt: new Date(),
          uploadedBy: 'Customer (LIFF)'
        });
      }

      // 5. Update customer details in customers collection (ONLY if existing)
      if (!isNewCustomer) {
        const customerRef = getAppDoc('customers', targetCustomerId);
        await updateDoc(customerRef, {
          "ชื่อ": computedName, // Maintain backward compatibility
          "เบอร์โทร": formData.phone,
          computedName: computedName,
          computedPhone: formData.phone,
          nickname: formData.nickname,
          idCard: formData.idCard,
          dob: formData.dob,
          age: formData.age,
          gender: formData.gender,
          ...standardAddrPayload,
          village: formData.village,
          soi: formData.soi,
          road: formData.road,
          email: formData.email,
          updatedAt: new Date()
        });
      }

      // 6. Create VIP Upgrade Request / New Registration Request
      await addDoc(getAppCollection('vip_upgrade_requests'), {
        customerPhone: formData.phone,
        customerName: computedName,
        customerId: targetCustomerId,
        currentPoints: customerData?.totalEarnedPoints || 0,
        requestDate: new Date().toISOString(),
        status: 'pending',
        hasDocuments: true,
        isNewCustomer: isNewCustomer,
        referralCode: isNewCustomer ? referralCode.trim().toUpperCase() : '',
      });

      // 7. Claim Referral Reward (Tier 1 + Milestone check) if new customer used a referral code
      let refSuccessMsg = '';
      if (isNewCustomer && referralCode.trim()) {
        try {
          const refRes = await fetch(
            'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/claimReferralOnSignup',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                referralCode: referralCode.trim().toUpperCase(),
                refereeId: targetCustomerId,
                refereeName: computedName,
                refereePhone: formData.phone,
              }),
            }
          );
          const refData = await refRes.json().catch(() => ({}));
          if (refRes.ok && refData.ok) {
            try { localStorage.removeItem('iris_pending_ref_code'); } catch {}
            refSuccessMsg = refData.refereeCoupon
              ? ` 🎁 รับคูปองต้อนรับ ฿${refData.signupRefereeReward || 100} (${refData.refereeCoupon}) เข้ากระเป๋าแล้ว!`
              : ' 🎁 เชื่อมรหัสชวนเพื่อนสำเร็จ!';
          }
        } catch (refErr) {
          console.warn('Referral claim warning:', refErr);
        }
      }

      showToast(
        isNewCustomer
          ? `ลงทะเบียนเรียบร้อยแล้ว!${refSuccessMsg}`
          : 'ส่งคำขออัปเกรด VIP เรียบร้อยแล้ว แอดมินจะตรวจสอบข้อมูลเร็วๆ นี้',
        'success'
      );
      onClose();
    } catch (err) {
      console.error("Submission error:", err);
      setErrorMsg('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง (' + err.message + ')');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-teal-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center">
              <CheckCircle size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-800">{customerData ? "ข้อมูลผู้สมัคร VIP" : "ลงทะเบียนลูกค้าใหม่"}</h2>
              <p className="text-xs text-slate-500">{customerData ? "อัปเกรดระดับสมาชิก" : "กรอกประวัติเพื่อรับสิทธิพิเศษ"}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 bg-white space-y-5">
          
          {errorMsg && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-bold flex items-start gap-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="bg-orange-50 p-3 rounded-xl border border-orange-100 text-orange-800 text-xs mb-4 leading-relaxed">
            {customerData ? "กรุณากรอกข้อมูลส่วนตัวให้ครบถ้วน ถ่ายรูปบัตรสมาชิก และเซ็นชื่อเพื่อใช้ประกอบการพิจารณาอัปเกรดเป็น VIP" : "กรุณากรอกข้อมูลส่วนตัวให้ครบถ้วนเพื่อลงทะเบียน ถ่ายรูปบัตรประชาชนหรือบัตรอื่นๆ และเซ็นชื่อยืนยัน"}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField label="ชื่อ" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} required />
            <InputField label="นามสกุล" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} required />
            <InputField label="ชื่อเล่น" value={formData.nickname} onChange={e => setFormData({...formData, nickname: e.target.value})} required />
            <InputField label="เบอร์โทร" value={formData.phone} onChange={e => {
              const val = e.target.value.replace(/\D/g, '');
              if (val.length <= 10) setFormData({...formData, phone: val});
            }} required error={phoneWarning} success={isPhoneValid} maxLength={10} />
            <InputField label="วัน/เดือน/ปีเกิด" value={formData.dob} onChange={handleDobChange} placeholder="วว/ดด/ปปปป (พ.ศ.)" />
            <div className="grid grid-cols-2 gap-2">
              <InputField label="อายุ" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} type="number" />
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">เพศ</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                  <option value="หญิง">หญิง</option>
                  <option value="ชาย">ชาย</option>
                  <option value="อื่นๆ">อื่นๆ</option>
                </select>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-3">
            <h4 className="font-bold text-sm text-gray-700">ที่อยู่ผู้สมัคร / ที่อยู่จัดส่งมาตรฐาน</h4>
            <StandardAddressForm
              value={{
                addressNo: formData.addressNo,
                subDistrict: formData.subDistrict,
                district: formData.district,
                province: formData.province,
                zipcode: formData.zipcode,
              }}
              onChange={(next) =>
                setFormData({
                  ...formData,
                  addressNo: next.addressNo,
                  subDistrict: next.subDistrict,
                  district: next.district,
                  province: next.province,
                  zipcode: next.zipcode,
                })
              }
              showRecipient={false}
              showSmartPaste={true}
              showPreview={true}
              compact={true}
              accentColor="orange"
            />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <InputField label="เลขบัตรประชาชน" value={formData.idCard} onChange={e => setFormData({...formData, idCard: e.target.value})} maxLength={13} />
              <InputField label="E-mail" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>

            {!customerData && (
              <div className="bg-indigo-50/80 border border-indigo-200 rounded-2xl p-3.5 mt-2">
                <label className="block text-xs font-black text-indigo-800 mb-1">
                  🎁 รหัสชวนเพื่อน (ถ้ามี) — รับคูปองส่วนลดต้อนรับทันที!
                </label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="เช่น REF-1234"
                  className="w-full bg-white border border-indigo-200 rounded-xl px-3.5 py-2 text-sm font-mono font-bold text-indigo-700 uppercase focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <p className="text-[10px] text-indigo-600/80 mt-1">
                  กรอกรหัสจากเพื่อนที่แนะนำ เพื่อรับคูปองส่วนลดอัตโนมัติเข้ากระเป๋าทั้งคุณและเพื่อน
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h4 className="font-bold text-sm text-gray-700 mb-3">รูปถ่ายบัตรสมาชิกจริง</h4>
            <div className="flex items-center gap-4">
              {cardImage ? (
                <div className="relative w-32 h-20 rounded-lg overflow-hidden border border-gray-200">
                  <img src={cardImage} alt="Card Preview" className="w-full h-full object-cover" />
                  <button onClick={() => setCardImage(null)} className="absolute top-1 right-1 bg-white rounded-full p-0.5 text-red-500 shadow"><X size={14} /></button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Camera className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-xs text-gray-500 font-bold">กดเพื่อถ่ายรูป หรืออัปโหลดบัตรสมาชิก</p>
                  </div>
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                </label>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h4 className="font-bold text-sm text-gray-700 mb-3">ลายเซ็นลูกค้า</h4>
            <SignaturePad label="เซ็นชื่อที่นี่" onSigned={setSignatureImage} />
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-gray-50">
          <button 
            onClick={handleSubmit} 
            disabled={isSubmitting}
            className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-black rounded-xl shadow-lg shadow-teal-500/30 flex justify-center items-center gap-2 active:scale-95 transition-all"
          >
            {isSubmitting ? (
              <>กำลังส่งข้อมูล...</>
            ) : (
              <><Save size={20} /> {customerData ? "ยืนยันการส่งข้อมูลอัปเกรด VIP" : "ยืนยันการลงทะเบียน"}</>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
