let sb=null, sessionUser=null, myRole=null;
const $=id=>document.getElementById(id);
const cfg=()=>({url:localStorage.getItem('ward4_sb_url')||'',key:localStorage.getItem('ward4_sb_key')||''});
function setupClient(){const c=cfg();if(!c.url||!c.key){$('setupNotice').textContent='প্রথমে সেটিংস বিভাগে Supabase Project URL ও anon/publishable key যোগ করুন, তারপর SQL স্কিমা চালান।';$('setupNotice').classList.remove('hidden');return false;}sb=window.supabase.createClient(c.url,c.key);return true;}
function showApp(user){sessionUser=user;$('loginView').classList.add('hidden');$('appView').classList.remove('hidden');$('whoami').textContent=user.email||user.id;loadRole();}
function msg(el,s){$(el).textContent=s;}
async function loadRole(){
 const {data,error}=await sb
  .from('admin_profiles')
  .select('role,display_name')
  .eq('user_id',sessionUser.id)
  .single();

 if(error){
  alert('অ্যাডমিন যাচাইয়ের প্রকৃত ত্রুটি: '+error.message);
  await sb.auth.signOut();
  location.reload();
  return;
 }

 if(!data){
  alert('অ্যাডমিন প্রোফাইল পাওয়া যায়নি।');
  return;
 }

 myRole=data.role;
 $('adminsNav').classList.toggle('hidden',myRole!=='super_admin');
 await refreshAll();
 }
 async function refreshAll(){
 await loadContent();
 await loadFeedback();
 await loadAdmins();
 await loadVoterDocuments();

 $('countContent').textContent=document.querySelectorAll('#contentRows tr').length;
 $('countFeedback').textContent=document.querySelectorAll('#feedbackRows tr[data-pending="true"]').length;
 $('countVoters').textContent=document.querySelectorAll('#voterDocumentRows tr[data-doc]').length;
 $('countAdmins').textContent=document.querySelectorAll('#adminRows tr').length;
}
function page(name){document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));$('page-'+name).classList.remove('hidden');document.querySelectorAll('.navitem').forEach(b=>b.classList.toggle('active',b.dataset.page===name));$('pageTitle').textContent=({overview:'ড্যাশবোর্ড',content:'ওয়েবসাইট কনটেন্ট',feedback:'জনমত পর্যালোচনা',voters:'সুরক্ষিত ভোটার নথি',admins:'অ্যাডমিন ব্যবস্থাপনা',backup:'ডেটা এক্সপোর্ট',settings:'সেটআপ ও নিরাপত্তা'})[name];}
document.querySelectorAll('.navitem').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>page(b.dataset.go)));
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();if(!sb&&!setupClient())return;msg('loginMsg','লগইন হচ্ছে...');const {data,error}=await sb.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(error){msg('loginMsg',error.message);return;}showApp(data.user);});
$('logoutBtn').addEventListener('click',async()=>{await sb.auth.signOut();location.reload();});
$('saveConfig').addEventListener('click',()=>{localStorage.setItem('ward4_sb_url',$('sbUrl').value.trim());localStorage.setItem('ward4_sb_key',$('sbKey').value.trim());location.reload();});
const c=cfg();
$('sbUrl').value=c.url;
$('sbKey').value=c.key;

$('setupSbUrl').value=c.url;
$('setupSbKey').value=c.key;

