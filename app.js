import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const cfg = window.KCHAT_CONFIG || {};
const configured = cfg.supabaseUrl?.startsWith('https://') && !cfg.supabaseAnonKey?.startsWith('INCOLLA_');
const $ = id => document.getElementById(id);
const els = {auth:$('authPanel'),user:$('userPanel'),email:$('email'),login:$('loginBtn'),logout:$('logoutBtn'),userEmail:$('userEmail'),messages:$('messages'),form:$('composer'),input:$('messageInput'),send:$('sendBtn'),status:$('status'),hide:$('hideBtn')};
let db, user;

function status(text){els.status.textContent=text}
function escapeHtml(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function showError(error){console.error(error); alert(error?.message || String(error)); status('Errore')}
function renderMessage(m){
  const node=document.createElement('article'); node.className='bubble'+(user && m.user_id===user.id?' mine':'');
  const when=new Date(m.created_at).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  node.innerHTML=`<div class="meta"><b>${escapeHtml(m.sender_email.split('@')[0])}</b><time>${escapeHtml(when)}</time></div><div class="body">${escapeHtml(m.body)}</div>`;
  els.messages.appendChild(node); els.messages.scrollTop=els.messages.scrollHeight;
}
async function loadMessages(){
  const {data,error}=await db.from('messages').select('*').order('created_at',{ascending:true}).limit(200);
  if(error) throw error; els.messages.innerHTML=''; data.forEach(renderMessage);
}
async function applySession(session){
  user=session?.user || null; const active=!!user;
  els.auth.classList.toggle('hidden',active); els.user.classList.toggle('hidden',!active);
  els.input.disabled=!active; els.send.disabled=!active;
  if(!active){status('Accedi per iniziare');return}
  els.userEmail.textContent=user.email; status('Sincronizzazione...');
  try{await loadMessages(); status('Online') }catch(e){showError(e)}
}
async function init(){
  if(!configured){status('Configura config.js'); els.login.disabled=true; alert('Prima configura config.js con URL e chiave pubblica Supabase. Leggi README.md.'); return}
  db=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
  const {data}=await db.auth.getSession(); await applySession(data.session);
  db.auth.onAuthStateChange((_event,session)=>setTimeout(()=>applySession(session),0));
  db.channel('kchat-messages').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},payload=>renderMessage(payload.new)).subscribe();
}
els.login.onclick=async()=>{try{const email=els.email.value.trim();if(!email)return;status('Invio link...');const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:location.href.split('#')[0]}});if(error)throw error;alert('Controlla la posta e apri il link di accesso.');status('Link inviato')}catch(e){showError(e)}};
els.logout.onclick=async()=>{await db.auth.signOut();location.reload()};
els.form.onsubmit=async e=>{e.preventDefault();const body=els.input.value.trim();if(!body||!user)return;els.send.disabled=true;try{const {error}=await db.from('messages').insert({body,sender_email:user.email,user_id:user.id});if(error)throw error;els.input.value=''}catch(err){showError(err)}finally{els.send.disabled=false;els.input.focus()}};
els.hide.onmouseenter=()=>{document.body.style.visibility='hidden';setTimeout(()=>document.body.style.visibility='visible',2500)};
init();
