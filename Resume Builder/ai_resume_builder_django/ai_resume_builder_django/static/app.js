const API = "/api/resumes/";
let currentResume = null;
const $ = id => document.getElementById(id);
const value = id => $(id).value.trim();
function status(message, error=false){$("status").textContent=message;$("status").classList.toggle("error",error);}
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
const configs={
 education:{container:"educationEntries",fields:[["qualification","Qualification"],["institution","Institution"],["field","Field / specialization"],["dates","Dates"],["grade","Grade / CGPA (optional)"]]},
 projects:{container:"projectEntries",fields:[["name","Project name"],["dates","Dates"],["technologies","Technologies"],["description","Description"],["bullets","Bullet points (one per line)"]]},
 experience:{container:"experienceEntries",fields:[["role","Role / position"],["organization","Organization"],["dates","Dates"],["location","Location"],["description","Description"],["bullets","Bullet points (one per line)"]]},
 certifications:{container:"certificationEntries",fields:[["name","Certification name"],["issuer","Issuing organization"],["date","Date"]]}
};
function addEntry(type,data={}){
 const card=document.createElement("div");card.className="entry-card";
 card.innerHTML=configs[type].fields.map(([key,label])=>{
  const wide=["description","bullets"].includes(key)?"wide":"";
  const val=Array.isArray(data[key])?data[key].join("\n"):(data[key]||"");
  return `<label class="${wide}">${label}${wide?`<textarea data-key="${key}" rows="2">${esc(val)}</textarea>`:`<input data-key="${key}" value="${esc(val)}">`}</label>`;
 }).join("")+'<button type="button" class="remove-entry">Remove</button>';
 card.querySelector(".remove-entry").onclick=()=>card.remove();$(configs[type].container).append(card);
}
function entries(type){
 return [...$(configs[type].container).querySelectorAll(".entry-card")].map(card=>{
  const obj={};card.querySelectorAll("[data-key]").forEach(el=>{const k=el.dataset.key,v=el.value.trim();obj[k]=k==="bullets"?v.split("\n").map(x=>x.trim()).filter(Boolean):v;});
  return obj;
 }).filter(obj=>Object.values(obj).some(v=>Array.isArray(v)?v.length:v));
}
function payload(){
 return {title:value("title")||"My Resume",full_name:value("full_name"),email:value("email"),phone:value("phone"),location:value("location"),linkedin:value("linkedin"),github:value("github"),portfolio:value("portfolio"),summary:value("summary"),education:entries("education"),skills:value("skills").split(",").map(x=>x.trim()).filter(Boolean),projects:entries("projects"),experience:entries("experience"),certifications:entries("certifications")};
}
function fill(data){
 $("resumeForm").reset();Object.values(configs).forEach(c=>$(c.container).innerHTML="");
 $("resumeId").value=data.id||"";["title","full_name","email","phone","location","linkedin","github","portfolio","summary"].forEach(k=>$(k).value=data[k]||"");
 $("skills").value=(data.skills||[]).join(", ");Object.keys(configs).forEach(type=>(data[type]||[]).forEach(item=>addEntry(type,item)));
 currentResume=data.id||null;$("editorTitle").textContent=data.title||"New resume";loadList();
}
async function api(path="",opts={}){
 const res=await fetch(API+path,{headers:{"Content-Type":"application/json",...(opts.headers||{})},...opts});
 if(!res.ok){let msg=`Request failed (${res.status})`;try{msg=(await res.json()).detail||msg;}catch{}throw Error(msg);}
 return res.status===204?null:res.json();
}
async function loadList(){
 try{const list=await api();$("resumeList").innerHTML=list.length?"":'<p class="muted">No saved resumes yet.</p>';
 list.forEach(r=>{const el=document.createElement("div");el.className="resume-item"+(r.id===currentResume?" active":"");el.innerHTML=`<strong>${esc(r.title)}</strong><span>${esc(r.full_name||"No name added")}</span>`;el.onclick=async()=>{try{fill(await api(`${r.id}/`));status("Resume loaded.");}catch(e){status(e.message,true);}};$("resumeList").append(el);});
 }catch(e){$("resumeList").textContent=e.message;}
}
async function save(){
 const data=payload();if(!data.full_name){status("Please enter your full name before saving.",true);$("full_name").focus();return null;}
 try{const id=$("resumeId").value;const saved=await api(id?`${id}/`:"",{method:id?"PUT":"POST",body:JSON.stringify(data)});fill(saved);status("Draft saved.");return saved;}catch(e){status(e.message,true);return null;}
}
$("saveBtn").onclick=save;
$("newResumeBtn").onclick=()=>{fill({title:"My Resume",education:[],skills:[],projects:[],experience:[],certifications:[]});status("New draft started.");};
$("pdfBtn").onclick=async()=>{
 const saved=await save();if(!saved)return;
 try{const res=await fetch(`${API}${saved.id}/generate_pdf/`,{method:"POST"});if(!res.ok){let b={};try{b=await res.json();}catch{}throw Error(b.detail||"PDF generation failed.");}
 const blob=await res.blob(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`${(saved.full_name||"resume").replace(/\s+/g,"_")}_resume.pdf`;a.click();URL.revokeObjectURL(url);status("PDF generated. Check your downloads.");
 }catch(e){status(e.message,true);}
};
document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addEntry(b.dataset.add));
fill({title:"My Resume",education:[],skills:[],projects:[],experience:[],certifications:[]});loadList();
