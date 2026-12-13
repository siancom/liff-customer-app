import React, { useState, useEffect } from 'react';
import { 
  X, BookOpen, Star, CalendarDays, HelpCircle, ChevronRight, MessageCircle, AlertCircle, 
  ShoppingBag, Wallet, Package, Truck, CheckCircle2, XCircle, Gift, Sparkles, Zap, Cake, Ticket, TrendingUp, Calendar,
  Clock, MapPin, QrCode, ShieldCheck, Bell
} from 'lucide-react';

export default function HelpCenterModal({ isOpen, onClose, initialTopic = null }) {
  const [activeTopic, setActiveTopic] = useState(initialTopic);

  useEffect(() => {
    if (initialTopic) {
      setActiveTopic(initialTopic);
    }
  }, [initialTopic, isOpen]);

  if (!isOpen) return null;

  const topics = [
    {
      id: 'usage',
      icon: <BookOpen className="text-blue-500" />,
      title: 'การใช้งานแอปพลิเคชัน',
      content: (
        <div className="space-y-3 text-sm text-gray-600">
          <p><strong>เมนูต่างๆ ของแอป:</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong className="text-gray-800">คอร์สของฉัน:</strong> ตรวจสอบรายการคอร์สที่คุณมี จำนวนคงเหลือ และประวัติการใช้งาน</li>
            <li><strong className="text-gray-800">ร้านค้า:</strong> เลือกซื้อสินค้าและบริการเพิ่มเติม</li>
            <li><strong className="text-gray-800">จองคิว:</strong> นัดหมายเพื่อเข้ารับบริการล่วงหน้า</li>
            <li><strong className="text-gray-800">สิทธิพิเศษ:</strong> เช็คคะแนนสะสม แลกของรางวัล และร่วมสนุกกับกิจกรรม</li>
            <li><strong className="text-gray-800">บัญชี:</strong> ตรวจสอบประวัติยอดสะสมและตั้งค่าบัญชี</li>
          </ul>
        </div>
      )
    },
    {
      id: 'shopping',
      icon: <ShoppingBag className="text-teal-500" />,
      title: 'การสั่งซื้อสินค้าและชำระเงิน',
      content: (
        <div className="space-y-4 text-xs sm:text-sm text-slate-700">
          {/* Hero Banner */}
          <div className="bg-gradient-to-br from-teal-500 via-emerald-600 to-cyan-600 rounded-2xl p-4 text-white shadow-sm relative overflow-hidden">
            <span className="bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-1.5">
              <ShoppingBag size={11} /> ช้อปตรงจากคลินิก ของแท้ 100%
            </span>
            <h4 className="text-base font-black text-white leading-snug">
              สั่งซื้อง่าย ได้ราคาสมาชิก + สะสมแต้มทันที
            </h4>
            <p className="text-[11px] text-teal-50 mt-1 leading-relaxed">
              รองรับทั้งโอนเงิน เก็บเงินปลายทาง (COD) และแบ่งจ่ายตรงกับร้าน 0% พร้อมจัดส่งถึงบ้านหรือรับที่คลินิก
            </p>
          </div>

          {/* ภาพประกอบ 4 ขั้นตอนการสั่งซื้อสินค้า */}
          <div className="rounded-2xl overflow-hidden border border-teal-200/80 bg-white shadow-xs">
            <img
              src="/help/shopping-guide-steps.jpg"
              alt="ภาพประกอบขั้นตอนการสั่งซื้อสินค้า Iris Clinic"
              className="w-full h-auto block object-cover"
              loading="lazy"
            />
            <div className="px-3 py-2 bg-teal-50/70 border-t border-teal-100 grid grid-cols-2 gap-1 text-[10px] font-bold text-teal-900">
              <span>1. เลือกสินค้าลงตะกร้า</span>
              <span>2. ใช้คูปอง & ระบุที่อยู่จัดส่ง</span>
              <span>3. เลือกวิธีชำระเงินที่สะดวก</span>
              <span>4. รอรับพัสดุ & รับแต้มสะสม</span>
            </div>
          </div>

          {/* สิทธิ์ส่วนลดสมาชิก VIP อัตโนมัติ */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-2xl p-3.5 space-y-2">
            <div className="font-black text-emerald-950 text-xs flex items-center gap-1.5">
              <Sparkles size={14} className="text-emerald-600" /> ส่วนลดสมาชิก VIP อัตโนมัติ (เมื่อยืนยันสมาชิกแล้ว)
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-white p-2.5 rounded-xl border border-emerald-200/70">
                <div className="font-black text-emerald-700">แบรนด์ IRIS</div>
                <div className="text-lg font-black text-emerald-600 leading-tight">ลด 25%</div>
                <div className="text-[10px] text-slate-500">คำนวณราคาสมาชิกให้อัตโนมัติ</div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-teal-200/70">
                <div className="font-black text-teal-700">PUREFRESH & JENESS</div>
                <div className="text-lg font-black text-teal-600 leading-tight">ลด 20%</div>
                <div className="text-[10px] text-slate-500">คำนวณราคาสมาชิกให้อัตโนมัติ</div>
              </div>
            </div>
            <p className="text-[10px] text-slate-500">
              * ยกเว้น <strong>สบู่มินิ</strong> และ <strong>สินค้าประเภทซอง</strong> จำหน่ายในราคาเต็ม (ไม่ร่วมส่วนลดสมาชิก)
            </p>
          </div>

          {/* ขั้นตอนการสั่งซื้อ 5 ขั้นตอน พร้อมภาพจำลองหน้าจอจริง */}
          <div className="space-y-3">
            <div className="font-black text-slate-800 text-xs flex items-center gap-1.5">
              <TrendingUp size={14} className="text-teal-600" /> ขั้นตอนการสั่งซื้อสินค้า (5 ขั้นตอนง่ายๆ)
            </div>

            {/* Step 1 */}
            <div className="bg-teal-50/60 border border-teal-200/80 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">1</div>
                <div className="flex-1">
                  <strong className="text-teal-950 font-black text-xs block">เลือกสินค้าจากแท็บ "ร้านค้า" ใส่ตะกร้า</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    กดเมนู <strong>"ร้านค้า"</strong> เลือกดูสินค้าตามหมวดหมู่หรือค้นหาชื่อสินค้า กดดูรายละเอียดและวิธีใช้ จากนั้นกด <strong>"+ ใส่ตะกร้า"</strong> (สมาชิก VIP จะเห็นป้ายราคาสมาชิกแสดงให้ทันที)
                  </p>
                </div>
              </div>
              {/* UI Preview Step 1 */}
              <div className="bg-white rounded-xl border border-teal-100 p-2.5 flex items-center justify-between gap-2 shadow-2xs">
                <div className="min-w-0">
                  <span className="inline-block text-[9px] font-black px-1.5 py-0.5 rounded bg-teal-500 text-white mb-0.5">ราคาสมาชิก</span>
                  <div className="text-[11px] font-black text-slate-800 truncate">ครีมบำรุง / เซรั่ม Iris Clinic</div>
                  <div className="text-[10px] text-teal-600 font-black">฿330 <span className="text-slate-400 line-through font-normal">฿440</span></div>
                </div>
                <span className="px-2.5 py-1.5 rounded-lg bg-teal-600 text-white text-[10px] font-black shrink-0">+ ใส่ตะกร้า</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">2</div>
                <div className="flex-1">
                  <strong className="text-amber-950 font-black text-xs block">ตรวจสอบตะกร้า & กดใช้คูปองส่วนลด</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    กดไอคอน <strong>ตะกร้าสินค้า</strong> ปรับจำนวนชิ้นตามต้องการ แล้วกดเลือก <strong>คูปองส่วนลด</strong> ที่คุณเก็บไว้ (เช่น คูปองสมาชิก หรือคูปองวันเกิด) ระบบจะหักส่วนลดให้อัตโนมัติ
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-amber-200/70 px-3 py-2 flex items-center justify-between text-[10px]">
                <span className="font-bold text-amber-800 flex items-center gap-1"><Ticket size={13} className="text-amber-500" /> คูปองส่วนลดของคุณ</span>
                <span className="font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">ใช้ได้ทันที</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">3</div>
                <div className="flex-1">
                  <strong className="text-blue-950 font-black text-xs block">เลือกวิธีรับสินค้า (จัดส่งถึงบ้าน / รับที่คลินิก)</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    เลือก <strong>จัดส่งพัสดุถึงบ้าน</strong> โดยกรอกชื่อ เบอร์โทร และที่อยู่ให้ครบถ้วน (บ้านเลขที่/ตำบล/อำเภอ/จังหวัด/รหัสไปรษณีย์) หรือเลือก <strong>รับสินค้าที่คลินิก</strong> (สาขาเฉวง / สาขาละไม)
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <div className="bg-white rounded-xl border-2 border-blue-500 p-2 text-center font-black text-blue-700">🚚 จัดส่งถึงบ้าน</div>
                <div className="bg-white rounded-xl border border-slate-200 p-2 text-center font-bold text-slate-500">🏥 รับที่คลินิก</div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-indigo-50/60 border border-indigo-200/80 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">4</div>
                <div className="flex-1">
                  <strong className="text-indigo-950 font-black text-xs block">เลือกช่องทางชำระเงินที่สะดวก</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    คลินิกรองรับช่องทางชำระเงินที่ยืดหยุ่น เลือกได้ตามความสะดวก:
                  </p>
                </div>
              </div>
              {/* UI Preview Payment Methods */}
              <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                <div className="bg-white p-2.5 rounded-xl border border-indigo-100 flex items-start gap-2">
                  <span className="text-base leading-none mt-0.5">📲</span>
                  <div>
                    <strong className="text-slate-800 block">โอนเงิน / PromptPay (แนบสลิป)</strong>
                    <span className="text-[10px] text-slate-500">โอนเข้าบัญชีคลินิกโดยตรงแล้วอัปโหลดรูปสลิปในหน้าสั่งซื้อ</span>
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-orange-200/80 flex items-start gap-2">
                  <span className="text-base leading-none mt-0.5">🚚</span>
                  <div>
                    <strong className="text-orange-800 block">เก็บเงินปลายทาง (COD)</strong>
                    <span className="text-[10px] text-slate-500">จ่ายเงินสดกับพนักงานขนส่งตอนรับพัสดุ (แสดงค่าธรรมเนียม COD ชัดเจนก่อนยืนยัน)</span>
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-indigo-200/80 flex items-start gap-2">
                  <span className="text-base leading-none mt-0.5">💳</span>
                  <div>
                    <strong className="text-indigo-800 block">แบ่งจ่ายตรงกับร้าน (0% ตามสถานะสมาชิก)</strong>
                    <span className="text-[10px] text-slate-500">ผ่อน 2 หรือ 3 งวด ไม่ต้องใช้บัตรเครดิต จ่ายงวดแรกพร้อมแนบสลิปทันทีตามวงเงินสมาชิก</span>
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-start gap-2">
                  <span className="text-base leading-none mt-0.5">🏥</span>
                  <div>
                    <strong className="text-slate-800 block">จ่ายหน้าคลินิก / หักวงเงินเครดิต</strong>
                    <span className="text-[10px] text-slate-500">ชำระเมื่อมารับสินค้าที่สาขา หรือใช้วงเงินเครดิตสะสมในบัญชี</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 5 */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">5</div>
                <div className="flex-1">
                  <strong className="text-emerald-950 font-black text-xs block">ติดตามพัสดุผ่าน LINE & รับคะแนนสะสมอัตโนมัติ</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    เมื่อร้านจัดส่งพัสดุแล้ว ระบบจะส่ง <strong>เลขพัสดุแจ้งเตือนทาง LINE</strong> และดูสถานะได้ตลอดที่ <strong>"บัญชี → คำสั่งซื้อของฉัน"</strong> พร้อมรับ <strong>1 Iris Point ทุก 100 บาท</strong> และสะสมยอดอัปเกรด VIP ทันที
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-emerald-200 px-3 py-2 flex items-center justify-between text-[10px]">
                <span className="font-bold text-emerald-800 flex items-center gap-1"><Truck size={13} className="text-emerald-600" /> แจ้งเลขพัสดุอัตโนมัติทาง LINE</span>
                <span className="font-black text-teal-700">+1 แต้ม / 100฿</span>
              </div>
            </div>
          </div>

          {/* ข้อควรรู้เพิ่มเติม */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-1.5">
            <div className="font-black text-slate-800 text-xs flex items-center gap-1.5">
              <AlertCircle size={14} className="text-slate-500" /> ข้อควรรู้เพิ่มเติม
            </div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600 leading-relaxed">
              <li>กรุณาตรวจสอบชื่อ-เบอร์โทรและที่อยู่จัดส่งให้ถูกต้องก่อนกดยืนยันคำสั่งซื้อ</li>
              <li>กรณีโอนเงิน กรุณาแนบสลิปที่เห็นยอดเงินและเวลาชัดเจน เพื่อให้แอดมินอนุมัติและจัดส่งได้รวดเร็ว</li>
              <li>หากต้องการแก้ไขที่อยู่หรือยกเลิกคำสั่งซื้อ กรุณาแจ้งแอดมินผ่านแชท LINE ก่อนที่ทางร้านจะทำการส่งมอบพัสดุให้ขนส่ง</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'order_status',
      icon: <ShoppingBag className="text-purple-500" />,
      title: 'ความหมายของสถานะคำสั่งซื้อ',
      content: (
        <div className="space-y-4 text-sm text-gray-600">
          <p>ระบบของเรามีสถานะคำสั่งซื้อ 5 สถานะหลัก ดังนี้:</p>
          <div className="space-y-3">
            <div className="flex items-start gap-3 bg-orange-50 p-3 rounded-xl border border-orange-100">
              <div className="p-2 bg-white rounded-full text-orange-500 shadow-sm shrink-0"><Wallet size={18} strokeWidth={2.5}/></div>
              <div>
                <strong className="text-orange-700 block mb-0.5">ที่ต้องชำระ (รอชำระเงิน)</strong>
                <span className="text-xs text-orange-800/80">คำสั่งซื้อได้รับการบันทึกแล้ว แต่ยังไม่ได้รับการยืนยันการชำระเงิน กรุณาชำระเงินและแจ้งสลิปเพื่อให้แอดมินดำเนินการต่อ</span>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-xl border border-blue-100">
              <div className="p-2 bg-white rounded-full text-blue-500 shadow-sm shrink-0"><Package size={18} strokeWidth={2.5}/></div>
              <div>
                <strong className="text-blue-700 block mb-0.5">ที่ต้องจัดส่ง (รอดำเนินการ)</strong>
                <span className="text-xs text-blue-800/80">แอดมินได้รับยอดเงินและยืนยันคำสั่งซื้อแล้ว กำลังอยู่ในขั้นตอนการจัดเตรียมสินค้าหรือบรรจุลงกล่อง</span>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-indigo-50 p-3 rounded-xl border border-indigo-100">
              <div className="p-2 bg-white rounded-full text-indigo-500 shadow-sm shrink-0"><Truck size={18} strokeWidth={2.5}/></div>
              <div>
                <strong className="text-indigo-700 block mb-0.5">ที่ต้องได้รับ (กำลังจัดส่ง)</strong>
                <span className="text-xs text-indigo-800/80">พัสดุถูกส่งมอบให้บริษัทขนส่งแล้ว คุณสามารถติดตามสถานะการจัดส่งได้จากรายละเอียดคำสั่งซื้อ</span>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-emerald-50 p-3 rounded-xl border border-emerald-100">
              <div className="p-2 bg-white rounded-full text-emerald-500 shadow-sm shrink-0"><CheckCircle2 size={18} strokeWidth={2.5}/></div>
              <div>
                <strong className="text-emerald-700 block mb-0.5">สำเร็จแล้ว</strong>
                <span className="text-xs text-emerald-800/80">คำสั่งซื้อเสร็จสมบูรณ์ สินค้าถูกจัดส่งถึงมือผู้รับเรียบร้อยแล้ว หรือกรณีเป็นคอร์ส ระบบได้เพิ่มเข้าบัญชีของคุณแล้ว</span>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-red-50 p-3 rounded-xl border border-red-100">
              <div className="p-2 bg-white rounded-full text-red-500 shadow-sm shrink-0"><XCircle size={18} strokeWidth={2.5}/></div>
              <div>
                <strong className="text-red-700 block mb-0.5">ยกเลิกรายการ</strong>
                <span className="text-xs text-red-800/80">คำสั่งซื้อถูกยกเลิก หากมีการชำระเงินแล้ว กรุณาติดต่อแอดมินเพื่อตรวจสอบการคืนเงินหรือเปลี่ยนแปลงรายการ</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'points',
      icon: <Star className="text-amber-500" />,
      title: 'การสะสมคะแนนและแลกรางวัล (Iris Points Guide)',
      content: (
        <div className="space-y-4 text-xs sm:text-sm text-slate-700">
          {/* Header Highlight Banner */}
          <div className="bg-gradient-to-br from-teal-500 via-teal-600 to-emerald-600 rounded-2xl p-4 text-white shadow-sm relative overflow-hidden">
            <span className="bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-1.5">
              <Sparkles size={11} className="text-yellow-300 fill-yellow-300" /> สิทธิประโยชน์สมาชิก Iris Clinic
            </span>
            <h4 className="text-base font-black text-white leading-snug">
              ทุกยอดการชำระเงิน เปลี่ยนเป็นความคุ้มค่า!
            </h4>
            <p className="text-[11px] text-teal-50 mt-1 opacity-90 leading-relaxed">
              ทุกครั้งที่คุณใช้บริการ ระบบจะคำนวณคะแนนสะสมให้อัตโนมัติทันที <strong>100 บาท = 1 Iris Point</strong>
            </p>
          </div>

          {/* 3 Step Visual Diagram */}
          <div className="space-y-2.5">
            <div className="font-black text-slate-800 text-xs flex items-center gap-1.5">
              <TrendingUp size={14} className="text-teal-600" /> ขั้นตอนการสะสมและแลกรับรางวัล
            </div>

            {/* Step 1 */}
            <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-3 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                1
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <strong className="text-teal-950 font-black text-xs">ชำระค่าบริการ / ซื้อสินค้า</strong>
                  <span className="text-[10px] font-black bg-teal-200/80 text-teal-800 px-2 py-0.2 rounded-full">100 ฿ = 1 แต้ม</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  ชำระผ่านเงินสด โอนเงิน หรือบัตรเครดิต รับแต้มสะสมอัตโนมัติ (เช่น ยอด 2,000 บ. = 20 แต้ม)
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                2
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <strong className="text-amber-950 font-black text-xs">รับคะแนนคูณสอง (Double Points x2)</strong>
                  <span className="text-[10px] font-black bg-amber-200 text-amber-900 px-2 py-0.2 rounded-full">แต้ม x2</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  🌟 <strong>วันเลขเบิ้ล:</strong> (1/1, 2/2, 3/3, 11/11, 12/12) รับแต้ม 2 เท่าทุกบิล!<br />
                  🎂 <strong>ตลอดทั้งเดือนเกิดของคุณ:</strong> ทุกยอดซื้อในเดือนเกิด รับคะแนน 2 เท่าอัตโนมัติ
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-xl p-3 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                3
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <strong className="text-indigo-950 font-black text-xs">แลกรับของรางวัลที่เมนู "สิทธิพิเศษ"</strong>
                  <span className="text-[10px] font-black bg-indigo-200 text-indigo-900 px-2 py-0.2 rounded-full">สิทธิพิเศษ</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  นำคะแนนไปแลกเป็น <strong>คูปองส่วนลด, ทรีตเมนต์/มาร์คหน้าฟรี, หมุนวงล้อลุ้นโชค</strong> หรือรับผลิตภัณฑ์เวชสำอางกลับบ้าน
                </p>
              </div>
            </div>
          </div>

          {/* Member Tiers summary */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5">
            <strong className="text-slate-800 block text-xs font-black">ระดับสมาชิก Iris Member Tiers:</strong>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="font-bold text-slate-800">🥉 Member:</span> สมาชิกแรกเข้า สะสมแต้มได้ทันที
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="font-bold text-blue-700">🥈 Silver:</span> ยอด 10,000+ จองคิว Priority
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="font-bold text-amber-700">🥇 Gold:</span> ยอด 30,000+ ลด 10% + ของขวัญ
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="font-bold text-purple-700">👑 VIP:</span> ยอด 100,000+ สิทธิพิเศษสูงสุด
              </div>
            </div>
          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/80">
            <p className="text-xs text-amber-900 flex items-start gap-1.5">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
              <span>คะแนนสะสมและสถานะสมาชิกคำนวณจากยอดชำระจริง ตรวจสอบประวัติคะแนนได้ตลอดเวลาที่เมนูสิทธิพิเศษ</span>
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'booking',
      icon: <CalendarDays className="text-emerald-500" />,
      title: 'การนัดหมายและจองคิว',
      content: (
        <div className="space-y-4 text-xs sm:text-sm text-slate-700">
          {/* Hero Banner + ภาพประกอบ SVG */}
          <div className="bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 rounded-2xl p-4 text-white shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0 z-10">
                <span className="bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-1.5">
                  <CalendarDays size={11} /> คู่มือจองคิวออนไลน์ 24 ชม.
                </span>
                <h4 className="text-base font-black text-white leading-snug">
                  จองคิวง่าย เช็กเวลาว่างได้ทันที
                </h4>
                <p className="text-[11px] text-emerald-50 mt-1 leading-relaxed">
                  เลือกสาขา คอร์ส และรอบเวลาที่สะดวกด้วยตัวเอง รับบัตรคิว QR Code พร้อมแจ้งเตือนผ่าน LINE
                </p>
              </div>
              {/* Custom SVG Illustration */}
              <svg viewBox="0 0 110 100" className="w-24 h-22 shrink-0 drop-shadow-md" aria-hidden="true">
                <defs>
                  <linearGradient id="bkPhoneBg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#ecfdf5" />
                  </linearGradient>
                </defs>
                <circle cx="55" cy="52" r="44" fill="rgba(255,255,255,0.14)" />
                <rect x="26" y="10" width="58" height="82" rx="12" fill="url(#bkPhoneBg)" stroke="#a7f3d0" strokeWidth="2" />
                <rect x="44" y="15" width="22" height="3.5" rx="1.75" fill="#cbd5e1" />
                <rect x="33" y="24" width="44" height="14" rx="5" fill="#10b981" />
                <circle cx="41" cy="31" r="3" fill="#ffffff" />
                <rect x="47" y="29" width="23" height="4" rx="2" fill="rgba(255,255,255,0.9)" />
                {/* Calendar mini grid */}
                <rect x="34" y="43" width="12" height="10" rx="3" fill="#d1fae5" />
                <rect x="49" y="43" width="12" height="10" rx="3" fill="#10b981" />
                <rect x="64" y="43" width="12" height="10" rx="3" fill="#d1fae5" />
                <rect x="34" y="56" width="12" height="10" rx="3" fill="#d1fae5" />
                <rect x="49" y="56" width="12" height="10" rx="3" fill="#d1fae5" />
                <rect x="64" y="56" width="12" height="10" rx="3" fill="#fef3c7" />
                {/* Bottom confirm bar */}
                <rect x="34" y="72" width="42" height="11" rx="5.5" fill="#0d9488" />
                <rect x="45" y="76" width="20" height="3" rx="1.5" fill="#ffffff" />
                {/* Floating green check badge */}
                <circle cx="84" cy="24" r="12" fill="#facc15" stroke="#ffffff" strokeWidth="2.5" />
                <path d="M79 24.5 L82.5 28 L89.5 20.5" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* ภาพประกอบ 4 ขั้นตอนการจองคิว */}
          <div className="rounded-2xl overflow-hidden border border-emerald-200/80 bg-white shadow-xs">
            <img
              src="/help/booking-guide-steps.jpg"
              alt="ภาพประกอบขั้นตอนการจองคิว Iris Clinic"
              className="w-full h-auto block object-cover"
              loading="lazy"
            />
            <div className="px-3 py-2 bg-emerald-50/70 border-t border-emerald-100 grid grid-cols-2 gap-1 text-[10px] font-bold text-emerald-900">
              <span>1. เลือกคอร์ส / บริการที่ต้องการ</span>
              <span>2. เลือกวันและรอบเวลาที่ว่าง</span>
              <span>3. โชว์ QR Code เช็กอินหน้าร้าน</span>
              <span>4. เข้ารับบริการอย่างผ่อนคลาย</span>
            </div>
          </div>

          {/* ขั้นตอนการจองคิว 4 ขั้นตอน พร้อมภาพจำลองหน้าจอจริง */}
          <div className="space-y-3">
            <div className="font-black text-slate-800 text-xs flex items-center gap-1.5">
              <Sparkles size={14} className="text-emerald-600" /> ขั้นตอนการจองคิว (4 ขั้นตอนง่ายๆ)
            </div>

            {/* Step 1 */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">1</div>
                <div className="flex-1">
                  <strong className="text-emerald-950 font-black text-xs block">เลือกสาขา และคอร์ส / บริการที่ต้องการ</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    เข้าแท็บ <strong>"จองคิว"</strong> แล้วกดปุ่ม <strong>"จองคิวบริการ / ตรวจดูคิวว่าง"</strong> (หรือกดจองจากคอร์สที่มีในหน้า <strong>"คอร์สของฉัน"</strong>) จากนั้นเลือกสาขา (เฉวง / ละไม) และบริการที่ต้องการ ระบบจะคำนวณเวลารวมให้อัตโนมัติ
                  </p>
                </div>
              </div>
              {/* ภาพประกอบจำลองหน้าจอขั้นที่ 1 */}
              <div className="bg-white rounded-xl border border-emerald-100 p-2.5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                  <span className="flex items-center gap-1"><MapPin size={11} className="text-emerald-500" /> ตัวอย่างการเลือกสาขา & บริการ</span>
                  <span className="text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">เวลารวม 60 นาที</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[10px] font-black text-center shadow-xs">✓ สาขาเฉวง</div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-bold text-center">สาขาละไม</div>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-teal-50/70 border border-teal-200 text-[10px]">
                  <span className="font-bold text-teal-900">✨ นวดหน้าใส / คอร์สของฉัน</span>
                  <span className="font-black text-teal-600">เลือกแล้ว</span>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">2</div>
                <div className="flex-1">
                  <strong className="text-blue-950 font-black text-xs block">เลือกวันที่ และรอบเวลาที่ว่าง (Real-time)</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    ระบบจะแสดงสถานะคิวว่างแต่ละรอบเวลาแบบเรียลไทม์ สามารถเลือกเวลาที่สะดวกได้ทันที และหากคุณมีนัดรอบนั้นอยู่แล้ว สามารถกดจองบริการเสริมเพิ่มในรอบเดียวกันได้
                  </p>
                </div>
              </div>
              {/* ภาพประกอบจำลองตารางรอบเวลา */}
              <div className="bg-white rounded-xl border border-blue-100 p-2.5 shadow-2xs space-y-2">
                <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                  <Clock size={11} className="text-blue-500" /> ตัวอย่างสถานะรอบเวลาในแอป
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  <div className="p-1.5 rounded-lg border-2 border-emerald-500 bg-emerald-50">
                    <div className="text-[11px] font-black text-emerald-800">11:00</div>
                    <div className="text-[9px] font-bold text-emerald-600">ว่าง</div>
                  </div>
                  <div className="p-1.5 rounded-lg border border-sky-300 bg-sky-50">
                    <div className="text-[11px] font-black text-sky-800">13:00</div>
                    <div className="text-[9px] font-bold text-sky-600">เปิดรับเพิ่ม</div>
                  </div>
                  <div className="p-1.5 rounded-lg border border-purple-300 bg-purple-50">
                    <div className="text-[11px] font-black text-purple-800">14:30</div>
                    <div className="text-[9px] font-bold text-purple-600">จองเพิ่มได้</div>
                  </div>
                  <div className="p-1.5 rounded-lg border border-slate-200 bg-slate-100 opacity-70">
                    <div className="text-[11px] font-bold text-slate-400 line-through">16:00</div>
                    <div className="text-[9px] font-bold text-slate-400">เต็ม</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-indigo-50/60 border border-indigo-200/80 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">3</div>
                <div className="flex-1">
                  <strong className="text-indigo-950 font-black text-xs block">ยืนยันตัวตนสมาชิก (OTP) & กดยืนยันการจอง</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    หากเบอร์โทรของคุณมีข้อมูลสมาชิกอยู่แล้วแต่ยังไม่เคยยืนยัน ระบบจะให้ยืนยันด้วย <strong>รหัส OTP</strong> เพื่อความปลอดภัย ป้องกันการจองซ้ำซ้อน และดึงสิทธิ์คอร์สคงเหลือมาให้ใช้งานได้ทันที
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-indigo-100 px-3 py-2 flex items-center gap-2 text-[10px] text-indigo-800 font-bold">
                <ShieldCheck size={15} className="text-indigo-600 shrink-0" />
                <span>ยืนยันครั้งเดียว ระบบจะจดจำบัญชี LINE ของคุณอัตโนมัติในครั้งถัดไป</span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-teal-50/60 border border-teal-200/80 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">4</div>
                <div className="flex-1">
                  <strong className="text-teal-950 font-black text-xs block">รับบัตรคิว QR Code & เช็กอินหน้าร้าน</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    เมื่อจองสำเร็จ จะได้รับ <strong>บัตรคิว QR Code</strong> พร้อมตัวนับถอยหลังในหน้า "จองคิว" และข้อความแจ้งเตือนทาง LINE เมื่อมาถึงคลินิกเพียงโชว์ QR Code ที่เคาน์เตอร์ได้เลย
                  </p>
                </div>
              </div>
              {/* ภาพประกอบจำลองบัตรคิว QR Code */}
              <div className="bg-white rounded-xl border border-teal-200 p-2.5 flex items-center justify-between gap-3 shadow-2xs">
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[9px] font-black px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">✓ ยืนยันแล้ว</span>
                  <div className="text-xs font-black text-slate-800 truncate">บัตรคิวนัดหมาย Iris Clinic</div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Bell size={10} className="text-teal-600" /> แจ้งเตือนก่อนถึงเวลานัดผ่าน LINE
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex flex-col items-center justify-center text-teal-700 shrink-0">
                  <QrCode size={24} />
                  <span className="text-[8px] font-black mt-0.5">SCAN</span>
                </div>
              </div>
            </div>
          </div>

          {/* ความหมายของสถานะบัตรคิว */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2">
            <div className="font-black text-slate-800 text-xs">ความหมายของสถานะบัตรคิว</div>
            <div className="grid grid-cols-1 gap-1.5 text-[11px]">
              <div className="bg-white p-2 rounded-lg border border-amber-200 flex items-center justify-between">
                <span className="font-black text-amber-700">🟡 รอการยืนยัน / รอเข้ารับบริการ</span>
                <span className="text-[10px] text-slate-500">ระบบรับจองแล้ว รอคลินิกยืนยัน</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-blue-200 flex items-center justify-between">
                <span className="font-black text-blue-700">🔵 ยืนยันแล้ว</span>
                <span className="text-[10px] text-slate-500">ล็อกเตียงเรียบร้อย พร้อมรับบริการ</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-purple-200 flex items-center justify-between">
                <span className="font-black text-purple-700">🟣 กำลังใช้บริการ</span>
                <span className="text-[10px] text-slate-500">เช็กอินและกำลังทำบริการอยู่</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-emerald-200 flex items-center justify-between">
                <span className="font-black text-emerald-700">🟢 เสร็จสิ้น</span>
                <span className="text-[10px] text-slate-500">เข้ารับบริการเรียบร้อยแล้ว</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between">
                <span className="font-bold text-slate-500">⚪ ยกเลิกคิวแล้ว</span>
                <span className="text-[10px] text-slate-400">ยกเลิกนัดหมาย (จองใหม่ได้ตลอด)</span>
              </div>
            </div>
          </div>

          {/* เงื่อนไขการจอง การเลื่อน และการยกเลิก */}
          <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-3.5 space-y-2">
            <div className="font-black text-amber-950 text-xs flex items-center gap-1.5">
              <AlertCircle size={14} className="text-amber-600" /> เงื่อนไขและข้อควรรู้ในการจองคิว
            </div>
            <ul className="list-disc pl-4 space-y-1.5 text-[11px] text-amber-900/90 leading-relaxed">
              <li><strong>จองล่วงหน้า:</strong> แนะนำจองคิวล่วงหน้าอย่างน้อย <strong>1 วัน</strong> เพื่อรอบเวลาที่สะดวกที่สุด (หรือเช็กคิวว่างภายในวันเดียวกันได้แบบเรียลไทม์)</li>
              <li><strong>การเลื่อนหรือยกเลิกคิว:</strong> สามารถกดยกเลิกเองที่บัตรคิวในหน้า <strong>"จองคิว"</strong> หรือแจ้งแอดมินผ่านแชท LINE ล่วงหน้าอย่างน้อย <strong>2 ชั่วโมง</strong></li>
              <li><strong>การมาถึงคลินิก:</strong> กรุณามาถึงก่อนเวลานัดประมาณ 10–15 นาที หากมาสายเกิน <strong>15 นาที</strong> คลินิกอาจต้องจัดคิวใหม่เพื่อไม่ให้กระทบลูกค้าท่านอื่น</li>
              <li><strong>สิทธิพิเศษจองผ่านแอป:</strong> อย่าลืมกดเก็บคูปองส่วนลดหน้าจองคิว (เช่น <strong>BOOK10 / CRM20</strong>) เพื่อใช้รับส่วนลดตอนชำระเงิน</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'policy',
      icon: <HelpCircle className="text-rose-500" />,
      title: 'นโยบายและการรับประกัน',
      content: (
        <div className="space-y-3 text-sm text-gray-600">
          <p><strong>การขอคืนเงิน:</strong></p>
          <p>บริษัทขอสงวนสิทธิ์ในการไม่คืนเงินสำหรับคอร์สหรือแพ็คเกจที่เปิดใช้งานแล้วในทุกกรณี</p>
          <p><strong>การเปลี่ยนคอร์ส:</strong></p>
          <p>สามารถขอเปลี่ยนคอร์สที่มีมูลค่าเท่ากันหรือมากกว่าได้ (เพิ่มส่วนต่าง) ภายใน 7 วันหลังจากการซื้อ โดยต้องยังไม่มีการใช้งานใดๆ</p>
        </div>
      )
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-100 shadow-sm relative z-10">
        {activeTopic ? (
           <button onClick={() => setActiveTopic(null)} className="p-2 -ml-2 text-gray-500 hover:text-gray-800 transition-colors">
              <ChevronRight size={24} className="rotate-180" />
           </button>
        ) : (
           <div className="w-10"></div>
        )}
        <h2 className="text-lg font-black text-gray-800">
          {activeTopic ? topics.find(t => t.id === activeTopic)?.title : 'ศูนย์ช่วยเหลือ'}
        </h2>
        <button onClick={onClose} className="p-2 -mr-2 text-gray-500 hover:text-gray-800 bg-gray-50 rounded-full transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-10">
        {activeTopic ? (
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 animate-in slide-in-from-right-4">
             <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-50">
                <div className="p-2 bg-gray-50 rounded-xl">
                   {topics.find(t => t.id === activeTopic)?.icon}
                </div>
                <h3 className="font-bold text-gray-800 text-lg">{topics.find(t => t.id === activeTopic)?.title}</h3>
             </div>
             {topics.find(t => t.id === activeTopic)?.content}
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg mb-6 relative overflow-hidden">
               <div className="absolute right-0 top-0 opacity-10"><HelpCircle size={100} className="-mt-4 -mr-4" /></div>
               <h3 className="text-xl font-black mb-2 relative z-10">มีอะไรให้เราช่วยไหม?</h3>
               <p className="text-sm text-blue-100 relative z-10">เลือกหัวข้อที่คุณต้องการทราบรายละเอียดด้านล่างได้เลย</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <h4 className="text-xs font-bold text-gray-500 bg-gray-50 px-4 py-3 border-b border-gray-100 uppercase tracking-widest">
                 หัวข้อที่พบบ่อย
              </h4>
              <div className="divide-y divide-gray-100">
                {topics.map((topic) => (
                  <button 
                    key={topic.id}
                    onClick={() => setActiveTopic(topic.id)}
                    className="w-full px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors active:bg-gray-100 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-50 rounded-xl border border-gray-100">
                         {topic.icon}
                      </div>
                      <span className="font-bold text-gray-700 text-sm">{topic.title}</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-300" />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mt-6 text-center">
               <p className="text-xs text-gray-400 mb-3 font-bold">ไม่พบคำตอบที่ต้องการ?</p>
               <a 
                 href="https://line.me/R/ti/p/@your_line_id" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="inline-flex items-center justify-center gap-2 bg-[#00B900] text-white px-6 py-3 rounded-full font-bold shadow-md hover:bg-[#009900] transition-colors active:scale-95"
               >
                  <MessageCircle size={18} /> ติดต่อแอดมินผ่านแชท
               </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
