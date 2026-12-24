/* Deutsch Lernen - Supabase integration. The publishable key is public.
   Authorization is enforced by the user's access token and database RLS. */
(() => {
  'use strict';
  const PROJECT = 'https://kiajcgawgsmfcinhdfne.supabase.co';
  const PUBLIC_KEY = 'sb_publishable_TF43yLNyyDZ_aJXQSnNjxg_CYGKfS9I';
  const SESSION = 'deutsch-sync-v1:session';
  const PREFIX = 'deutsch-sync-v1:';
  const GUEST = 'guest';
  const LEGACY_LESSON = 'Lektion 8';
  const el = $;
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
    catch { return fallback; }
  };
  function put(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  const freshState = defaultState;
  const accountStateKey = uid => uid === GUEST ? LEGACY_STORAGE_KEY : PREFIX+'state:'+uid;
  let session = read(SESSION, null);
  if (!session?.uid || !session.refresh || !session.access) session = null;
  let scope = session?.uid || GUEST;
  let needsLogin = false;
  let busy = false, authBusy = false, timer = null;
  let history = [], lastSync = null;
  let statusText = '';
  let lastQuestion = null, questionStart = 0;
  let historyComplete = false;
  const pendingPrefix = uid => PREFIX+'pending:'+uid+':';
  const pending = uid => {
    const list=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(k?.startsWith(pendingPrefix(uid))){
        const row=read(k,null);
        if(row?.id && row?.question_id && qById(row.question_id) && row.lesson===lessonFor(qById(row.question_id))) list.push(row);
      }
    }
    return list;
  };
  const cacheKey = uid => PREFIX+'history:'+uid;
  const canonicalTime = time => {
    const value = new Date(time);
    return Number.isFinite(+value)?value.toISOString():'';
  };
  const stampFor = row => canonicalTime(row.answered_at)+'|'+row.id;
  const ordered = list => [...list].sort((a,b) => stampFor(b).localeCompare(stampFor(a)));
  const combined = (...lists) => ordered([...new Map(lists.flat().map(x=>[x.id,x])).values()]);
  function setStatus(message, tone='') {
    statusText=message;
    el('syncStatus').textContent=message;
    el('syncStatus').dataset.tone=tone;
    el('syncAccount').textContent=session ? '学习账户已登录' : '本机练习';
    el('syncOpen').textContent=session?'账户与同步':'登录并同步';
    el('syncLoginForm').hidden=!!session&&!needsLogin;
    el('syncLogged').hidden=!session;
    el('syncEmail').textContent=session?.email || '';
    el('syncPending').textContent=session ? '待同步 '+pending(scope).length+' 条' : '登录后可合并本机记录';
    el('syncNow').disabled=busy || authBusy;
    el('syncLogout').disabled=authBusy;
    el('syncLogin').disabled=authBusy;
    el('historyScope').textContent=session?
      (historyComplete?'云端记录与本机待同步记录':'本机缓存及待同步记录'):'本机记录（升级前仅保留每题最近答案）';
  }
  function repaint() {
    renderStats();
    if(!el('homePage').hidden) renderHome();
    if(!el('sectionPage').hidden) {
      const c=counts(secQuestions(state.currentSection));
      el('sectionDone').textContent=c.done; el('sectionAccuracy').textContent=c.rate;
    }
    if(!el('recordsPage').hidden) renderRecords();
    if(!el('wrongPage').hidden) renderWrong();
    // Avoid replacing the question or its diagram while the user is answering.
  }
  function rowFor(q, choice, duration, timestamp=new Date().toISOString()) {
    if(!validAnswer(q,choice))throw Error('invalid_answer');
    return {id:crypto.randomUUID(),lesson:lessonFor(q),question_id:q.id,knowledge_point:q.point,
      selected_answer:encodeAnswer(q,choice),correct_answer:solutionLabel(q),
      is_correct:grade(q,choice),duration_seconds:duration,answered_at:timestamp};
  }
  function chooseIndex(row){return decodeAnswer(row);}
  // The local queue is durable before a submission is acknowledged in the UI.
  function enqueue(uid,row){
    put(pendingPrefix(uid)+row.id,row);
  }
  function reconcile(list) {
    const active=!el('quizPage').hidden&&!summaryMode?currentQ():null;
    const wasSubmitted=active&&isSubmitted(active),oldAnswer=active?JSON.stringify(state.answers[active.id]):null;
    state.answerTimes ||= {};
    for(const row of list) {
      const i=chooseIndex(row);
      if(i===undefined)continue;
      const stamp=stampFor(row);
      if((state.answerTimes[row.question_id]||'')<=stamp){
        state.answers[row.question_id]=i; state.answerTimes[row.question_id]=stamp;
      }
    }
    // An answer arriving from another device must not lock the on-screen question
    // mid-attempt. Keep the current attempt available and update already-graded views.
    if(active&&!wasSubmitted&&hasAnswer(active)){state.retrying||={};state.retrying[active.id]=true;}
    else if(active&&wasSubmitted&&oldAnswer!==JSON.stringify(state.answers[active.id]))renderQuiz();
    save();
  }
  function updateHistoryView() {
    const all=combined(history,pending(scope));
    const evaluated=all.filter(r=>r.is_correct===true||r.is_correct===false); const correct=evaluated.filter(r=>r.is_correct===true).length;
    el('historyTotal').textContent=String(all.length);
    el('historyRate').textContent=evaluated.length?Math.round(correct/evaluated.length*100)+'%':'—';
    const known=all.filter(r=>r.duration_seconds!==null && Number.isFinite(r.duration_seconds));
    el('historyTime').textContent=known.length?Math.round(known.reduce((sum,r)=>sum+r.duration_seconds,0)/60)+' 分钟':'—';
    const today=new Date().toLocaleDateString();
    const todays=all.filter(r=>new Date(r.answered_at).toLocaleDateString()===today);
    const todayGraded=todays.filter(r=>r.is_correct===true||r.is_correct===false);const todayCorrect=todayGraded.filter(r=>r.is_correct===true).length;
    el('historyToday').textContent='今日 '+todays.length+' 次作答 · '+(todayGraded.length?Math.round(todayCorrect/todayGraded.length*100)+'% 正确':todays.length?'含自评，暂无客观评分':'暂无作答');
    const weak=el('weakPoints');weak.replaceChildren();
    const points=new Map();
    for(const row of all){
      if(row.is_correct===null)continue; const q=qById(row.question_id);const point=(q?unitLabel(q)+' · '+q.point:row.knowledge_point||row.lesson);
      const group=points.get(point)||{point,attempts:0,errors:0};
      group.attempts++;if(!row.is_correct)group.errors++;points.set(point,group);
    }
    const weakList=[...points.values()].filter(p=>p.errors>0)
      .sort((a,b)=>b.errors-a.errors||b.errors/b.attempts-a.errors/a.attempts).slice(0,5);
    if(weakList.length){
      const heading=document.createElement('strong');heading.textContent='建议复习的知识点';weak.appendChild(heading);
      for(const p of weakList){
        const line=document.createElement('div');line.className='tiny';line.textContent=p.point+' · 错 '+p.errors+'/'+p.attempts+' 次';
        weak.appendChild(line);
      }
    }
    const host=el('historyRows');
    host.replaceChildren();
    for(const row of all.slice(0,100)){
      const q=qById(row.question_id);
      const item=document.createElement('div');item.className='history-row';
      const body=document.createElement('div');
      const name=document.createElement('strong');name.textContent=q?.stem||row.question_id;
      const note=document.createElement('div');note.className='tiny';
      const date=new Date(row.answered_at);
      note.textContent=(q?.point||row.knowledge_point||row.lesson)+' · '+(Number.isFinite(+date)?date.toLocaleString('zh-CN',{hour12:false}):'时间未知');
      const answer=document.createElement('div');answer.className='tiny';
      const decoded=decodeAnswer(row); answer.textContent='你的答案 '+(q&&decoded!==undefined?answerLabel(q,decoded):row.selected_answer)+' · '+(row.is_correct===null?'自评题，不计正确率':'正确答案 '+row.correct_answer);
      body.append(name,note,answer);
      const result=document.createElement('span');result.className=row.is_correct===null?'history-neutral':row.is_correct?'history-ok':'history-bad';
      result.textContent=row.is_correct===null?'自评':row.is_correct?'答对':'答错';
      item.append(body,result);host.appendChild(item);
    }
    if(!all.length)host.textContent='暂无历次记录。提交答案后自动记录。';
    el('historyLimit').textContent=all.length>100?'显示最近 100 条；导出历史包含当前已加载的全部记录。':'';
  }
  function refreshUI(){
    updateHistoryView();
    el('syncPending').textContent=session?'待同步 '+pending(scope).length+' 条':'登录后可合并本机记录';
  }
  function loadScope(uid) {
    scope=uid; STORAGE_KEY=accountStateKey(uid);
    const loaded=read(STORAGE_KEY,null);
    state={...freshState(),...(loaded?.answers?loaded:{})};
    state.selected=null;state.retrying={};
    resetQuestion(); activeList=[]; activeTitle=''; recordSubset=null; recordScope='all'; wrongScope='all';
    reviewTab='wrong';favoriteScope='all';
    el('wrongList').replaceChildren();el('recordList').replaceChildren();
    el('reviewRetry').onclick=null;
    history=read(cacheKey(uid),[]);
    if(!Array.isArray(history))history=[];
    historyComplete=false; lastSync=null;
    reconcile(combined(history,pending(scope)));
    renderHome();showPage(location.hash==='#words'?'words':'home');refreshUI();
    favorites?.account();favorites?.schedule();
  }
  function seedLegacy(uid){
    // Old versions only stored the latest choice. Use import time, not fabricated historical time.
    const events=combined(read(cacheKey(uid),[]),pending(uid));
    const existing=new Set(events.map(row=>row.question_id));
    for(const [qid,choice] of Object.entries(state.answers)){
      const q=qById(qid);
      if(validAnswer(q,choice) && !existing.has(qid)){
        enqueue(uid,rowFor(q,choice,null));
      }
    }
  }
  function setSession(data){
    if(!data?.user?.id||!data.access_token||!data.refresh_token)
      throw Error('登录未返回有效账户信息');
    const next={uid:data.user.id,email:data.user.email||'',access:data.access_token,
      refresh:data.refresh_token,expires:Date.now()+Number(data.expires_in||3600)*1000};
    put(SESSION,next);
    session=next;needsLogin=false;return next;
  }
  class HttpError extends Error { constructor(status,code){super('HTTP '+status);this.status=status;this.code=code;} }
  async function request(path,{method='GET',body,token,prefer}={}){
    const headers={apikey:PUBLIC_KEY,Accept:'application/json'};
    if(token)headers.Authorization='Bearer '+token;
    if(body!==undefined)headers['Content-Type']='application/json';
    if(prefer)headers.Prefer=prefer;
    const response=await fetch(PROJECT+path,{method,headers,
      body:body===undefined?undefined:JSON.stringify(body),
      cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(18000):undefined});
    if(!response.ok){
      let result={};try{result=await response.json()}catch{}
      throw new HttpError(response.status,result.error_code||result.code||'');
    }
    if(response.status===204||response.headers.get('content-length')==='0')return null;
    const txt=await response.text();
    return txt?JSON.parse(txt):null;
  }
  const withLock = (name,fn) => navigator.locks?.request?
    navigator.locks.request(PREFIX+name,fn):fn();
  async function access(uid,force=false) {
    return withLock('refresh',async()=>{
      const saved=read(SESSION,null);
      if(!saved||saved.uid!==uid||scope!==uid)throw new HttpError(401,'session_changed');
      if(saved.access!==session?.access&&saved.expires>Date.now()+60000) {
        session=saved;return saved.access;
      }
      session=saved;
      if(!force&&session.expires>Date.now()+60000)return session.access;
      const refreshToken=session.refresh;
      let data;
      try{data=await request('/auth/v1/token?grant_type=refresh_token',
        {method:'POST',body:{refresh_token:session.refresh}});}
      catch(error){
        if([400,401,403].includes(error.status)) needsLogin=true;
        throw error;
      }
      if(data?.user?.id!==uid||read(SESSION,null)?.refresh!==refreshToken)
        throw new HttpError(401,'session_changed');
      return setSession(data).access;
    });
  }
  async function authRequest(uid,path,opts={}){
    let token=await access(uid);
    try{return await request(path,{...opts,token});}
    catch(error){
      if(error.status!==401||needsLogin)throw error;
      token=await access(uid,true);
      try{return await request(path,{...opts,token});}
      catch(second){if(second.status===401)needsLogin=true;throw second;}
    }
  }
  const favorites=window.DLFavorites=window.createQuestionFavorites?.({
    scope:()=>scope,request:authRequest,withLock,sessionKey:SESSION
  });
  function syncMessage(error){
    if(needsLogin||[400,401].includes(error.status)&&error.code==='session_changed')
      return '登录已失效，请重新登录。待同步记录仍在本机。';
    if(error.status===403||error.code==='42501')
      return '数据库权限未生效，记录已留在本机，请检查 answer_records 的 RLS 与授权。';
    if(error.status===404||error.code==='PGRST205')
      return '数据库表尚不可访问，记录已留在本机。';
    if(error.status===400) return '数据库拒绝了同步请求，记录已留在本机。';
    return '暂时无法同步。已保存在本机，联网后自动重试。';
  }
  async function doSync() {
    if(!session||needsLogin||busy||authBusy)return;
    if(navigator.onLine===false){setStatus('离线 · 待联网同步');return;}
    const uid=scope;
    busy=true;setStatus('正在同步…');
    try{
      await withLock('sync:'+uid,async()=>{
        if(scope!==uid||!session)return;
        const queued=pending(uid);
        for(let i=0;i<queued.length;i+=100){
          const batch=queued.slice(i,i+100);
          await authRequest(uid,'/rest/v1/answer_records?on_conflict=id',{
            method:'POST',prefer:'resolution=ignore-duplicates,return=minimal',
            body:batch.map(row=>({...row,user_id:uid}))
          });
          // Retain uploaded records in the offline history before removing queue items.
          const uploaded=combined(read(cacheKey(uid),[]),batch);
          put(cacheKey(uid),uploaded.slice(0,300));
          for(const row of batch)localStorage.removeItem(pendingPrefix(uid)+row.id);
          if(scope===uid)history=combined(history,batch);
        }
        const rows=[];
        let cursor='';
        for(;;){
          const params=new URLSearchParams({
            select:'id,lesson,question_id,knowledge_point,selected_answer,correct_answer,is_correct,duration_seconds,answered_at',
            user_id:'eq.'+uid,lesson:LESSON_FILTER,order:'id.asc',limit:'500'});
          if(cursor)params.set('id','gt.'+cursor);
          const page=await authRequest(uid,'/rest/v1/answer_records?'+params);
          if(!Array.isArray(page))throw Error('Unexpected response');
          rows.push(...page.filter(row=>qById(row.question_id)&&row.lesson===lessonFor(qById(row.question_id))));
          if(page.length===0)break;
          const next=page[page.length-1]?.id;
          if(!next||next===cursor)throw Error('Invalid pagination');
          cursor=next;
        }
        if(scope!==uid)return;
        history=combined(rows,pending(uid));
        historyComplete=true;
        put(cacheKey(uid),history.slice(0,300));
        reconcile(history);
        lastSync=new Date();
      });
      if(scope===uid){
        repaint();refreshUI();
        const n=pending(uid).length;
        setStatus(n?'有 '+n+' 条记录待同步':'已同步 · '+lastSync?.toLocaleTimeString('zh-CN',{hour12:false}),n?'':'ok');
        if(n)schedule();
      }
    }catch(error){
      if(scope===uid)setStatus(syncMessage(error),'warn');
    }finally{
      busy=false;el('syncNow').disabled=authBusy;
      if(scope===uid)refreshUI();
    }
  }
  function schedule() {
    if(!session||needsLogin)return;
    clearTimeout(timer);timer=setTimeout(doSync,350);
  }
  function saveAttempt(q,choice,duration=null) {
    const row=rowFor(q,choice,duration);
    try{
      enqueue(scope,row);
      state.answerTimes||={};state.answerTimes[q.id]=stampFor(row);
      state.answers[q.id]=choice;save();
      refreshUI();
      if(session){setStatus('已保存到本机 · 等待同步');schedule();}
      else setStatus('已保存在本机');
      return true;
    }catch {
      setStatus('本机存储空间不足或被禁用，本次答案尚未保存。','warn');
      return false;
    }
  }
  // Vocabulary uses this account's refresh lock. Never expose tokens to the learning module.
  window.wordAccount={
    scope:()=>scope,
    async request(uid,query,rows){
      if(!session||uid!==scope||needsLogin)throw new HttpError(401,'session_changed');
      const base='/rest/v1/de_vocab_events?';
      if(rows)return authRequest(uid,base+'on_conflict=user_id,event_id',{
        method:'POST',prefer:'resolution=ignore-duplicates,return=minimal',
        body:rows.map(({event_id,kind,occurred_at,payload})=>({event_id,kind,occurred_at,payload,user_id:uid}))
      });
      return authRequest(uid,base+new URLSearchParams({...query,user_id:'eq.'+uid}));
    }
  };
  window.deutschSync={
    onQuestion(q){
      if(lastQuestion!==q.id){lastQuestion=q.id;questionStart=Date.now();}
    },
    onRetry(){lastQuestion=null;},
    onSubmit(q,choice){
      const seconds=lastQuestion===q.id&&questionStart?
        Math.min(86400,Math.max(0,Math.round((Date.now()-questionStart)/1000))):null;
      return saveAttempt(q,choice,seconds);
    },
    onImport(added){
      for(const id of Object.keys(added)){
        const q=qById(id); if(validAnswer(q,added[id]))saveAttempt(q,added[id]);
      }
    }
  };

  el('syncOpen').onclick=()=>el('syncDialog').showModal();
  el('syncClose').onclick=()=>el('syncDialog').close();
  el('syncNow').onclick=()=>{window.vocab?.sync(true);return Promise.all([doSync(),favorites?.sync()]);};
  el('syncLoginForm').onsubmit=async event=>{
    event.preventDefault();
    if(authBusy||busy)return;
    authBusy=true;el('syncLogin').disabled=true;
    el('loginStatus').textContent='正在登录…';
    const email=el('loginEmail').value.trim(),password=el('loginPassword').value;
    const migrate=el('mergeGuest').checked&&scope===GUEST;
    let guestRows=[];
    try{
      if(migrate){seedLegacy(GUEST);guestRows=pending(GUEST);}
      const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
      // A reauthentication cannot move pending jobs into a different account.
      if(scope!==GUEST&&data?.user?.id!==scope)throw Error('account_mismatch');
      const uid=data?.user?.id;
      if(!uid||!data.access_token||!data.refresh_token)throw Error('invalid_session');
      if(migrate&&guestRows.length){
        // Keep stable UUIDs so retrying an interrupted migration cannot duplicate rows.
        for(const row of guestRows)enqueue(uid,row);
        // Preserve the pre-upgrade guest snapshot even after migration.
        put(PREFIX+'migrated-guest:'+uid,read(LEGACY_STORAGE_KEY,null));
      }
      const finishFavorites=migrate?favorites?.migrate(uid):null;
      setSession(data);
      finishFavorites?.();
      if(migrate&&guestRows.length){
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        for(const row of guestRows)localStorage.removeItem(pendingPrefix(GUEST)+row.id);
      }
      loadScope(uid);
      window.vocab?.account(uid,migrate);
      el('loginPassword').value='';
      el('loginStatus').textContent='登录成功，正在同步';
      el('syncDialog').close();
      setStatus('已登录 · 正在同步');
    }catch(error){
      el('loginPassword').value='';
      if(error.message==='account_mismatch')el('loginStatus').textContent='请使用原账户重新登录，或先退出再换账户。';
      else if([400,401,403].includes(error.status)) el('loginStatus').textContent='登录失败，请核对在 Supabase 创建的邮箱和学习账户密码。';
      else el('loginStatus').textContent='暂时无法完成登录或本机记录迁移，请检查网络与存储空间后重试。';
    }finally{
      authBusy=false;el('syncLogin').disabled=false;
      if(session&&scope===session.uid){setStatus('已登录 · 等待同步');schedule();}
    }
  };
  el('syncLogout').onclick=async()=>{
    if(!session||authBusy)return;
    const previous=session;
    try{localStorage.removeItem(SESSION);}catch{setStatus('无法移除登录状态，请检查浏览器存储。','warn');return;}
    session=null;needsLogin=false;clearTimeout(timer);
    loadScope(GUEST);window.vocab?.account(GUEST,false);setStatus('已退出 · 此账户的待同步记录仍保留在本机');
    el('syncEmail').textContent='';el('loginEmail').value='';el('loginPassword').value='';
    el('loginStatus').textContent='';el('syncDialog').close();
    try{await request('/auth/v1/logout?scope=local',{method:'POST',token:previous.access});}catch{}
  };
  el('exportHistory').onclick=()=>{
    const events=combined(history,pending(scope));
    if(!events.length){el('historyMessage').textContent='暂无可导出的历史记录。';return;}
    const blob=new Blob([JSON.stringify({format:'deutsch-lernen-attempts-v1',
      lesson:'Vorkurs–Lektion 10 + 历史题库',complete:historyComplete,exported_at:new Date().toISOString(),records:events},null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='Deutsch-Lernen-history-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    el('historyMessage').textContent='已导出当前加载的 '+events.length+' 条记录。';
  };
  window.addEventListener('online',schedule);
  window.addEventListener('offline',()=>{if(session)setStatus('离线 · 继续学习，联网后补传');});
  window.addEventListener('focus',()=>{
    reconcile(combined(history,pending(scope)));repaint();refreshUI();schedule();
  });
  window.addEventListener('storage',event=>{
    if(event.key!==SESSION){
      if(event.key?.startsWith(pendingPrefix(scope))||event.key===cacheKey(scope)){
        history=combined(history,read(cacheKey(scope),[]));reconcile(combined(history,pending(scope)));repaint();refreshUI();
      }
      return;
    }
    const next=read(SESSION,null);
    if((next?.uid||GUEST)!==scope){
      // A login/logout in another tab must never mix two accounts.
      location.reload();
    }else if(next){session=next;needsLogin=false;}
  });
  setInterval(()=>{if(!document.hidden)doSync();},45000);
  try{
    if(session){loadScope(scope);setStatus('已登录 · 等待同步');schedule();}
    else{
      history=read(cacheKey(GUEST),[]);
      seedLegacy(GUEST);reconcile(pending(GUEST));refreshUI();
      setStatus('本机练习 · 登录后自动同步');
    }
  }catch{setStatus('本机存储不可用，进度同步暂不可用。','warn');}
})();
