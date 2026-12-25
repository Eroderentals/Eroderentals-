import { createClient } from '@supabase/supabase-js';
import './style.css';

const envReady = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = envReady ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY) : null;
const app = document.querySelector('#app');

app.innerHTML = `
<header><div class="wrap"><b>ERODE RENTALS</b><small>CARS & BIKES · ERODE DISTRICT</small>
<h1>உங்கள் பயணம், உங்கள் தேர்வு.</h1><p>Company Fleet + Partner Fleet</p>
<nav><button data-tab="browse" class="active">வாகனங்கள்</button><button data-tab="owner">Owner Listing</button><button data-tab="account">OTP Login</button><button data-tab="admin">Admin</button></nav></div></header>
<main class="wrap">
<div id="connection" class="notice"></div>
<section id="browse" class="tab active"><h2>வாகனங்கள்</h2><div class="filters">
<select id="type"><option value="">All vehicles</option><option>Car</option><option>Bike</option></select>
<select id="mode"><option value="">All rental modes</option><option>Self Drive</option><option>With Driver</option></select></div>
<div class="section"><h3>🚘 நம்முடைய வாகனங்கள் · 0% Partner Commission</h3><div id="ours" class="grid"></div></div>
<div class="section"><h3>🤝 Partner வாகனங்கள் · 15% Commission</h3><div id="partners" class="grid"></div></div></section>
<section id="owner" class="tab"><h2>உங்கள் வாகனத்தைப் பதிவு செய்யுங்கள்</h2><form id="ownerForm" class="panel">
<label>Owner name<input name="owner_name" required></label><label>Mobile number<input name="phone" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" required></label>
<label>Vehicle type<select name="vehicle_type"><option>Car</option><option>Bike</option></select></label><label>Model<input name="model" required></label>
<label>Erode district location<input name="location" placeholder="Perundurai / Erode / Bhavani..." required></label>
<label>Rental mode<select name="rental_mode"><option>Self Drive</option><option>With Driver</option></select></label>
<label>Daily rate (₹)<input name="daily_rate" type="number" min="1" required></label>
<button>Submit for admin approval</button></form></section>
<section id="account" class="tab"><h2>Customer / Owner OTP Login</h2><div class="panel">
<label>Mobile number<input id="loginPhone" inputmode="numeric" maxlength="10" placeholder="10-digit number"></label>
<button id="sendOtp">Send OTP</button><div id="otpStep" hidden><label>Enter OTP<input id="otp" inputmode="numeric" maxlength="6"></label><button id="verifyOtp">Verify OTP</button></div><p id="authMsg" class="muted">OTP requires Supabase Phone Auth and an SMS provider configured in your Supabase project.</p>
<button class="secondary" id="logout" hidden>Sign out</button></div></section>
<section id="admin" class="tab"><h2>Admin review</h2><p class="muted">Admin role and access policies must be configured before public launch.</p><div id="adminQueue"></div></section>
<div class="notice">Prototype scaffold: payment is intentionally disabled until a verified merchant account and server-side payment verification are configured. Do not collect real payments in this starter.</div>
</main>`;

