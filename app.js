// 1) Napravi projekat na https://supabase.com/
// 2) U Project Settings > API kopiraj Project URL i anon/public key.
// 3) Nalepi ih ispod. Nikada ne stavljaj service_role key u ovaj fajl.
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_ANON_KEY";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const sb = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let user=null, peerEmail="", chatChannel=null, callChannel=null, pc=null, localStream=null, pendingOffer=null;
const $=id=>document.getElementById(id);
function say(id,msg){$(id).textContent=msg}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab))});
function showUser(u){user=u;say('who',u?'Prijavljena: '+u.email:'Nisi prijavljena.');say('status',u?'Online':'Offline')}
if(!sb){say('authMsg','Prvo podesi Supabase URL i anon ključ u app.js, pa ponovo objavi GitHub.');}
else {
 sb.auth.getSession().then(({data})=>showUser(data.session?.user||null));
 sb.auth.onAuthStateChange((_e,s)=>showUser(s?.user||null));
}
$('signup').onclick=async()=>{if(!sb)return;const {data,error}=await sb.auth.signUp({email:$('email').value,password:$('password').value});say('authMsg',error?.message||'Proveri email za potvrdu registracije.');if(data.user)showUser(data.user)};
$('login').onclick=async()=>{if(!sb)return;const {data,error}=await sb.auth.signInWithPassword({email:$('email').value,password:$('password').value});say('authMsg',error?.message||'Uspešna prijava.');if(data.user)showUser(data.user)};
$('logout').onclick=async()=>{if(sb)await sb.auth.signOut();showUser(null)};
$('startChat').onclick=()=>{$('chatPeer').value=$('friendEmail').value;document.querySelector('[data-tab="chat"]').click();};
$('openChat').onclick=async()=>{if(!requireAuth())return;peerEmail=$('chatPeer').value.trim().toLowerCase();if(!peerEmail||peerEmail===user.email.toLowerCase())return say('chatMsg','Unesi email drugog registrovanog igrača.');if(chatChannel)await sb.removeChannel(chatChannel);chatChannel=sb.channel('dm-'+[user.email.toLowerCase(),peerEmail].sort().join('-')).on('broadcast',{event:'message'},({payload})=>addMessage(payload)).subscribe();say('chatMsg','Razgovor je povezan. Poruke se šalju uživo dok ste oboje u aplikaciji.');};
function addMessage(m){const d=document.createElement('div');d.className='msg';d.textContent=m.from+': '+m.text;$('chatLog').appendChild(d);$('chatLog').scrollTop=$('chatLog').scrollHeight}
$('sendChat').onclick=async()=>{if(!requireAuth()||!chatChannel)return say('chatMsg','Prvo poveži razgovor.');const text=$('chatText').value.trim();if(!text)return;await chatChannel.send({type:'broadcast',event:'message',payload:{from:user.email,text}});addMessage({from:'Ja',text});$('chatText').value='';};
function requireAuth(){if(!sb){alert('Podesi Supabase u app.js.');return false}if(!user){alert('Prvo se registruj ili prijavi.');return false}return true}
async function setupCallChannel(){const room='call-'+[user.email.toLowerCase(),$('videoPeer').value.trim().toLowerCase()].sort().join('-');if(callChannel)await sb.removeChannel(callChannel);callChannel=sb.channel(room).on('broadcast',{event:'signal'},async({payload})=>{if(payload.from===user.email)return;try{if(payload.description){await pc.setRemoteDescription(payload.description);if(payload.description.type==='offer'){pendingOffer=true; say('callMsg','Dolazni poziv — pritisni Javi se.')}}if(payload.candidate&&pc)await pc.addIceCandidate(payload.candidate)}catch(e){say('callMsg','Greška poziva: '+e.message)}}).subscribe();return callChannel}
async function startMedia(){localStream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});$('localVideo').srcObject=localStream;pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});localStream.getTracks().forEach(t=>pc.addTrack(t,localStream));pc.ontrack=e=>$('remoteVideo').srcObject=e.streams[0];pc.onicecandidate=e=>{if(e.candidate&&callChannel)callChannel.send({type:'broadcast',event:'signal',payload:{from:user.email,candidate:e.candidate}})}}
$('call').onclick=async()=>{if(!requireAuth())return;try{if(!navigator.mediaDevices?.getUserMedia)throw Error('Kamera radi samo preko HTTPS sajta.');await setupCallChannel();await startMedia();const offer=await pc.createOffer();await pc.setLocalDescription(offer);await callChannel.send({type:'broadcast',event:'signal',payload:{from:user.email,description:offer}});say('callMsg','Poziv je poslat. Sačekaj da druga osoba pritisne Javi se.')}catch(e){say('callMsg',e.message)}};
$('answer').onclick=async()=>{if(!requireAuth())return;try{if(!callChannel)await setupCallChannel();if(!pc)await startMedia();if(!pendingOffer)return say('callMsg','Nema dolaznog poziva. Pozivalac mora ponovo da pozove.');const answer=await pc.createAnswer();await pc.setLocalDescription(answer);await callChannel.send({type:'broadcast',event:'signal',payload:{from:user.email,description:answer}});pendingOffer=false;say('callMsg','Odgovor je poslat.')}catch(e){say('callMsg',e.message)}};
$('hangup').onclick=()=>{if(pc)pc.close();pc=null;if(localStream)localStream.getTracks().forEach(t=>t.stop());localStream=null;$('localVideo').srcObject=null;$('remoteVideo').srcObject=null;say('callMsg','Poziv je prekinut.')};
// Simple playable match-3 board (local prototype)
const gems=['💎','⭐','🔮','🍀','🔥'];let board=[],selected=-1,score=0;
function newBoard(){board=Array.from({length:25},()=>Math.floor(Math.random()*5));selected=-1;render()}
function render(){$('board').innerHTML='';board.forEach((v,i)=>{let b=document.createElement('button');b.className='tile'+(selected===i?' sel':'');b.textContent=gems[v];b.onclick=()=>pick(i);$('board').appendChild(b)});$('score').textContent=score}
function pick(i){if(selected<0){selected=i;render();return}let a=selected,b=i,adj=(Math.abs(a-b)===1&&Math.floor(a/5)===Math.floor(b/5))||Math.abs(a-b)===5;if(!adj){selected=i;render();return}[board[a],board[b]]=[board[b],board[a]];selected=-1;let hit=new Set();for(let r=0;r<5;r++)for(let c=0;c<5;c++){let k=r*5+c;if(c<3&&board[k]===board[k+1]&&board[k]===board[k+2])[k,k+1,k+2].forEach(x=>hit.add(x));if(r<3&&board[k]===board[k+5]&&board[k]===board[k+10])[k,k+5,k+10].forEach(x=>hit.add(x))}if(hit.size){score+=hit.size*10;hit.forEach(k=>board[k]=Math.floor(Math.random()*5));$('gameMsg').textContent='Odlično! +'+hit.size*10+' poena.'}else $('gameMsg').textContent='Nema kombinacije — probaj ponovo.';render()}
$('newGame').onclick=()=>{score=0;newBoard()};newBoard();