$('setupSaveConfig').addEventListener('click',()=>{
 const url=$('setupSbUrl').value.trim();
 const key=$('setupSbKey').value.trim();

 if(!url||!key){
  $('setupMsg').textContent='Project URL ও Publishable Key দুটোই দিতে হবে।';
  return;
 }

 if(!/^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/.test(url)){
  $('setupMsg').textContent='সঠিক Supabase Project URL দিন।';
  return;
 }

 localStorage.setItem('ward4_sb_url',url);
 localStorage.setItem('ward4_sb_key',key);

 $('setupMsg').textContent='সেটিংস সংরক্ষিত হয়েছে। পেজ রিলোড হচ্ছে...';
 setTimeout(()=>location.reload(),500);
});;
async function loadContent(){const {data,error}=await sb.from('site_content').select('*').order('updated_at',{ascending:false});if(error){$('contentRows').innerHTML='<tr><td colspan="4">ডেটাবেজ প্রস্তুত নয়: '+esc(error.message)+'</td></tr>';return;}$('contentRows').innerHTML=(data||[]).map(x=>`<tr><td>${esc(x.content_type)}</td><td>${esc(x.title)}</td><td class="status">${x.is_published?'প্রকাশিত':'খসড়া'}</td><td><button data-edit="${x.id}">সম্পাদনা</button><button data-del="${x.id}">মুছুন</button></td></tr>`).join('')||'<tr><td colspan="4">কোনো কনটেন্ট নেই</td></tr>';document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editContent(data.find(x=>x.id===b.dataset.edit)));document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>deleteContent(b.dataset.del));}
function editContent(x){$('contentId').value=x.id;$('contentType').value=x.content_type;$('contentTitle').value=x.title;$('contentBody').value=x.body||'';$('contentUrl').value=x.media_url||'';$('contentPublished').value=String(x.is_published);window.scrollTo({top:0,behavior:'smooth'});}
$('clearContent').onclick=()=>{$('contentForm').reset();$('contentId').value='';};
$('contentForm').onsubmit=async e=>{e.preventDefault();const payload={content_type:$('contentType').value,title:$('contentTitle').value.trim(),body:$('contentBody').value,media_url:$('contentUrl').value||null,is_published:$('contentPublished').value==='true',updated_by:sessionUser.id};const id=$('contentId').value;const q=id?sb.from('site_content').update(payload).eq('id',id):sb.from('site_content').insert(payload);const {error}=await q;if(error){alert(error.message);return;}e.target.reset();$('contentId').value='';await refreshAll();alert('সংরক্ষিত হয়েছে।');};
async function deleteContent(id){if(!confirm('এই কনটেন্ট মুছে ফেলবেন?'))return;const {error}=await sb.from('site_content').delete().eq('id',id);if(error)alert(error.message);else refreshAll();}
async function loadFeedback(){const {data,error}=await sb.from('public_feedback').select('*').order('created_at',{ascending:false});if(error){$('feedbackRows').innerHTML='<tr><td colspan="5">ডেটাবেজ প্রস্তুত নয়</td></tr>';return;}$('feedbackRows').innerHTML=(data||[]).map(x=>`<tr data-pending="${x.status==='pending'}"><td>${new Date(x.created_at).toLocaleDateString('bn-BD')}</td><td>${esc(x.display_name||'নাম প্রকাশ করেননি')}</td><td>${esc(x.message)}</td><td>${esc(x.status)}</td><td>${x.status==='pending'?`<button data-approve="${x.id}">অনুমোদন</button><button data-reject="${x.id}">প্রত্যাখ্যান</button>`:'—'}</td></tr>`).join('')||'<tr><td colspan="5">কোনো মতামত নেই</td></tr>';document.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>moderate(b.dataset.approve,'approved'));document.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>moderate(b.dataset.reject,'rejected'));}
async function moderate(id,status){const {error}=await sb.from('public_feedback').update({status,reviewed_by:sessionUser.id}).eq('id',id);if(error)alert(error.message);else refreshAll();}
async function loadAdmins(){if(myRole!=='super_admin')return;const {data,error}=await sb.from('admin_profiles').select('user_id,role,display_name');$('adminRows').innerHTML=error?'<tr><td colspan="3">অ্যাক্সেস নেই</td></tr>':(data||[]).map(x=>`<tr><td>${esc(x.display_name||'—')}</td><td>${esc(x.role)}</td><td>${esc(x.user_id)}</td></tr>`).join('');}
async function loadVoterDocuments(){
 const box=$('voterDocumentRows');
 console.log('VOTER FUNCTION STARTED');
 const notice=$('voterDocMsg');

 if(!box || !notice) return;

 if(myRole!=='super_admin' && myRole!=='editor'){
  notice.textContent='এই নথি দেখার অনুমতি আপনার নেই।';
  box.innerHTML='';
  return;
 }

 notice.textContent='নথি লোড হচ্ছে...';

 const {data,error}=await sb
  .from('voter_documents')
  console.log('VOTER DATA:',data,'ERROR:',error);
  .select('id,area,gender,file_name,storage_path,created_at')
  .order('area')
  .order('gender');

 if(error){
  notice.textContent='নথি লোড করা যায়নি: '+error.message;
  box.innerHTML='';
  return;
 }

 if(!data || data.length===0){
  notice.textContent='কোনো ভোটার নথি পাওয়া যায়নি।';
  box.innerHTML='';
  return;
 }

 notice.textContent='মোট '+data.length+'টি সুরক্ষিত PDF নথি পাওয়া গেছে।';

 box.innerHTML=data.map(x=>`
  <tr data-doc="${esc(x.id)}">
   <td>${esc(x.area)}</td>
   <td>${esc(x.gender)}</td>
   <td>${esc(x.file_name)}</td>
   <td><button type="button" data-view-voter="${esc(x.id)}">দেখুন</button></td>
  </tr>
 `).join('');

 box.querySelectorAll('[data-view-voter]').forEach(button=>{
  button.addEventListener('click',async()=>{
   const doc=data.find(x=>x.id===button.dataset.viewVoter);
   if(!doc)return;

   button.disabled=true;
   button.textContent='খুলছে...';

   try{
    const {data:link,error}=await sb.storage
     .from('private-voter-lists')
     .createSignedUrl(doc.storage_path,120);

    if(error)throw error;
    if(!link?.signedUrl)throw new Error('নিরাপদ লিংক তৈরি হয়নি।');

    window.open(link.signedUrl,'_blank','noopener');
   }catch(err){
    alert('PDF খোলা যায়নি: '+err.message);
   }finally{
    button.disabled=false;
    button.textContent='দেখুন';
   }
  });
 });
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('exportBtn').onclick=async()=>{const tables=['site_content','public_feedback','admin_profiles'];const out={exported_at:new Date().toISOString(),tables:{}};for(const t of tables){const {data,error}=await sb.from(t).select('*');if(error){alert('Export error ('+t+'): '+error.message);return;}out.tables[t]=data;}download('ward4-export-'+Date.now()+'.json',JSON.stringify(out,null,2),'application/json');};
$('csvBtn').onclick=async()=>{const {data,error}=await sb.from('site_content').select('*');if(error){alert(error.message);return;}const cols=['content_type','title','body','media_url','is_published','created_at'];const csv=[cols.join(','),...(data||[]).map(r=>cols.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(','))].join('\n');download('ward4-content.csv','\ufeff'+csv,'text/csv');};
function download(name,data,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
async function boot(){if(!setupClient())return;const {data:{session}}=await sb.auth.getSession();if(session)showApp(session.user);}
boot();