const status = document.querySelector('#connection');
status.textContent = supabase ? 'Database connection configured. Sign in to use protected actions.' : 'Setup needed: add Supabase project URL and anon key in .env.local, then run the SQL in supabase/schema.sql.';
const tabs = [...document.querySelectorAll('nav button')];
tabs.forEach(b => b.addEventListener('click', () => {
  tabs.forEach(x=>x.classList.toggle('active', x===b));
  document.querySelectorAll('.tab').forEach(s=>s.classList.toggle('active', s.id===b.dataset.tab));
  if (b.dataset.tab==='admin') loadAdmin();
}));
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadFleet(){
  if(!supabase){document.querySelector('#ours').innerHTML='<p class="muted">Connect Supabase to load live vehicles.</p>';document.querySelector('#partners').innerHTML='';return;}
  const {data,error}=await supabase.from('vehicles').select('*').eq('status','approved').order('created_at',{ascending:false});
  if(error){status.textContent='Database error: '+error.message;return;}
  const type=document.querySelector('#type').value, mode=document.querySelector('#mode').value;
  const list=(data||[]).filter(v=>(!type||v.vehicle_type===type)&&(!mode||v.rental_mode===mode));
  const render=v=>`<article class="card"><span class="pill">${esc(v.vehicle_type)}</span><h4>${esc(v.model)}</h4><p>${esc(v.location)} · ${esc(v.rental_mode)}</p><strong>₹${Number(v.daily_rate).toLocaleString('en-IN')} / day</strong><p class="muted">${v.fleet_type==='company'?'Company Fleet · 0% Partner Commission':'Partner Fleet · 15% Commission'}</p><button data-book="${v.id}">Booking request</button></article>`;
  document.querySelector('#ours').innerHTML=list.filter(v=>v.fleet_type==='company').map(render).join('')||'<p class="muted">No company vehicles listed.</p>';
  document.querySelector('#partners').innerHTML=list.filter(v=>v.fleet_type==='partner').map(render).join('')||'<p class="muted">No approved partner vehicles listed.</p>';
  document.querySelectorAll('[data-book]').forEach(b=>b.addEventListener('click',()=>createBooking(b.dataset.book)));
}
document.querySelector('#type').addEventListener('change',loadFleet);
document.querySelector('#mode').addEventListener('change',loadFleet);
async function createBooking(vehicleId){
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){alert('Please login with OTP before requesting a booking.');return;}
  const start=prompt('Pickup date (YYYY-MM-DD)'); if(!start)return;
  const days=Number(prompt('Number of rental days')); if(!Number.isInteger(days)||days<1)return alert('Enter valid rental days.');
  const {error}=await supabase.from('bookings').insert({customer_id:user.id,vehicle_id:vehicleId,start_date:start,duration_days:days,status:'requested'});
  alert(error?'Booking request failed: '+error.message:'Booking request submitted. This is not yet a confirmed booking.');
}
document.querySelector('#ownerForm').addEventListener('submit',async e=>{
  e.preventDefault(); if(!supabase)return alert('Connect Supabase first.');
  const {data:{user}}=await supabase.auth.getUser(); if(!user)return alert('Please login first.');
  const f=Object.fromEntries(new FormData(e.target));
  const {error}=await supabase.from('vehicles').insert({...f,owner_id:user.id,fleet_type:'partner',status:'pending'});
  alert(error?'Could not submit: '+error.message:'Submitted for admin approval.'); if(!error)e.target.reset();
});
document.querySelector('#sendOtp').addEventListener('click',async()=>{
  if(!supabase)return alert('Configure Supabase first.');
  const phone=document.querySelector('#loginPhone').value.trim();
  if(!/^[0-9]{10}$/.test(phone))return alert('Enter a valid 10-digit mobile number.');
  const {error}=await supabase.auth.signInWithOtp({phone:'+91'+phone});
  document.querySelector('#authMsg').textContent=error?error.message:'OTP request sent if phone auth/SMS is configured.';
  if(!error)document.querySelector('#otpStep').hidden=false;
});
document.querySelector('#verifyOtp').addEventListener('click',async()=>{
  const phone='+91'+document.querySelector('#loginPhone').value.trim(),token=document.querySelector('#otp').value.trim();
  const {error}=await supabase.auth.verifyOtp({phone,token,type:'sms'});
  document.querySelector('#authMsg').textContent=error?error.message:'Login successful.';
});
document.querySelector('#logout').addEventListener('click',async()=>{await supabase?.auth.signOut();document.querySelector('#authMsg').textContent='Signed out.'});
async function loadAdmin(){
  if(!supabase){document.querySelector('#adminQueue').textContent='Connect Supabase first.';return;}
  const {data,error}=await supabase.from('vehicles').select('*').eq('status','pending').order('created_at');
  document.querySelector('#adminQueue').innerHTML=error?esc(error.message):(data||[]).map(v=>`<div class="panel"><b>${esc(v.model)}</b><p>${esc(v.owner_name)} · ${esc(v.location)} · ₹${v.daily_rate}/day</p><button data-approve="${v.id}">Approve</button></div>`).join('')||'No pending listings.';
  document.querySelectorAll('[data-approve]').forEach(b=>b.addEventListener('click',async()=>{
    const {error}=await supabase.from('vehicles').update({status:'approved'}).eq('id',b.dataset.approve);
    if(error)alert(error.message);else loadAdmin();
  }));
}
loadFleet();
