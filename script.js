const ROOMS=[
["Standard Room",950,2],["Twin Room",1000,2],["Superior Room",1150,2],["Deluxe Room",1380,2],
["Double Room",1450,2],["Family Room",1650,6],["Junior Suite",3100,4],["Suite Room",3500,2],
["Executive Room",4700,4],["Presidential Suite",8800,2]];
const BRANCHES=["สายไหม","ลาดพร้าว ซ.55","ลาดพร้าว ซ.62","ศรีนครินทร์","สีลม–ศาลาแดง","สามย่าน–หัวลำโพงสเตชั่น","หนองแขม","พระราม 2","สนามบินดอนเมือง","สนามบินสุวรรณภูมิ","พระประแดง","นนทบุรี","เซ็นทรัลรัตนาธิเบศร์","เซ็นทรัลแจ้งวัฒนะ","เทศบาลนครรังสิต","เมืองชลบุรี","บางแสน","พัทยา","ระยอง","ระยอง เพ","ระยอง เกาะเสม็ด","ระยอง PMY","จันทบุรี","จันทบุรี แหลมสิงห์","จันทบุรี ด่านผักกาด","ตราด","เกาะช้าง","หัวหิน","นราธิวาส","หาดใหญ่","พัทลุง","สุราษฎร์ธานี","นครศรีธรรมราช","เบตง","ปัตตานี","ชุมพร","สมุย","พะงัน","ภูเก็ต","สุรินทร์","เชียงใหม่"];
const money=n=>new Intl.NumberFormat("th-TH").format(n);
let selected=null, booking=null, slipFile=null;
let settings={bank:"ธนาคารเกียรตินาคิน",account_name:"ฝ่ายการเงิน คุณ พรประเสริฐ",account_no:"2086766481",promptpay:"",qr_url:"",coupon_code:"",coupon_percent:0};

