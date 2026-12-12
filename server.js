const express = require('express');
const crypto = require('crypto');
const QRCode = require('qrcode');
const app = express();
const PORT = process.env.PORT || 3000;
const UPI_ID = '9502877675@ybl';
app.use(express.json({limit:'4kb'}));
app.post('/api/payment-log',(req,res)=>{
  console.log('[UPI DEBUG]', JSON.stringify({time:new Date().toISOString(),event:String(req.body?.event||'').slice(0,80),details:String(req.body?.details||'').slice(0,300)}));
  res.sendStatus(204);
});
app.post('/api/create-payment',async(req,res)=>{
  const amount=Number(req.body?.amount);
  if(!Number.isFinite(amount)||amount<1||amount>10000||Math.abs(amount*100-Math.round(amount*100))>0.000001) return res.status(400).json({error:'Enter a valid amount between ₹1 and ₹10,000.'});
  const ref='FN'+crypto.randomBytes(10).toString('hex');
  const query=Object.entries({pa:UPI_ID,pn:'Foodnati',am:amount.toFixed(2),cu:'INR',tn:'Foodnati Payment',tr:ref}).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
  const upi='upi://pay?'+query;
  try {
    const qr=await QRCode.toDataURL(upi,{width:320,margin:3,errorCorrectionLevel:'M'});
    console.log('[PAYMENT LINK CREATED]',{ref,amount});
    res.json({ref,upi,qr,ios:'phonepe://pay?'+query,android:'intent://pay?'+query+'#Intent;scheme=upi;package=com.phonepe.app;end'});
  } catch(e){console.error('[CREATE ERROR]',e.message);res.status(500).json({error:'Could not prepare payment.'});}
});
app.get('/',(req,res)=>res.type('html').send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Foodnati Payment Test</title><style>
*{box-sizing:border-box}body{margin:0;background:#f5f6f8;font:15px system-ui;color:#222;padding:24px}main{max-width:420px;margin:20px auto;background:white;padding:24px;border-radius:24px}h1{text-align:center;color:#07852d;margin:0}p{line-height:1.5}button,input{font:inherit;width:100%;padding:14px;border-radius:12px;margin:6px 0}input{border:1px solid #ccc}button{border:0;background:#e9f7ee;color:#07852d;font-weight:600;cursor:pointer}button.purple{background:#6739b7;color:white}button:disabled{opacity:.5}small{color:#666}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#111827;color:#86efac;padding:12px;border-radius:12px;max-height:220px;overflow:auto;font-size:11px}img{display:block;width:100%;max-width:260px;margin:auto}dialog{border:0;border-radius:20px;width:calc(100% - 48px);max-width:360px;padding:24px}dialog::backdrop{background:#0008}[hidden]{display:none!important}</style></head><body><main><h1>Foodnati</h1><p>Direct UPI payment test</p><label for="amount">Amount (₹)</label><input id="amount" type="number" min="1" max="10000" step="0.01" value="1"><button class="purple" id="phone">Pay with PhonePe</button><button id="other">Other UPI apps</button><button id="showqr">Show payment QR</button><button id="copy">Copy UPI ID</button><small>UPI ID: ${UPI_ID}</small><section id="qrbox" hidden><img id="qr" alt="UPI payment QR"><p>Scan using a UPI app on another device. Verify receiver and amount before paying.</p></section><p id="status" role="status">Payment not verified.</p><strong>Debug logs</strong><pre id="logs"></pre><button id="declined">Report payment declined</button></main><dialog id="confirm"><h3>Open payment app?</h3><p id="message"></p><button class="purple" id="open">Open App</button><button id="cancel">Cancel</button></dialog><script>
const $=id=>document.getElementById(id);let data=null,mode='',attempt=null,busy=false;
const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent),android=/Android/i.test(navigator.userAgent);
function log(event,details=''){ $('logs').textContent+=new Date().toLocaleTimeString()+' '+event+' '+details+'\\n';$('logs').scrollTop=$('logs').scrollHeight;fetch('/api/payment-log',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,details}),keepalive:true}).catch(()=>{}); }
function status(s){$('status').textContent=s;}
log('PAGE_LOADED',ios?'iOS':android?'Android':'Other');
async function prepare(m){if(busy)return;busy=true;data=null;$('qrbox').hidden=true;try{const amount=Number($('amount').value);if(!Number.isFinite(amount)||amount<1||amount>10000)throw Error('Invalid amount');log('PAYMENT_REQUESTED',m);const r=await fetch('/api/create-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount})});const d=await r.json();if(!r.ok)throw Error(d.error);data=d;mode=m;log('LINK_CREATED',d.ref);if(m==='qr'){$('qr').src=d.qr;$('qrbox').hidden=false;status('QR ready. Payment not verified.');return;}if(!ios&&!android){status('Use a mobile device or scan the QR.');return;}$('message').textContent='Open '+(m==='phone'?'PhonePe':'your UPI app')+' to pay ₹'+amount.toFixed(2)+'?';$('confirm').showModal();}catch(e){log('PREPARE_ERROR',e.message);status(e.message);}finally{busy=false;}}
$('phone').onclick=()=>prepare('phone');$('other').onclick=()=>prepare('other');$('showqr').onclick=()=>prepare('qr');$('cancel').onclick=()=>{$('confirm').close();log('USER_CANCELLED');};
$('open').onclick=()=>{if(!data)return;$('confirm').close();const url=mode==='phone'?(ios?data.ios:data.android):data.upi;const current={start:Date.now(),hidden:false};attempt=current;log('LAUNCH_REQUESTED',mode);status('Opening app. Payment not verified.');try{location.href=url;}catch(e){log('LAUNCH_ERROR',e.message);status('Unable to open app.');return;}setTimeout(()=>{if(attempt===current&&!current.hidden&&document.visibilityState==='visible'){log('LAUNCH_UNCONFIRMED');status('App opening not confirmed. Try QR or manual UPI ID if needed.');}},15000);};
document.addEventListener('visibilitychange',()=>{if(!attempt)return;if(document.hidden){attempt.hidden=true;log('PAGE_HIDDEN');}else if(attempt.hidden){log('RETURNED_UNVERIFIED',String(Date.now()-attempt.start)+'ms');attempt=null;status('Returned from app. Check payment status in your UPI app.');}});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText('${UPI_ID}');status('UPI ID copied. Open your UPI app and pay manually.');log('UPI_ID_COPIED');}catch(e){status('Copy manually: ${UPI_ID}');}};
$('declined').onclick=()=>{log('USER_REPORTED_DECLINED','Payment provider security rejection or other decline');status('Payment declined. Do not retry repeatedly. Contact PhonePe or use a supported merchant payment method.');};
window.addEventListener('error',e=>log('JS_ERROR',e.message));
</script></body></html>`));
app.listen(PORT,'0.0.0.0',()=>console.log('Foodnati Payment Server running on port '+PORT));
