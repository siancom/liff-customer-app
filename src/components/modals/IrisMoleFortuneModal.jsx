import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Briefcase,
  Coins,
  Heart,
  Info,
  ChevronRight,
  Camera,
  Upload,
  Loader2,
  Wand2,
  Lock,
  RotateCcw,
} from 'lucide-react';

const MOLE_FORTUNE_AI_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisMoleFortuneAI';

async function compressFaceImage(file, maxDim = 920) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้อง'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const MOLE_SPOTS = [
  {
    id: 'forehead_center',
    label: 'กลางหน้าผาก',
    zone: 'หน้าผาก',
    x: 150,
    y: 78,
    auspicious: true,
    badge: 'ไฝวาสนา • ผู้ใหญ่เมตตา',
    score: 94,
    summary: 'เป็นจุดรับพลังฟ้าดินและปัญญา มักมีผู้ใหญ่คอยเกื้อหนุน มีโอกาสเติบโตในหน้าที่การงานและมีชื่อเสียง',
    work: 'มีภาวะผู้นำ เหมาะกับงานบริหาร เจ้าของกิจการ หรือสายงานที่ต้องใช้การตัดสินใจ',
    money: 'มีโชคจากผู้ใหญ่และโอกาสใหม่ๆ เงินหมุนเวียนคล่องตัวเมื่อเข้าสู่วัยกลางคน',
    love: 'คนรักเคารพและให้เกียรติ มักได้คู่ครองที่มีฐานะหรือความคิดเป็นผู้ใหญ่',
    clinicAdvice: 'ไฝตำแหน่งนี้ถือเป็นไฝมงคล แนะนำเก็บไว้เสริมบารมีได้ค่ะ (หากมีขนาดใหญ่เกินไปสามารถปรึกษาให้แพทย์ประเมินความเรียบเนียนได้)',
  },
  {
    id: 'forehead_left',
    label: 'หน้าผากซ้าย',
    zone: 'หน้าผาก',
    x: 112,
    y: 84,
    auspicious: true,
    badge: 'ไฝเดินทาง • โชคต่างถิ่น',
    score: 88,
    summary: 'โดดเด่นเรื่องการเดินทาง การติดต่อต่างถิ่นหรือต่างประเทศ มักได้โชคลาภจากการขยับขยาย',
    work: 'งานออนไลน์ ค้าขายต่างจังหวัด/ต่างประเทศ หรือธุรกิจท่องเที่ยวจะรุ่งเป็นพิเศษ',
    money: 'มีรายได้หลายทาง โดยเฉพาะรายได้จากแดนไกลหรือลูกค้าต่างชาติ',
    love: 'มีโอกาสพบรักระหว่างเดินทาง หรือคู่ครองเป็นคนต่างถิ่น',
    clinicAdvice: 'เป็นไฝมงคลด้านการขยับขยาย สามารถเก็บไว้ได้ หรือดูแลผิวหน้าผากให้กระจ่างใสเพื่อเสริมโหงวเฮ้งค่ะ',
  },
  {
    id: 'forehead_right',
    label: 'หน้าผากขวา',
    zone: 'หน้าผาก',
    x: 188,
    y: 84,
    auspicious: false,
    badge: 'ไฝเหนื่อยด้วยตัวเอง',
    score: 62,
    summary: 'มักเป็นคนแบกรับภาระเยอะ ต้องเหนื่อยลงมือทำเองมากกว่ามีคนช่วย และมีเรื่องให้คิดกังวลบ่อย',
    work: 'เก่งและขยันแต่เหนื่อยเกินค่าตอบแทน บางครั้งถูกโยนงานหรือรับผิดชอบแทนคนอื่น',
    money: 'หาเงินเก่งแต่มีรายจ่ายเพื่อครอบครัวหรือคนรอบข้างค่อนข้างมาก',
    love: 'มักเป็นฝ่ายเสียสละในความสัมพันธ์ ควรหาเวลาดูแลใจตัวเองให้มากขึ้น',
    clinicAdvice: 'หากต้องการเปิดโหงวเฮ้งลดความเหน็ดเหนื่อย แนะนำปรึกษาจี้ไฝเปิดหน้าผากให้เรียบเนียนรับทรัพย์ที่ IRIS Clinic ค่ะ',
  },
  {
    id: 'between_brows',
    label: 'หว่างคิ้ว',
    zone: 'คิ้ว & ตา',
    x: 150,
    y: 118,
    auspicious: true,
    badge: 'ไฝมหาเศรษฐี • จุดบารมี',
    score: 97,
    summary: 'ตำแหน่ง "อินถัง" ศูนย์รวมวาสนาและโชคลาภใหญ่ เป็นคนมีเซนส์แม่นยำ มีเสน่ห์ดึงดูดผู้คนและทรัพย์สิน',
    work: 'ก้าวหน้าเร็ว มีเกณฑ์ได้เลื่อนตำแหน่งหรือขยับขยายกิจการอย่างมั่นคง',
    money: 'มีเกณฑ์รับทรัพย์ก้อนใหญ่ โชคลาภเด่น และมีทรัพย์สินมั่นคงในระยะยาว',
    love: 'มีเสน่ห์น่าค้นหา เป็นที่รักของคนรอบข้างและผู้ใหญ่',
    clinicAdvice: 'ตำแหน่งนี้เป็นไฝมงคลระดับท็อป แนะนำเก็บไว้เสริมดวง (หากสีจางหรือเป็นขี้แมลงวันไม่นูนยิ่งดูละมุนรับโหงวเฮ้งค่ะ)',
  },
  {
    id: 'eyebrow_tail',
    label: 'หางคิ้ว / ในคิ้ว',
    zone: 'คิ้ว & ตา',
    x: 196,
    y: 116,
    auspicious: true,
    badge: 'ไฝซ่อนทรัพย์ • เสน่ห์เมตตา',
    score: 92,
    summary: 'ตามตำราจีนเรียกว่า "ไข่มุกซ่อนในหญ้า" เป็นคนฉลาดเฉลียว มีพรสวรรค์ และมักมีคนอุปถัมภ์ไม่ขาด',
    work: 'เหมาะกับงานครีเอทีฟ ความงาม ศิลปะ หรือการเจรจาต่อรอง มีคนคอยช่วยเหลือ',
    money: 'มีเงินเก็บเงียบๆ ไม่ค่อยขัดสน เวลาคับขันมักมีทางออกเสมอ',
    love: 'มีเสน่ห์อ่อนโยน ดึงดูดคนดีๆ เข้ามาในชีวิต',
    clinicAdvice: 'เป็นไฝมงคลที่ช่วยเสริมเสน่ห์และความเมตตา แนะนำเก็บไว้ได้เลยค่ะ',
  },
  {
    id: 'temple',
    label: 'ขมับ',
    zone: 'คิ้ว & ตา',
    x: 84,
    y: 128,
    auspicious: false,
    badge: 'จุดคู่ครอง & การเปลี่ยนแปลง',
    score: 58,
    summary: 'ขมับคือ "วังคู่ครอง" หากมีไฝสีเข้มบริเวณนี้มักเจอเรื่องเปลี่ยนแปลงบ่อย หรือความรักมีบททดสอบ',
    work: 'มีการโยกย้าย เปลี่ยนงาน หรือต้องเดินทางปรับตัวอยู่เสมอ',
    money: 'รายรับขึ้นลงตามจังหวะ ควรวางแผนสำรองเงินไว้เสมอ',
    love: 'ระวังความไม่เข้าใจกันหรือมือที่สาม ควรสื่อสารกันอย่างตรงไปตรงมา',
    clinicAdvice: 'ตามหลักโหงวเฮ้งขมับควรเรียบเนียนและอิ่มฟู แนะนำจี้ไฝบริเวณขมับออกเพื่อเปิดดวงความรักให้ราบรื่นค่ะ',
  },
  {
    id: 'eyelid',
    label: 'เปลือกตาบน',
    zone: 'คิ้ว & ตา',
    x: 118,
    y: 132,
    auspicious: false,
    badge: 'ไฝอารมณ์อ่อนไหว',
    score: 60,
    summary: 'เป็นคนจิตใจดี อ่อนไหวง่าย คิดมากกับเรื่องเล็กน้อย และอาจมีปัญหาเรื่องที่อยู่อาศัยหรือการเก็บทรัพย์',
    work: 'ทำงานละเอียดใส่ใจดี แต่อาจเครียดง่ายเมื่อเจอแรงกดดัน',
    money: 'มักเสียเงินกับเรื่องที่อยู่อาศัย ของตกแต่ง หรือช่วยเหลือคนอื่น',
    love: 'รักใครรักจริง ทุ่มเทมาก จึงอาจเสียใจง่ายหากอีกฝ่ายไม่ใส่ใจเท่ากัน',
    clinicAdvice: 'สามารถให้ผู้เชี่ยวชาญประเมินความเหมาะสมในการดูแลผิวรอบดวงตาอย่างปลอดภัยค่ะ',
  },
  {
    id: 'under_eye',
    label: 'ใต้ตา / ร่องน้ำตา',
    zone: 'คิ้ว & ตา',
    x: 184,
    y: 152,
    auspicious: false,
    badge: 'ไฝรับน้ำตา • แนะนำเปิดโหงวเฮ้ง',
    score: 48,
    summary: 'ตำราโหงวเฮ้งเรียกว่า "ไฝรับน้ำตา" มักเป็นคนใจอ่อน ขี้สงสาร แบกรับความทุกข์ใจเรื่องความรักหรือคนใกล้ชิด',
    work: 'ทำงานเก่งแต่บางครั้งถูกเอาเปรียบเพราะความใจดีและเกรงใจคนอื่น',
    money: 'มักมีรายจ่ายจุกจิกเพราะช่วยญาติพี่น้องหรือคนรัก',
    love: 'ความรักมีเรื่องให้เสียน้ำตาหรือคิดมากบ่อยครั้ง ควรเปิดใจรักตัวเองให้มากขึ้น',
    clinicAdvice: 'ตำแหน่งยอดนิยมที่ลูกค้ามาจี้ไฝเปิดโหงวเฮ้งมากที่สุด! จี้ออกช่วยให้ใบหน้าดูสดใสและเสริมดวงความรักให้เบาสบายขึ้นค่ะ',
  },
  {
    id: 'nose_bridge',
    label: 'สันจมูก',
    zone: 'จมูก',
    x: 150,
    y: 152,
    auspicious: false,
    badge: 'ไฝขวางความราบรื่น',
    score: 54,
    summary: 'สันจมูกแทนสุขภาพและเส้นทางชีวิต ไฝกลางสันจมูกมักทำให้เจออุปสรรคจุกจิกก่อนจะสำเร็จ',
    work: 'ต้องฝ่าฟันคู่แข่งหรือมีเรื่องติดขัดช่วงกลางทาง กว่าจะผ่านไปได้ต้องออกแรงมาก',
    money: 'มีรายจ่ายกะทันหันเกี่ยวกับสุขภาพหรือการซ่อมแซม',
    love: 'บางครั้งดื้อเงียบหรือมีทิฐิ ทำให้คุยกันไม่ลงตัวง่ายๆ',
    clinicAdvice: 'แนะนำจี้ไฝเปิดสันจมูกให้เรียบเนียนตามหลักโหงวเฮ้ง เพื่อช่วยให้การงานและการเงินไหลลื่นขึ้นค่ะ',
  },
  {
    id: 'nose_tip',
    label: 'ปลายจมูก',
    zone: 'จมูก',
    x: 150,
    y: 184,
    auspicious: false,
    badge: 'จุดคลังทรัพย์ • ระวังเงินรั่ว',
    score: 52,
    summary: 'ปลายจมูกคือ "คลังเงิน" ของใบหน้า ไฝบริเวณปลายจมูกมักบ่งบอกว่าหาเงินเก่งแต่เก็บเงินไม่อยู่',
    work: 'มีไอเดียดี มีโอกาสสร้างรายได้หลายทาง แต่ต้องระวังการลงทุนที่มีความเสี่ยงสูง',
    money: 'เงินเข้ามือซ้ายออกมือขวา มีเรื่องให้ต้องจ่ายตลอด ควรเก็บเป็นสินทรัพย์หรือทองคำ',
    love: 'มีเสน่ห์แต่บางครั้งใจร้อนหรือเปลี่ยนใจง่าย',
    clinicAdvice: 'แนะนำจี้ไฝบริเวณปลายจมูกออกเพื่อปิดจุดรั่วไหลทางการเงิน และทำให้จมูกดูเนียนสวยมีออร่าค่ะ',
  },
  {
    id: 'nose_wing',
    label: 'ปีกจมูก',
    zone: 'จมูก',
    x: 168,
    y: 184,
    auspicious: false,
    badge: 'ไฝรูรั่วการเงิน',
    score: 50,
    summary: 'ปีกจมูกเปรียบเสมือนกระเป๋าสตางค์ ไฝตรงปีกจมูกตามตำราถือเป็นรอยรั่วของทรัพย์สิน',
    work: 'ทำงานหนักมีรายได้ดี แต่ต้องระวังเรื่องหุ้นส่วนหรือเอกสารการเงิน',
    money: 'เก็บเงินสดไม่ค่อยอยู่ มักมีรายจ่ายไม่คาดฝันเข้ามาเสมอ',
    love: 'ดูแลคนรักดี ชอบเปย์คนใกล้ตัวจนบางครั้งลืมเก็บเพื่อตัวเอง',
    clinicAdvice: 'เป็นอีกจุดที่นิยมจี้ไฝออกมากเพื่อเสริมโหงวเฮ้งการเก็บทรัพย์ให้มั่นคงค่ะ',
  },
  {
    id: 'cheekbone_left',
    label: 'โหนกแก้มซ้าย',
    zone: 'แก้ม',
    x: 102,
    y: 174,
    auspicious: true,
    badge: 'ไฝอำนาจ & บารมี',
    score: 89,
    summary: 'เสริมบุคลิกให้น่าเชื่อถือ มีบารมีในสายงาน และมักได้รับความไว้วางใจให้ดูแลเรื่องสำคัญ',
    work: 'เหมาะกับตำแหน่งหัวหน้า ผู้จัดการ หรือเจ้าของแบรนด์ พูดอะไรคนมักเชื่อฟัง',
    money: 'รายได้มั่นคงและเติบโตตามความสามารถ',
    love: 'เป็นคนชัดเจน จริงจัง มักได้คู่ที่ส่งเสริมกันด้านหน้าที่การงาน',
    clinicAdvice: 'ถือเป็นไฝมงคลด้านบารมี แต่หากกังวลเรื่องความเรียบเนียนของผิวแก้มสามารถปรึกษาทีม IRIS ได้ค่ะ',
  },
  {
    id: 'cheekbone_right',
    label: 'โหนกแก้มขวา',
    zone: 'แก้ม',
    x: 198,
    y: 174,
    auspicious: true,
    badge: 'ไฝเมตตามหานิยม',
    score: 91,
    summary: 'เป็นคนมีเสน่ห์ ยิ้มสวย เข้ากับคนง่าย มีผู้ใหญ่และลูกค้าเอ็นดูให้การสนับสนุนเสมอ',
    work: 'งานบริการ ค้าขาย ประชาสัมพันธ์ หรืออินฟลูเอนเซอร์จะปังมาก',
    money: 'ได้เงินจากความนิยมชมชอบ ลูกค้าประจำบอกต่อ',
    love: 'มีเสน่ห์แรง เป็นที่หมายปองและมีคนเข้าหาไม่ขาด',
    clinicAdvice: 'เป็นไฝเสริมเสน่ห์เมตตา สามารถเก็บไว้ได้เลยค่ะ',
  },
  {
    id: 'lower_cheek',
    label: 'แก้มล่าง',
    zone: 'แก้ม',
    x: 112,
    y: 212,
    auspicious: true,
    badge: 'ไฝอ่อนโยน • มิตรแท้',
    score: 85,
    summary: 'เป็นคนจิตใจดี อัธยาศัยน่ารัก มีเพื่อนฝูงและกัลยาณมิตรคอยช่วยเหลือในยามจำเป็น',
    work: 'ทำงานเป็นทีมได้ดี เพื่อนร่วมงานรักและให้เกียรติ',
    money: 'การเงินไปได้เรื่อยๆ มั่นคง ไม่ค่อยเดือดร้อน',
    love: 'ความรักอบอุ่น ใส่ใจรายละเอียดเล็กๆ น้อยๆ ของคนรัก',
    clinicAdvice: 'เป็นไฝมงคลอ่อนโยน เก็บไว้ได้หรือดูแลผิวแก้มให้ชุ่มชื้นอิ่มฟูจะยิ่งเสริมออร่าค่ะ',
  },
  {
    id: 'above_lip',
    label: 'เหนือริมฝีปาก (ไฝเสน่ห์)',
    zone: 'ปาก & คาง',
    x: 164,
    y: 204,
    auspicious: true,
    badge: 'ไฝเสน่ห์ • อุดมสมบูรณ์',
    score: 95,
    summary: 'ตำราไทยและจีนยกให้เป็น "ไฝเสน่ห์และไฝกินไม่หมด" มีเสน่ห์ดึงดูดใจและอุดมสมบูรณ์เรื่องอาหารการกิน',
    work: 'โดดเด่นด้านการสื่อสาร การขาย การเจรจา หรือธุรกิจอาหาร/ความงาม',
    money: 'มีกินมีใช้ไม่ขาดมือ มักมีคนเลี้ยงดูหรือได้ของขวัญลาภปากบ่อยๆ',
    love: 'เสน่ห์แรงมาก เป็นคนมีเอกลักษณ์น่าจดจำ',
    clinicAdvice: 'ไฝเสน่ห์ยอดนิยม! แนะนำเก็บไว้เสริมบุคลิก (หากนูนหรือใหญ่เกินไปสามารถปรับให้เรียบเนียนได้ค่ะ)',
  },
  {
    id: 'mouth_corner',
    label: 'มุมปาก',
    zone: 'ปาก & คาง',
    x: 178,
    y: 218,
    auspicious: true,
    badge: 'ไฝวาจาเรียกทรัพย์',
    score: 90,
    summary: 'พูดจาไพเราะ มีศิลปะในการเจรจา สามารถใช้คำพูดสร้างรายได้และโอกาสดีๆ ให้ชีวิต',
    work: 'งานขาย ที่ปรึกษา พิธีกร ไลฟ์สด หรือเจ้าของร้านจะทำยอดได้ยอดเยี่ยม',
    money: 'วาจาพารวย ปิดการขายเก่ง มีรายได้เข้ามาสม่ำเสมอ',
    love: 'ช่างเอาใจ พูดจาน่ารักทำให้คนรักหลงใหล (ระวังคำพูดตอนอารมณ์ร้อนเล็กน้อย)',
    clinicAdvice: 'เป็นไฝมงคลด้านวาจาเรียกทรัพย์ แนะนำเก็บไว้เสริมดวงการเจรจาค่ะ',
  },
  {
    id: 'chin',
    label: 'คาง',
    zone: 'ปาก & คาง',
    x: 150,
    y: 254,
    auspicious: true,
    badge: 'ไฝทรัพย์สิน • บั้นปลายมั่นคง',
    score: 93,
    summary: 'คางแทนบริวารและอสังหาริมทรัพย์ ไฝบริเวณคางส่งผลดีเรื่องที่ดิน บ้าน และความมั่นคงในระยะยาว',
    work: 'มีบริวารและลูกน้องคอยสนับสนุน เหมาะกับการสร้างกิจการที่เติบโตระยะยาว',
    money: 'มีเกณฑ์สะสมอสังหาริมทรัพย์ บ้าน ที่ดิน และมั่งคั่งเมื่ออายุมากขึ้น',
    love: 'คู่ครองมั่นคง ดูแลครอบครัวอบอุ่น',
    clinicAdvice: 'ถือเป็นไฝมงคลด้านทรัพย์สินและความมั่นคง แนะนำเก็บไว้ได้ค่ะ',
  },
  {
    id: 'ear',
    label: 'ใบหู / ติ่งหู',
    zone: 'หู',
    x: 68,
    y: 168,
    auspicious: true,
    badge: 'ไฝมีบุญ • ฉลาดอายุยืน',
    score: 96,
    summary: 'เป็นคนมีสติปัญญาดี กตัญญู มักได้รับโชคลาภแบบไม่คาดฝันและมีสุขภาพแข็งแรงอายุยืน',
    work: 'เรียนรู้ไว ปรับตัวเก่ง มักได้รับโอกาสดีๆ เหนือความคาดหมาย',
    money: 'มีโชคลาภด้านการเงิน เก็บทรัพย์อยู่และมีคนคอยช่วยเหลือ',
    love: 'เป็นที่รักของครอบครัวและคู่ครอง ชีวิตคู่สงบสุข',
    clinicAdvice: 'เป็นไฝมงคลชั้นยอด แนะนำเก็บไว้เสริมบุญบารมีได้เลยค่ะ',
  },
];

