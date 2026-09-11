/*
 FIRST STAR HOTEL - production configuration
 ใส่ค่า Supabase ของคุณเองใน 2 บรรทัดด้านล่าง
 ใช้เฉพาะ ANON/PUBLISHABLE KEY เท่านั้น
 ห้ามนำ SERVICE_ROLE KEY มาใส่ในเว็บไซต์
*/
window.SUPABASE_URL = "YOUR_SUPABASE_URL";
window.SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
window.db = (window.SUPABASE_URL.startsWith("https://") &&
            !window.SUPABASE_ANON_KEY.includes("YOUR_"))
          ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY)
          : null;