async function loadSettings(){
 if(db){const r=await db.from("payment_settings").select("*").eq("active",true).limit(1).maybeSingle();if(r.data)settings=r.data;}
 else {try{const s=JSON.parse(localStorage.getItem("fs_settings"));if(s)settings=s;}catch{}}
}
function renderRooms(){roomsGrid.innerHTML=ROOMS.map((r,i)=>`<article class="card"><div class="room-icon">★</div><h3>${r[0]}</h3><p>รองรับโดยทั่วไป ${r[2]} คน</p><strong>${money(r[1])} <small>บาท/คืน</small></strong><button class="btn light" onclick="choose(${i})">เลือกห้อง</button></article>`).join("");}
function renderBranches(){branchesGrid.innerHTML=BRANCHES.map(b=>`<span>${b}</span>`).join("");}
function choose(i){selected=i;document.getElementById("app").innerHTML=form();document.getElementById("booking").scrollIntoView({behavior:"smooth"});}
function form(){return `<div class="panel"><h3>ข้อมูลการจอง — ${ROOMS[selected][0]}</h3><div class="notice">ราคาที่แสดงเป็นราคาอ้างอิง/ราคาเริ่มต้น ไม่ใช่การยืนยันห้องว่างหรือราคาสุทธิ</div>
<div class="form">
<label>สาขา<select id="branch">${BRANCHES.map(b=>`<option>${b}</option>`).join("")}</select></label>
<label>จำนวนห้อง<input id="qty" type="number" min="1" value="1"></label>
<label>Check-in<input id="cin" type="date"></label><label>Check-out<input id="cout" type="date"></label>
<label>ผู้ใหญ่<input id="adults" type="number" min="1" value="2"></label><label>เด็ก<input id="children" type="number" min="0" value="0"></label>
<label>ชื่อ-นามสกุล<input id="name" required></label><label>เบอร์โทรศัพท์<input id="phone" required></label>
<label>E-mail<input id="email" type="email"></label><label>ความต้องการเพิ่มเติม<input id="request"></label>
<label class="full">คูปองส่วนลด<div class="coupon"><input id="coupon" placeholder="ถ้ามี"><button class="btn light" onclick="summary()">ตรวจสอบ</button></div></label>
</div><div class="actions"><button class="btn dark" onclick="summary()">ตรวจสอบและสรุป</button></div></div>`;}
function nights(){const a=new Date(cin.value),b=new Date(cout.value);return cin.value&&cout.value&&b>a?Math.round((b-a)/86400000):0;}
async function summary(){
 await loadSettings();
 if(!name.value.trim()||!phone.value.trim())return alert("กรุณากรอกชื่อและเบอร์โทรศัพท์");
 const n=nights();if(!n)return alert("กรุณาเลือกวัน Check-in และ Check-out ให้ถูกต้อง");
 const r=ROOMS[selected],q=Math.max(1,+qty.value||1),sub=r[1]*n*q;
 const valid=settings.coupon_code&&coupon.value.trim().toUpperCase()===settings.coupon_code.toUpperCase();
 const disc=valid?sub*(+settings.coupon_percent||0)/100:0;
 booking={room_type:r[0],rate:r[1],room_qty:q,nights:n,branch:branch.value,check_in:cin.value,check_out:cout.value,adults:+adults.value||1,children:+children.value||0,customer_name:name.value.trim(),phone:phone.value.trim(),email:email.value.trim(),request:request.value.trim(),coupon_code:coupon.value.trim(),subtotal:sub,discount:disc,total:sub-disc};
 app.innerHTML=`<div class="panel"><h3>สรุปรายการจอง</h3><p><b>${booking.room_type}</b> × ${q} ห้อง × ${n} คืน</p><p>${booking.branch} • ${booking.check_in} → ${booking.check_out}</p><p>${booking.customer_name} • ${booking.phone}</p><hr><p>ค่าห้อง ${money(sub)} บาท</p><p>ส่วนลด ${money(disc)} บาท</p><div class="total">${money(booking.total)} บาท</div><div class="notice">ยอดนี้เป็นการคำนวณจากราคาอ้างอิงในเว็บไซต์ ต้องตรวจสอบราคา/ห้องว่างก่อนยืนยัน</div><div class="actions"><button class="btn light" onclick="choose(${selected})">แก้ไข</button><button class="btn dark" onclick="pay()">ไปชำระเงิน</button></div></div>`;
}
async function pay(){
 await loadSettings();
 app.innerHTML=`<div class="panel"><h3>ชำระเงิน</h3><div class="notice">กรุณาชำระตาม QR/ข้อมูลบัญชีล่าสุดที่ผู้ดูแลระบบกำหนด และแนบหลักฐาน การส่งสลิปยังไม่ใช่การยืนยันการจองจนกว่าจะตรวจสอบ</div>
<div class="paygrid"><div><h2>${money(booking.total)} บาท</h2><p><b>${settings.bank}</b><br>ชื่อบัญชี: ${settings.account_name}<br>เลขที่บัญชี: ${settings.account_no}</p>${settings.promptpay?`<p>PromptPay: ${settings.promptpay}</p>`:""}
<label class="upload">เลือกสลิป<input id="slip" type="file" accept="image/*,application/pdf" onchange="setSlip(this.files[0])"></label><div id="slipName"></div></div>
<div class="qr">${settings.qr_url?`<img src="${settings.qr_url}" alt="QR Payment">`:"<span>ยังไม่มี QR ที่ Admin กำหนด</span>"}</div></div>
<div class="actions"><button class="btn dark" onclick="submitBooking()">ส่งหลักฐานและสร้าง Booking</button></div></div>`;
}
function setSlip(f){slipFile=f||null;document.getElementById("slipName").textContent=f?`ไฟล์: ${f.name}`:"";}
async function submitBooking(){
 if(!booking)return;
 let id="FS-"+crypto.randomUUID().split("-")[0].toUpperCase();
 let rec={...booking,booking_id:id,status:slipFile?"PARTIALLY PAID":"PENDING PAYMENT"};
 if(db&&slipFile){
   const ext=(slipFile.name.split(".").pop()||"bin").toLowerCase();
   const path=`${id}.${ext}`;
   const up=await db.storage.from("payment-slips").upload(path,slipFile,{upsert:false});
   if(up.error)return alert("อัปโหลดสลิปไม่สำเร็จ: "+up.error.message);
   rec.slip_path=path;
 }
 if(db){
   const {error}=await db.from("bookings").insert(rec);
   if(error)return alert("บันทึกการจองไม่สำเร็จ: "+error.message);
 }else{
   const a=JSON.parse(localStorage.getItem("fs_bookings")||"[]");a.unshift({...rec,created_at:new Date().toISOString()});localStorage.setItem("fs_bookings",JSON.stringify(a));
 }
 app.innerHTML=`<div class="panel success"><div class="check">✓</div><h2>รับรายการจองแล้ว</h2><p>Booking ID</p><div class="booking-id">${id}</div><p>สถานะ: <b>${rec.status}</b></p><p>เจ้าหน้าที่จะตรวจสอบห้องว่าง ราคา และหลักฐานการชำระเงินก่อนยืนยันค่ะ/ครับ</p><a class="btn dark" href="index.html">กลับหน้าแรก</a></div>`;
}
renderRooms();renderBranches();