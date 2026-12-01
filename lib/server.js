const crypto = require('node:crypto');
const PRODUCTS = { card: { name: 'NFC-картка для відгуків', price: 800, stock: 14 }, stand: { name: 'NFC-підставка для відгуків', price: 1900, stock: 1 } };
function send(res, status, body) { res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); return res.end(JSON.stringify(body)); }
function env(name) { if (!process.env[name]) throw new Error(`Missing ${name}`); return process.env[name]; }
function sameOrigin(req) { const origin = req.headers.origin; return !origin || (req.headers.host && new URL(origin).host === req.headers.host); }
function cookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').map(p => { const i=p.indexOf('='); return i<0?['','']:[p.slice(0,i).trim(),decodeURIComponent(p.slice(i+1).trim())]; }).filter(([k])=>k)); }
function signature(value) { return crypto.createHmac('sha256', env('ADMIN_SESSION_SECRET')).update(value).digest('base64url'); }
function equal(a,b) { const x=Buffer.from(a),y=Buffer.from(b); return x.length===y.length&&crypto.timingSafeEqual(x,y); }
function sessionToken() { const p=Buffer.from(JSON.stringify({exp:Date.now()+8*60*60*1000})).toString('base64url'); return `${p}.${signature(p)}`; }
function hasSession(req) { try { const [p,s]=(cookies(req).admin_session||'').split('.'); return !!p&&!!s&&equal(s,signature(p))&&JSON.parse(Buffer.from(p,'base64url').toString()).exp>Date.now(); } catch { return false; } }
function cookie(value,age) { return `admin_session=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`; }
async function verifyTurnstile(token,req) { if(!token)return false; const body=new URLSearchParams({secret:env('TURNSTILE_SECRET_KEY'),response:token}); const ip=req.headers['x-forwarded-for']?.split(',')[0]?.trim(); if(ip)body.set('remoteip',ip); const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body}); if(!r.ok)return false; const data=await r.json(); return data.success===true&&(!data.hostname||data.hostname===req.headers.host?.split(':')[0]); }
async function db(path,options={}) { const key=env('SUPABASE_SERVICE_ROLE_KEY'),base=env('SUPABASE_URL').replace(/\/$/,''); const r=await fetch(`${base}/rest/v1/${path}`,{...options,headers:{apikey:key,Authorization:`Bearer ${key}`,'Content-Type':'application/json',...(options.headers||{})}}); const t=await r.text(); if(!r.ok)throw new Error(`Database error ${r.status}: ${t.slice(0,200)}`); return t?JSON.parse(t):null; }
module.exports={PRODUCTS,send,env,sameOrigin,hasSession,sessionToken,cookie,verifyTurnstile,db};
