const API_BASE = "https://REPLACE-WITH-YOUR-WORKER.workers.dev";
let token="", selected="";
const $=id=>document.getElementById(id);
async function api(path,opts={}) {
 const headers={"Content-Type":"application/json",...(opts.headers||{})};
 if(token) headers.Authorization="Bearer "+token;
 const r=await fetch(API_BASE+path,{...opts,headers});
 const data=await r.json().catch(()=>({}));
 if(!r.ok) throw new Error(data.error||"Request failed");
 return data;
}
$("loginBtn").onclick=async()=>{
 try{const d=await api("/api/login",{method:"POST",body:JSON.stringify({password:$("password").value})});token=d.token;$("login").hidden=true;$("app").hidden=false;$("status").textContent="Authenticated";await loadDevices();}
 catch(e){$("loginError").textContent=e.message;}
};
$("refresh").onclick=loadDevices;
async function loadDevices(){
 try{const d=await api("/api/devices");$("deviceCount").textContent=d.devices.length;
 $("devices").innerHTML="";
 d.devices.forEach(x=>{const el=document.createElement("div");el.className="device"+(x.id===selected?" active":"");el.innerHTML=`<b></b><small></small>`;el.querySelector("b").textContent=x.name;el.querySelector("small").textContent="Last seen: "+new Date(x.last_seen).toLocaleString();el.onclick=()=>{selected=x.id;$("selectedName").textContent=x.name;$("deviceHint").textContent="Messages received by "+x.name;loadDevices();loadMessages();};$("devices").append(el);});
 if(!d.devices.length)$("devices").innerHTML='<p class="empty">No paired devices yet. Pair an Android phone using the receiver app.</p>';
 if(selected) loadMessages();
 }catch(e){$("status").textContent="Connection error";}
}
async function loadMessages(){
 if(!selected)return;
 const d=await api("/api/messages?deviceId="+encodeURIComponent(selected));
 const q=$("search").value.toLowerCase();$("messages").innerHTML="";
 const rows=d.messages.filter(m=>(m.sender+" "+m.body).toLowerCase().includes(q));
 if(!rows.length){$("messages").innerHTML='<p class="empty">No messages found for this device.</p>';return;}
 rows.forEach(m=>{const el=document.createElement("article");el.className="message";const head=document.createElement("div");const b=document.createElement("b");b.textContent=m.sender||"Unknown";const t=document.createElement("time");t.textContent=new Date(m.received_at).toLocaleString();head.append(b,t);const p=document.createElement("p");p.textContent=m.body;el.append(head,p);$("messages").append(el);});
}
$("search").oninput=()=>loadMessages();
