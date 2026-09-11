const money=n=>new Intl.NumberFormat("th-TH").format(n);
let settings={bank:"ธนาคารเกียรตินาคิน",account_name:"ฝ่ายการเงิน คุณ พรประเสริฐ",account_no:"2086766481",promptpay:"",qr_url:"",coupon_code:"",coupon_percent:0,active:true};
let bookings=[];
async function load(){
 if(db){
   const s=await db.from("payment_settings").select("*").eq("active",true).limit(1).maybeSingle();if(s.data)settings=s.data;
   const b=await db.from("bookings").select("*").order("created_at",{ascending:false});if(b.error)return showError(b.error.message);bookings=b.data||[];
 }else{
   try{settings=JSON.parse(localStorage.getItem("fs_settings"))||settings;bookings=JSON.parse(localStorage.getItem("fs_bookings")||"[]");}catch{}
 }
 render();
}
function showError(x){adminApp.innerHTML=`<div class="panel"><h2>เกิดข้อผิดพลาด</h2><p>${x}</p></div>`;}
function render(){
 adminApp.innerHTML=`<div class="admin-head"><p class="eyebrow">BACK OFFICE</p><h1>FIRST STAR HOTEL — Admin</h1><div class="notice">โหมด ${db?"Supabase Database":"Local Test"} • สำหรับ production ให้เปิด Authentication และ Storage Policies ก่อนใช้งานจริง</div></div>
<div class="stats"><div><b>รายการจอง</b><strong>${bookings.length}</strong></div><div><b>รอตรวจสอบ</b><strong>${bookings.filter(x=>x.status==="PARTIALLY PAID").length}</strong></div><div><b>ยอดรายการ</b><strong>${money(bookings.reduce((a,x)=>a+(+x.total||0),0))}</strong></div></div>
<div class="panel"><h2>⚙️ การชำระเงิน</h2><div class="notice">QR ต้องเป็น QR ที่ฝ่ายการเงิน/ผู้ดูแลยืนยัน ระบบไม่สร้างหรือแก้ไข QR</div>
<div class="form"><label>ธนาคาร<input id="bank" value="${settings.bank||""}"></label><label>ชื่อบัญชี<input id="account_name" value="${settings.account_name||""}"></label><label>เลขบัญชี<input id="account_no" value="${settings.account_no||""}"></label><label>PromptPay<input id="promptpay" value="${settings.promptpay||""}"></label><label>รหัสคูปอง<input id="coupon_code" value="${settings.coupon_code||""}"></label><label>ส่วนลด %<input id="coupon_percent" type="number" min="0" max="100" value="${settings.coupon_percent||0}"></label><label class="full">อัปโหลด QR ใหม่<input id="qr" type="file" accept="image/*"></label></div>
<div class="qr smallqr">${settings.qr_url?`<img src="${settings.qr_url}">`:"ยังไม่มี QR"}</div><div class="actions"><button class="btn dark" onclick="save()">บันทึกการตั้งค่า</button></div></div>
<div class="panel"><h2>📋 รายการจอง</h2><div class="tablewrap"><table><thead><tr><th>Booking</th><th>ลูกค้า</th><th>ห้อง/สาขา</th><th>วันพัก</th><th>ยอด</th><th>สลิป</th><th>สถานะ</th></tr></thead><tbody>
${bookings.map(x=>`<tr><td>${x.booking_id}</td><td>${x.customer_name}<br>${x.phone}</td><td>${x.room_type}<br>${x.branch}</td><td>${x.check_in}<br>${x.check_out}</td><td>${money(x.total)}</td><td>${x.slip_path?(db?`<button class="btn light" onclick="slip('${x.slip_path}')">ดูสลิป</button>`:"แนบแล้ว"):"—"}</td><td><select onchange="status('${x.booking_id}',this.value)">${["PENDING PAYMENT","PARTIALLY PAID","FULLY PAID","CHECKED-IN","CHECKED-OUT","CANCELLED","REFUNDED"].map(v=>`<option ${v===x.status?"selected":""}>${v}</option>`).join("")}</select></td></tr>`).join("")||"<tr><td colspan=7>ยังไม่มีรายการ</td></tr>"}
</tbody></table></div></div>`;
}
async function save(){
 let qr=document.getElementById("qr").files[0];
 let next={...settings,bank:bank.value,account_name:account_name.value,account_no:account_no.value,promptpay:promptpay.value,coupon_code:coupon_code.value.trim(),coupon_percent:+coupon_percent.value||0,active:true};
 if(db){
   if(qr){
     const ext=(qr.name.split(".").pop()||"png").toLowerCase(),path=`${crypto.randomUUID()}.${ext}`;
     const up=await db.storage.from("payment-qr").upload(path,qr,{upsert:false});if(up.error)return alert(up.error.message);
     next.qr_url=db.storage.from("payment-qr").getPublicUrl(path).data.publicUrl;
   }
   const {data:old}=await db.from("payment_settings").select("id").eq("active",true).limit(1).maybeSingle();
   if(old?.id)next.id=old.id;
   const {error}=await db.from("payment_settings").upsert(next);if(error)return alert(error.message);
 }else{
   if(qr){const fr=new FileReader();fr.onload=()=>{next.qr_url=fr.result;localStorage.setItem("fs_settings",JSON.stringify(next));load()};fr.readAsDataURL(qr);return;}
   localStorage.setItem("fs_settings",JSON.stringify(next));
 }
 alert("บันทึกการตั้งค่าแล้ว");load();
}
async function status(id,v){
 if(db){const {error}=await db.from("bookings").update({status:v}).eq("booking_id",id);if(error)return alert(error.message);}
 else{bookings.forEach(x=>{if(x.booking_id===id)x.status=v});localStorage.setItem("fs_bookings",JSON.stringify(bookings));}
 load();
}
async function slip(path){
 if(!db)return;
 const r=await db.storage.from("payment-slips").createSignedUrl(path,600);
 if(r.error)return alert(r.error.message);
 window.open(r.data.signedUrl,"_blank");
}
load();