const MOLE_TYPES = [
  { id: 'dark_flat', label: 'สีดำ/น้ำตาล (เรียบ)', bonus: 0, note: 'พลังงานมาตรฐานตามตำแหน่งโหงวเฮ้ง' },
  { id: 'red', label: 'ไฝแดง (มงคลพิเศษ)', bonus: 8, note: 'ไฝแดงตามตำราถือเป็นสิริมงคล เพิ่มพลังโชคลาภและเสน่ห์อีกเท่าตัว!' },
  { id: 'raised', label: 'ไฝเม็ดนูน', bonus: -3, note: 'เม็ดนูนชัดเจน หากอยู่จุดมงคลจะเด่นมาก แต่หากอยู่จุดควรระวังจะส่งผลชัดขึ้น' },
  { id: 'with_hair', label: 'ไฝมีขนขึ้น', bonus: 6, note: 'ตามตำราโบราณถือเป็นไฝมีบารมีและอายุยืน ไม่แนะนำให้ถอนขนออก' },
];

export default function IrisMoleFortuneModal({
  isOpen,
  onClose,
  onOpenBooking,
}) {
  const [activeTab, setActiveTab] = useState('ai_scan'); // 'ai_scan' | 'face_map'
  const [selectedSpotId, setSelectedSpotId] = useState('between_brows');
  const [gender, setGender] = useState('female'); // 'female' | 'male'
  const [moleType, setMoleType] = useState('dark_flat');
  const [zoneFilter, setZoneFilter] = useState('ทั้งหมด');

  // AI Photo Scan & AI Deep Reading states
  const [photoPreview, setPhotoPreview] = useState('');
  const [userQuestion, setUserQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const selectedSpot = useMemo(
    () => MOLE_SPOTS.find((s) => s.id === selectedSpotId) || MOLE_SPOTS[0],
    [selectedSpotId]
  );

  const selectedTypeObj = useMemo(
    () => MOLE_TYPES.find((t) => t.id === moleType) || MOLE_TYPES[0],
    [moleType]
  );

  const finalScore = useMemo(() => {
    const raw = selectedSpot.score + selectedTypeObj.bonus;
    return Math.max(35, Math.min(99, raw));
  }, [selectedSpot, selectedTypeObj]);

  const zones = ['ทั้งหมด', 'หน้าผาก', 'คิ้ว & ตา', 'จมูก', 'แก้ม', 'ปาก & คาง', 'หู'];
  const filteredSpots = zoneFilter === 'ทั้งหมด'
    ? MOLE_SPOTS
    : MOLE_SPOTS.filter((s) => s.zone === zoneFilter);

  const handleSelectPhoto = async (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    setAiError('');
    setAiResult(null);
    try {
      const compressed = await compressFaceImage(file, 920);
      setPhotoPreview(compressed);
    } catch (err) {
      setAiError(err?.message || 'ไม่สามารถโหลดรูปภาพได้ กรุณาลองใหม่อีกครั้งค่ะ');
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const runAiMoleAnalysis = async ({ usePhoto = true } = {}) => {
    if (usePhoto && !photoPreview) {
      setAiError('กรุณาถ่ายรูปหรือเลือกรูปใบหน้าก่อนกดวิเคราะห์ด้วย AI ค่ะ');
      return;
    }
    setAiLoading(true);
    setAiError('');
    setAiResult(null);
    try {
      const payload = usePhoto
        ? {
            imageBase64: photoPreview,
            imageMimeType: 'image/jpeg',
            gender,
            question: userQuestion.trim(),
          }
        : {
            gender,
            spotLabel: selectedSpot.label,
            zone: selectedSpot.zone,
            moleTypeLabel: selectedTypeObj.label,
            question: userQuestion.trim(),
          };

      const res = await fetch(MOLE_FORTUNE_AI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || 'AI ไม่สามารถวิเคราะห์ได้ชั่วคราว กรุณาลองใหม่อีกครั้งค่ะ');
      }
      setAiResult(json.data);
    } catch (err) {
      setAiError(err?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ AI กรุณาลองใหม่อีกครั้งค่ะ');
    } finally {
      setAiLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[93vh] bg-gradient-to-b from-[#1f0d1e] via-[#170c1b] to-[#110a16] text-white rounded-t-[32px] sm:rounded-[32px] border border-amber-300/25 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 pt-5 pb-3.5 border-b border-amber-300/15 flex items-center justify-between gap-3 shrink-0 bg-gradient-to-r from-[#2c1129] via-[#1f0e23] to-[#2c1129]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-rose-400 text-[#220a1f] flex items-center justify-center shadow-lg shrink-0">
              <Sparkles size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-amber-100 truncate">
                ทำนายไฝบนใบหน้า &amp; โหงวเฮ้ง
              </h2>
              <p className="text-[11px] text-rose-200/80 truncate">
                แตะตำแหน่งไฝบนแผนที่ใบหน้า • วิเคราะห์ไฝมงคล vs ไฝควรจี้ออก
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-amber-100 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* 2-Mode Switcher: AI Face Photo Scan vs Interactive Face Map */}
          <div className="grid grid-cols-2 gap-1.5 bg-white/5 border border-amber-300/20 rounded-2xl p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('ai_scan');
                setAiError('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'ai_scan'
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-rose-300 text-[#220a1f] shadow-md'
                  : 'text-amber-100/80 hover:text-white'
              }`}
            >
              <Camera size={14} />
              <span>สแกนหน้าด้วย AI</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('face_map');
                setAiError('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'face_map'
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-rose-300 text-[#220a1f] shadow-md'
                  : 'text-amber-100/80 hover:text-white'
              }`}
            >
              <Sparkles size={14} />
              <span>แตะแผนที่ 18 จุด</span>
            </button>
          </div>

          {/* Gender Switcher */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex rounded-xl bg-white/5 border border-white/10 p-1">
              {[
                { id: 'female', label: '👩 ผู้หญิง' },
                { id: 'male', label: '👨 ผู้ชาย' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGender(g.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                    gender === g.id
                      ? 'bg-gradient-to-r from-amber-300 to-rose-300 text-[#220a1f] shadow-xs'
                      : 'text-rose-100/75 hover:text-white'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <span className="text-[10px] font-bold text-amber-200/85 bg-amber-400/10 border border-amber-300/20 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Wand2 size={11} /> ขับเคลื่อนด้วย Gemini Vision AI
            </span>
          </div>

          {/* ================= MODE 1: AI PHOTO SCAN ================= */}
          {activeTab === 'ai_scan' && (
            <div className="space-y-3.5">
              {/* Hidden File Inputs */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="user"
                onChange={handleSelectPhoto}
                className="hidden"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handleSelectPhoto}
                className="hidden"
              />

              {/* Photo Upload / Preview Box */}
              <div className="rounded-3xl bg-gradient-to-b from-[#2b122a] via-[#1c0f22] to-[#140a1a] border border-amber-300/25 p-4 text-center space-y-3">
                {photoPreview ? (
                  <div className="relative mx-auto max-w-[240px]">
                    <img
                      src={photoPreview}
                      alt="ภาพใบหน้าสำหรับวิเคราะห์ไฝด้วย AI"
                      className="w-full max-h-[260px] object-cover rounded-2xl border-2 border-amber-300/50 shadow-lg"
                    />
                    {aiLoading && (
                      <div className="absolute inset-0 rounded-2xl bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 p-3">
                        <Loader2 size={28} className="text-amber-300 animate-spin" />
                        <span className="text-xs font-black text-amber-100">AI กำลังสแกนตำแหน่งไฝและโหงวเฮ้ง...</span>
                      </div>
                    )}
                    {!aiLoading && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoPreview('');
                          setAiResult(null);
                          setAiError('');
                        }}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 hover:bg-black/90 text-white flex items-center justify-center border border-white/20 cursor-pointer"
                        title="เปลี่ยนรูป"
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="py-4 space-y-2.5">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-amber-300/20 to-rose-400/20 border border-amber-300/35 flex items-center justify-center text-amber-200">
                      <Camera size={26} />
                    </div>
                    <div className="text-sm font-black text-amber-100">
                      ถ่ายเซลฟี่หน้าตรง หรืออัปโหลดรูปใบหน้า
                    </div>
                    <p className="text-[11px] text-rose-100/80 max-w-xs mx-auto leading-relaxed">
                      AI จะช่วยสแกนตำแหน่งไฝบนใบหน้า วิเคราะห์ไฝมงคล vs ไฝขวางโหงวเฮ้ง พร้อมคำทำนายการงาน-การเงิน-ความรักเฉพาะคุณ
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => cameraInputRef.current?.click()}
                    className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-amber-300/30 text-amber-100 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Camera size={14} /> ถ่ายรูปหน้าตรง
                  </button>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => galleryInputRef.current?.click()}
                    className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Upload size={14} /> เลือกรูปจากเครื่อง
                  </button>
                </div>

                {/* Optional Question Input */}
                <input
                  type="text"
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  placeholder="ถามเพิ่มเติมได้ (ไม่บังคับ) เช่น เน้นดูไฝที่แก้มขวา / ดวงการเงิน..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 focus:border-amber-300 text-xs text-white placeholder:text-slate-400 outline-none"
                />

                {/* Analyze CTA */}
                <button
                  type="button"
                  disabled={aiLoading || !photoPreview}
                  onClick={() => runAiMoleAnalysis({ usePhoto: true })}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-rose-300 hover:brightness-105 text-[#220a1f] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-lg active:scale-[0.985] transition-all cursor-pointer disabled:opacity-45"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>AI กำลังวิเคราะห์โหงวเฮ้งใบหน้า...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 size={16} />
                      <span>✨ ให้ AI ทำนายไฝและโหงวเฮ้งจากรูปนี้</span>
                    </>
                  )}
                </button>

                <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                  <Lock size={11} className="text-emerald-400" />
                  <span>รูปภาพใช้เพื่อวิเคราะห์ชั่วคราวเท่านั้น ไม่ถูกบันทึกเก็บไว้ในระบบ</span>
                </div>
              </div>

              {aiError && (
                <div className="rounded-2xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2.5 text-xs text-rose-200 font-bold">
                  ⚠️ {aiError}
                </div>
              )}

              {/* AI Result Card */}
              {aiResult && (
                <div className="rounded-3xl p-4 border border-amber-300/40 bg-gradient-to-br from-amber-500/15 via-[#251328] to-[#170c1c] space-y-3.5 shadow-xl">
                  {!aiResult.isFaceDetected ? (
                    <div className="text-center py-3 space-y-2">
                      <div className="text-sm font-black text-amber-200">ไม่พบใบหน้าชัดเจนในภาพค่ะ</div>
                      <p className="text-xs text-rose-100/85 leading-relaxed">{aiResult.overallSummary || 'กรุณาถ่ายภาพหน้าตรงในที่แสงสว่างชัดเจนแล้วลองใหม่อีกครั้งนะคะ'}</p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/40 inline-flex items-center gap-1">
                            <Sparkles size={10} /> ผลวิเคราะห์โดย Gemini Vision AI
                          </span>
                          <h3 className="text-base font-black text-white mt-1.5 leading-snug">
                            {aiResult.headline}
                          </h3>
                        </div>
                        <div className="text-center bg-black/35 border border-amber-300/30 rounded-2xl px-3 py-1.5 shrink-0">
                          <div className="text-[9px] font-bold text-amber-200/80">คะแนนโหงวเฮ้ง</div>
                          <div className="text-lg font-black text-amber-300">{aiResult.overallScore}%</div>
                        </div>
                      </div>

                      {aiResult.overallSummary && (
                        <p className="text-xs text-rose-50/95 leading-relaxed">{aiResult.overallSummary}</p>
                      )}

                      {/* Detected Moles List */}
                      {Array.isArray(aiResult.detectedMoles) && aiResult.detectedMoles.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[11px] font-black text-amber-200">
                            🔍 ตำแหน่งไฝที่ AI ตรวจพบบนใบหน้า ({aiResult.detectedMoles.length} จุด):
                          </div>
                          {aiResult.detectedMoles.map((m, idx) => (
                            <div
                              key={idx}
                              className={`rounded-2xl p-3 border space-y-1 ${
                                m.auspicious
                                  ? 'bg-emerald-950/35 border-emerald-400/30'
                                  : 'bg-rose-950/40 border-rose-400/35'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-xs font-black text-white">
                                  {idx + 1}. {m.position}
                                  {m.appearance ? <span className="text-[10px] font-normal text-slate-300"> ({m.appearance})</span> : null}
                                </span>
                                <span
                                  className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                    m.auspicious
                                      ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/35'
                                      : 'bg-rose-500/25 text-rose-200 border border-rose-300/35'
                                  }`}
                                >
                                  {m.auspicious ? '✨ ไฝมงคล' : '⚠️ แนะนำจี้ออก'}
                                </span>
                              </div>
                              {m.badge && <div className="text-[10px] font-bold text-amber-200">{m.badge}</div>}
                              <p className="text-[11px] text-slate-200/95 leading-relaxed">{m.meaning}</p>
                              {m.recommendation && (
                                <div className="text-[10px] font-bold text-amber-200/90 pt-0.5">
                                  ➜ คำแนะนำ: {m.recommendation}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 3 Life Pillars */}
                      <div className="grid grid-cols-1 gap-2">
                        {aiResult.work && (
                          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-start gap-2.5">
                            <Briefcase size={15} className="text-sky-300 shrink-0 mt-0.5" />
                            <div>
                              <div className="text-[11px] font-black text-sky-200">การงาน &amp; บารมี</div>
                              <p className="text-[11px] text-slate-200/90 mt-0.5 leading-relaxed">{aiResult.work}</p>
                            </div>
                          </div>
                        )}
                        {aiResult.money && (
                          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-start gap-2.5">
                            <Coins size={15} className="text-amber-300 shrink-0 mt-0.5" />
                            <div>
                              <div className="text-[11px] font-black text-amber-200">การเงิน &amp; โชคลาภ</div>
                              <p className="text-[11px] text-slate-200/90 mt-0.5 leading-relaxed">{aiResult.money}</p>
                            </div>
                          </div>
                        )}
                        {aiResult.love && (
                          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-start gap-2.5">
                            <Heart size={15} className="text-pink-300 shrink-0 mt-0.5" />
                            <div>
                              <div className="text-[11px] font-black text-pink-200">ความรัก &amp; เสน่ห์</div>
                              <p className="text-[11px] text-slate-200/90 mt-0.5 leading-relaxed">{aiResult.love}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {aiResult.luckyTip && (
                        <div className="rounded-xl bg-amber-400/10 border border-amber-300/25 px-3 py-2 text-[11px] text-amber-100 leading-relaxed">
                          ✨ <strong>เคล็ดลับเสริมโหงวเฮ้ง:</strong> {aiResult.luckyTip}
                        </div>
                      )}

                      {/* IRIS Clinic CTA */}
                      <div className="rounded-2xl bg-gradient-to-r from-teal-950/90 to-emerald-950/80 border border-emerald-400/35 p-3.5 space-y-2.5">
                        <div className="text-[11px] font-black text-emerald-200">
                          🌿 คำแนะนำจากผู้เชี่ยวชาญ IRIS Clinic เกาะสมุย
                        </div>
                        <p className="text-[11px] text-emerald-50/90 leading-relaxed">
                          {aiResult.clinicAdvice || 'สามารถนัดปรึกษาผู้เชี่ยวชาญเพื่อประเมินจุดจี้ไฝเปิดโหงวเฮ้งหรือดูแลผิวใสออร่าได้ที่ IRIS Clinic เกาะสมุยค่ะ'}
                        </p>
                        {onOpenBooking && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose?.();
                              onOpenBooking();
                            }}
                            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 hover:brightness-105 text-[#1f0d1e] text-xs font-black flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
                          >
                            <Calendar size={14} />
                            <span>{aiResult.recommendRemoval ? 'จองคิวจี้ไฝเปิดโหงวเฮ้งที่ IRIS Clinic' : 'จองคิวปรึกษาผิวใสเสริมโหงวเฮ้งที่ IRIS'}</span>
                            <ChevronRight size={14} />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ================= MODE 2: INTERACTIVE 18-SPOT FACE MAP ================= */}
          {activeTab === 'face_map' && (
          <>

          {/* Interactive Luxury Face Map */}
          <div className="relative rounded-3xl bg-gradient-to-b from-[#2a1329] via-[#1c0f22] to-[#140a1a] border border-amber-300/20 p-3 shadow-inner overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-30" style={{ background: 'radial-gradient(circle at 50% 42%, rgba(251, 191, 36, 0.25), transparent 65%)' }} />
            <svg viewBox="0 0 300 300" className="w-full max-w-[290px] mx-auto block select-none relative z-10">
              <defs>
                <linearGradient id="irisFaceSkin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fde7df" stopOpacity="0.95" />
                  <stop offset="60%" stopColor="#f8d2c6" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#eab6a6" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="irisGoldLine" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>

              {/* Soft Celestial Halo */}
              <circle cx="150" cy="152" r="126" fill="none" stroke="url(#irisGoldLine)" strokeWidth="0.8" strokeDasharray="3 4" opacity="0.45" />
              <circle cx="150" cy="152" r="112" fill="none" stroke="url(#irisGoldLine)" strokeWidth="0.5" opacity="0.3" />

              {/* Hair silhouette */}
              <path
                d="M72 150 C68 78, 100 32, 150 32 C200 32, 232 78, 228 150 C226 112, 210 64, 150 60 C90 64, 74 112, 72 150 Z"
                fill="#3b1b36"
                stroke="#d97706"
                strokeOpacity="0.35"
                strokeWidth="1"
              />

              {/* Ears */}
              <ellipse cx="73" cy="166" rx="11" ry="22" fill="url(#irisFaceSkin)" stroke="#c08474" strokeWidth="1" />
              <ellipse cx="227" cy="166" rx="11" ry="22" fill="url(#irisFaceSkin)" stroke="#c08474" strokeWidth="1" />

              {/* Neck */}
              <path d="M122 252 L122 288 C138 294, 162 294, 178 288 L178 252 Z" fill="#e5af9f" opacity="0.85" />

              {/* Face Contour */}
              <path
                d="M80 128 C78 78, 108 52, 150 52 C192 52, 222 78, 220 128 C219 182, 204 226, 176 252 C164 263, 136 263, 124 252 C96 226, 81 182, 80 128 Z"
                fill="url(#irisFaceSkin)"
                stroke="#d49c8c"
                strokeWidth="1.5"
              />

              {/* Eyebrows */}
              <path d="M100 120 Q118 110 138 119" fill="none" stroke="#5b342e" strokeWidth="3" strokeLinecap="round" />
              <path d="M162 119 Q182 110 200 120" fill="none" stroke="#5b342e" strokeWidth="3" strokeLinecap="round" />

              {/* Eyes */}
              <path d="M104 139 Q120 130 136 139 Q120 146 104 139 Z" fill="#ffffff" stroke="#6b3f36" strokeWidth="1.3" />
              <circle cx="120" cy="139" r="5" fill="#3a201b" />
              <circle cx="121.5" cy="137.5" r="1.5" fill="#ffffff" />

              <path d="M164 139 Q180 130 196 139 Q180 146 164 139 Z" fill="#ffffff" stroke="#6b3f36" strokeWidth="1.3" />
              <circle cx="180" cy="139" r="5" fill="#3a201b" />
              <circle cx="181.5" cy="137.5" r="1.5" fill="#ffffff" />

              {/* Nose */}
              <path d="M150 134 L147 176 Q150 184 156 178" fill="none" stroke="#b97f70" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M138 181 Q144 186 150 185 Q156 186 162 181" fill="none" stroke="#b97f70" strokeWidth="1.4" strokeLinecap="round" />

              {/* Soft Blush */}
              <ellipse cx="108" cy="176" rx="16" ry="9" fill="#f472b6" opacity="0.16" />
              <ellipse cx="192" cy="176" rx="16" ry="9" fill="#f472b6" opacity="0.16" />

              {/* Lips */}
              <path d="M126 216 Q138 208 150 213 Q162 208 174 216 Q150 230 126 216 Z" fill="#e16b7c" opacity="0.88" />
              <path d="M128 216 Q150 220 172 216" fill="none" stroke="#9f3548" strokeWidth="1" />

              {/* Interactive Mole Pins */}
              {MOLE_SPOTS.map((spot) => {
                const isSelected = spot.id === selectedSpotId;
                return (
                  <g
                    key={spot.id}
                    onClick={() => setSelectedSpotId(spot.id)}
                    className="cursor-pointer"
                  >
                    {/* Generous tap target */}
                    <circle cx={spot.x} cy={spot.y} r="13" fill="transparent" />
                    {isSelected && (
                      <>
                        <circle
                          cx={spot.x}
                          cy={spot.y}
                          r="11"
                          fill={spot.auspicious ? 'rgba(251, 191, 36, 0.32)' : 'rgba(251, 113, 133, 0.35)'}
                          className="animate-ping"
                          style={{ transformOrigin: `${spot.x}px ${spot.y}px` }}
                        />
                        <circle
                          cx={spot.x}
                          cy={spot.y}
                          r="8.5"
                          fill="none"
                          stroke={spot.auspicious ? '#fde047' : '#fb7185'}
                          strokeWidth="2"
                        />
                      </>
                    )}
                    <circle
                      cx={spot.x}
                      cy={spot.y}
                      r={isSelected ? '5.2' : '3.8'}
                      fill={
                        isSelected
                          ? spot.auspicious ? '#f59e0b' : '#e11d48'
                          : spot.auspicious ? '#78350f' : '#881337'
                      }
                      stroke="#fffbeb"
                      strokeWidth={isSelected ? '1.8' : '1.1'}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 text-[10px] font-bold mt-1">
              <span className="flex items-center gap-1.5 text-amber-200">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-white inline-block" />
                ไฝมงคล (เสริมดวง)
              </span>
              <span className="flex items-center gap-1.5 text-rose-300">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 border border-white inline-block" />
                จุดควรระวัง / แนะนำจี้ออก
              </span>
            </div>
          </div>

          {/* Zone Filter & Spot Pills */}
          <div className="space-y-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {zones.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 border transition-all cursor-pointer ${
                    zoneFilter === z
                      ? 'bg-amber-300 text-[#220a1f] border-amber-300'
                      : 'bg-white/5 text-rose-100/80 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {z}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {filteredSpots.map((spot) => {
                const active = spot.id === selectedSpotId;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedSpotId(spot.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      active
                        ? spot.auspicious
                          ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-[#220a1f] border-amber-200 shadow-sm'
                          : 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-rose-300 shadow-sm'
                        : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {spot.auspicious ? '✨ ' : '⚠️ '}{spot.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mole Characteristic Selector */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-amber-200/90">ลักษณะของไฝ:</div>
            <div className="grid grid-cols-2 gap-1.5">
              {MOLE_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMoleType(t.id)}
                  className={`px-3 py-2 rounded-xl text-[11px] font-bold border text-left transition-all cursor-pointer ${
                    moleType === t.id
                      ? 'bg-amber-400/20 border-amber-300 text-amber-100'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fortune Reading Result Card */}
          <div
            className={`rounded-3xl p-4 border space-y-3 shadow-lg ${
              selectedSpot.auspicious
                ? 'bg-gradient-to-br from-amber-500/15 via-[#251328] to-[#1a0d1f] border-amber-300/35'
                : 'bg-gradient-to-br from-rose-500/15 via-[#261123] to-[#1a0d1f] border-rose-400/35'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[10px] font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                      selectedSpot.auspicious
                        ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/40'
                        : 'bg-rose-500/25 text-rose-200 border border-rose-300/40'
                    }`}
                  >
                    {selectedSpot.auspicious ? <CheckCircle2 size={11} /> : <ShieldAlert size={11} />}
                    {selectedSpot.auspicious ? 'ไฝมงคล • แนะนำเก็บไว้' : 'ไฝขวางโหงวเฮ้ง • แนะนำจี้ออก'}
                  </span>
                  <span className="text-[10px] font-bold text-amber-200/90">{selectedSpot.badge}</span>
                </div>
                <h3 className="text-base font-black text-white mt-1.5">
                  ตำแหน่ง: {selectedSpot.label} ({gender === 'female' ? 'ผู้หญิง' : 'ผู้ชาย'})
                </h3>
              </div>
              <div className="text-center bg-black/30 border border-white/15 rounded-2xl px-3 py-1.5 shrink-0">
                <div className="text-[9px] font-bold text-amber-200/80">คะแนนโหงวเฮ้ง</div>
                <div className={`text-lg font-black ${finalScore >= 80 ? 'text-amber-300' : 'text-rose-300'}`}>
                  {finalScore}%
                </div>
              </div>
            </div>

            <p className="text-xs text-rose-50/95 leading-relaxed">{selectedSpot.summary}</p>
            <p className="text-[11px] text-amber-200/90 bg-amber-400/10 border border-amber-300/20 rounded-xl px-3 py-2 flex items-start gap-2">
              <Info size={14} className="shrink-0 mt-0.5 text-amber-300" />
              <span>
                <strong>ผลของลักษณะไฝ ({selectedTypeObj.label}):</strong> {selectedTypeObj.note}
              </span>
            </p>

            {/* 3 Life Pillars */}
            <div className="grid grid-cols-1 gap-2">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-start gap-2.5">
                <Briefcase size={15} className="text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-black text-sky-200">การงาน &amp; บารมี</div>
                  <p className="text-[11px] text-slate-200/90 mt-0.5 leading-relaxed">{selectedSpot.work}</p>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-start gap-2.5">
                <Coins size={15} className="text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-black text-amber-200">การเงิน &amp; โชคลาภ</div>
                  <p className="text-[11px] text-slate-200/90 mt-0.5 leading-relaxed">{selectedSpot.money}</p>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-start gap-2.5">
                <Heart size={15} className="text-pink-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-black text-pink-200">ความรัก &amp; เสน่ห์</div>
                  <p className="text-[11px] text-slate-200/90 mt-0.5 leading-relaxed">{selectedSpot.love}</p>
                </div>
              </div>
            </div>

            {/* IRIS Clinic Recommendation + Booking CTA */}
            <div className="rounded-2xl bg-gradient-to-r from-teal-950/90 to-emerald-950/80 border border-emerald-400/35 p-3.5 space-y-2.5">
              <div className="text-[11px] font-black text-emerald-200">
                🌿 คำแนะนำจากผู้เชี่ยวชาญ IRIS Clinic เกาะสมุย
              </div>
              <p className="text-[11px] text-emerald-50/90 leading-relaxed">{selectedSpot.clinicAdvice}</p>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => {
                  setActiveTab('ai_scan');
                  runAiMoleAnalysis({ usePhoto: false });
                }}
                className="w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-amber-300/35 text-amber-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Wand2 size={14} />
                <span>✨ ให้ AI ทำนายเจาะลึกตำแหน่ง "{selectedSpot.label}"</span>
              </button>
              {onOpenBooking && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenBooking();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 hover:brightness-105 text-[#1f0d1e] text-xs font-black flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Calendar size={14} />
                  <span>{selectedSpot.auspicious ? 'จองคิวปรึกษาผิวใสเสริมโหงวเฮ้งที่ IRIS' : 'จองคิวจี้ไฝเปิดโหงวเฮ้งที่ IRIS Clinic'}</span>
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
          </>
          )}

          <p className="text-[10px] text-center text-slate-400 pb-2">
            * คำทำนายอ้างอิงตำราโหงวเฮ้งโบราณและ AI เพื่อความเพลิดเพลินและเสริมความมั่นใจ
          </p>
        </div>
      </div>
    </div>
  );
}

