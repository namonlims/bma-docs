/* Scenario ทุก Flow — ลำดับ Flow + ไฟล์ข้อมูลรายFlow (flow-scenarios/<key>.js ต่อท้าย window.FLOW_SC)
   เพิ่ม Flow ใหม่: สร้างไฟล์ <key>.js แล้วใส่ key ใน FILES */
window.FLOW_UPDATED = '7 ธ.ค. 69';
window.FLOW_ORDER = [
  { key: 'queue', name: 'ระบบคิว (ได้คิว · เปิด Visit 4 จุด)', icon: 'confirmation_number', href: 'queue-scenarios.html', note: '29 กรณี' },
  { key: 'opd', name: 'ตรวจโรคทั่วไป (OPD) · คัดกรอง → แพทย์ → หลังตรวจ', icon: 'stethoscope' },
  { key: 'refer', name: 'ส่งไปยัง · ส่งปรึกษา · ส่งต่อ (Refer)', icon: 'move_up' },
  { key: 'finance', name: 'การเงิน · สิทธิการรักษา', icon: 'payments' },
  { key: 'pharmacy', name: 'ห้องยา · จ่ายยา', icon: 'medication' },
  { key: 'lab', name: 'ห้องชันสูตร (Lab) · ห้องหัตถการ', icon: 'biotech' },
  { key: 'appointment', name: 'นัดหมาย', icon: 'event' },
  { key: 'telemed', name: 'Telemedicine', icon: 'video_call' },
  { key: 'observation', name: 'ห้องสังเกตอาการ', icon: 'airline_seat_flat' },
  { key: 'dental', name: 'ทันตกรรม', icon: 'dentistry' },
  { key: 'anc', name: 'ฝากครรภ์ (ANC)', icon: 'pregnant_woman' },
  { key: 'fp', name: 'วางแผนครอบครัว · มะเร็งเต้านม/ปากมดลูก', icon: 'family_restroom' },
  { key: 'vaccine', name: 'สุขภาพเด็กดี · สร้างเสริมภูมิคุ้มกัน', icon: 'vaccines' },
  { key: 'chronic', name: 'เบาหวาน · ความดัน · หอบหืด/COPD', icon: 'monitor_heart' },
  { key: 'tb', name: 'วัณโรค (PHCIS ↔ NTIP)', icon: 'pulmonology' },
  { key: 'hiv', name: 'รักปลอดภัย (HIV/STI)', icon: 'volunteer_activism' },
  { key: 'mental', name: 'สุขภาพจิต', icon: 'psychology' },
  { key: 'addiction', name: 'งานบำบัดยาเสพติด (ก้าวใหม่)', icon: 'healing' },
  { key: 'social', name: 'สังคมสงเคราะห์', icon: 'diversity_3' },
  { key: 'rehab', name: 'กายภาพบำบัด · เวชศาสตร์ฟื้นฟู', icon: 'accessibility_new' },
  { key: 'thai', name: 'แพทย์แผนไทย', icon: 'spa' },
  { key: 'eye', name: 'จักษุ', icon: 'visibility' },
  { key: 'homevisit', name: 'เยี่ยมบ้าน · สาธารณสุขชุมชน', icon: 'home_health' },
  { key: 'school', name: 'อนามัยโรงเรียน · สถานรับเลี้ยงเด็ก', icon: 'school' },
  { key: 'consent', name: 'ระบบความยินยอม (Consent)', icon: 'contract' },
  { key: 'external', name: 'คำขอข้อมูลจากหน่วยงานภายนอก', icon: 'outbox' },
  { key: 'admin', name: 'ตั้งค่าระบบ · ผู้ใช้ · บทบาท', icon: 'settings' }
];
window.FLOW_FILES = ['opd', 'refer', 'finance', 'pharmacy', 'lab', 'appointment', 'telemed', 'observation', 'dental', 'anc', 'fp', 'vaccine', 'chronic', 'tb', 'hiv', 'mental', 'addiction', 'social', 'rehab', 'thai', 'eye', 'homevisit', 'school', 'consent', 'external', 'admin'];
window.FLOW_FILES.forEach(function (k) { document.write('<script src="flow-scenarios/' + k + '.js"><\/script>'); });
