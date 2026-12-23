// Local-first workspace; shares the existing Orbit state and timer.
function initWorkspace(){
  state.workspace ??= {version:1,classrooms:[],roadmaps:[],sessions:[],daily:120,buffer:15,habits:[],habitEvents:[],mode:"standard"};
  for(const t of state.tasks){t.id??=OrbitCore.id();if(!Object.hasOwn(t,"deadline"))t.deadline=null;}
}
let workspaceTab="Classrooms", selectedClass="", preview=null, proposal=null;
const ws=()=>state.workspace;
const selectOptions=(items,current)=>items.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===current?'selected':'')+'>'+esc(t.title)+'</option>').join("");
function workspace(){
  const tabs=["Classrooms","Roadmaps","Planner","Evidence","Habits","Settings"];
  return '<div class="workspace-tabs" role="group" aria-label="Workspace sections">'+tabs.map((t,i)=>btn(t,"openWorkspace("+i+")",t===workspaceTab?"on":"")).join("")+'</div>'+({Classrooms:classroomsUI,Roadmaps:roadmapsUI,Planner:plannerUI,Evidence:evidenceUI,Habits:habitsUI,Settings:settingsUI}[workspaceTab])();
}
function openWorkspace(i){workspaceTab=["Classrooms","Roadmaps","Planner","Evidence","Habits","Settings"][i];preview=null;proposal=null;render()}
function allTopics(){return ws().classrooms.flatMap(c=>c.topics.map(t=>({...t,title:c.title+" · "+t.title,classId:c.id})))}
function currentTopic(id){return allTopics().find(t=>t.id===id)}
function classroomsUI(){
  return '<section><h2>Personal classrooms '+btn("New classroom","importDialog(false)","primary")+'</h2><p>Import a text syllabus, review extracted topics, then confirm. Headings beginning with Unit, Chapter, Module or # become units.</p>'+ws().classrooms.map((c,i)=>'<article><h3>'+esc(c.title)+'</h3><p>'+c.topics.length+' topics · '+ws().sessions.filter(s=>s.classId===c.id).length+' recorded sessions</p>'+c.topics.map((t,j)=>'<div class="orbit-item"><b>'+esc(t.unit)+' · '+esc(t.title)+'</b><p>'+esc(OrbitCore.mastery(t.evidence||[],day))+' · '+Math.round(ws().sessions.filter(s=>s.topicId===t.id).reduce((n,s)=>n+s.activeMs,0)/60000)+' focus min'+(t.review?' · Review '+esc(t.review.due):'')+'</p><div class="workspace-tabs">'+btn("Focus","chooseTopic("+i+","+j+")")+btn("Add task","topicTask("+i+","+j+")")+btn("Record result","assessTopic("+i+","+j+")")+'</div></div>').join("")+'</article>').join("")+'</section>';
}
function importDialog(isRoadmap){
  modal(isRoadmap?"Import roadmap":"Import syllabus",field("Name","title")+'<label>Optional text or Markdown file<input type=file accept=".txt,.md,text/plain,text/markdown" id=orbitFile></label><label>'+ (isRoadmap?"One milestone per line: title | minutes | YYYY-MM-DD (estimate and deadline optional)":"Syllabus text (one topic per line)")+'<textarea required name=source maxlength=100000></textarea></label>',data=>{
    try{
      const items=isRoadmap?OrbitCore.roadmap(data.source):OrbitCore.syllabus(data.source);
      if(!items.length||items.length>500)throw Error("Import must contain 1–500 entries");
      preview={isRoadmap,title:OrbitCore.clean(data.title),source:data.source,items};
      setTimeout(reviewImport,0);
    }catch(e){alert(e.message)}
  });
  $("#orbitFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;if(file.size>200000){alert("Text file exceeds 200 KB");return}try{$("textarea[name=source]").value=(await file.text()).slice(0,100000)}catch{alert("Unable to read file")}};
}
function reviewImport(){
  if(!preview)return;
  const p=preview;
  modal("Review before import",'<p>Correct extracted entries below. The original text is retained. No missing estimate is inferred.</p><label>Editable entries<textarea name=items required maxlength=150000>'+esc(p.items.map(t=>p.isRoadmap?[t.title,t.minutes??"",t.deadline??""].join(" | "):t.unit+" | "+t.title).join("\n"))+'</textarea></label>',data=>{
    try{
      const items=p.isRoadmap?OrbitCore.roadmap(data.items):data.items.split(/\r?\n/).filter(x=>x.trim()).map(line=>{const i=line.indexOf("|");if(i<1||!line.slice(i+1).trim())throw Error("Use unit | topic");return {unit:OrbitCore.clean(line.slice(0,i)),title:OrbitCore.clean(line.slice(i+1))}});
      if(!items.length||items.length>500)throw Error("Confirm 1–500 entries");
      const entry={id:OrbitCore.id(),title:p.title,source:p.source,extracted:p.items,importedAt:new Date().toISOString()};
      if(p.isRoadmap){
        entry.milestones=items.map(t=>({...t,id:OrbitCore.id()}));
        ws().roadmaps.push(entry);
        for(const m of entry.milestones)state.tasks.push({id:OrbitCore.id(),title:m.title,type:"Study",day:m.deadline||day,deadline:m.deadline,minutes:m.minutes,roadmapId:entry.id,milestoneId:m.id});
      }else{
        entry.topics=items.map(t=>({...t,id:OrbitCore.id(),evidence:[]}));
        ws().classrooms.push(entry);
      }
      preview=null;
    }catch(e){alert(e.message);setTimeout(reviewImport,0)}
  });
}
function roadmapsUI(){
  return '<section><h2>Long-term roadmaps '+btn("Import roadmap","importDialog(true)","primary")+'</h2><p>Milestones generate linked tasks. Completion is counted once from the task record.</p>'+ws().roadmaps.map(r=>'<article><h3>'+esc(r.title)+'</h3><p>'+r.milestones.filter(m=>state.tasks.some(t=>t.milestoneId===m.id&&t.done)).length+' / '+r.milestones.length+' milestones completed</p>'+r.milestones.map(m=>'<div class="orbit-item">'+esc(m.title)+' · '+(m.minutes==null?"Estimate needed":m.minutes+" min")+' · '+esc(m.deadline||"Flexible")+'</div>').join("")+'</article>').join("")+'</section>';
}
function topicTask(i,j){
  const c=ws().classrooms[i],t=c.topics[j];
  modal("Topic-linked task",field("Task","title",t.title)+field("Estimate in minutes","minutes",30,"number")+'<label>Optional deadline<input name=deadline type=date></label><label>Link to roadmap<select name=roadmapId><option value="">None</option>'+selectOptions(ws().roadmaps,"")+'</select></label>',d=>state.tasks.push({id:OrbitCore.id(),title:OrbitCore.clean(d.title),minutes:Number(d.minutes),deadline:d.deadline||null,day:d.deadline||day,type:"Study",topicId:t.id,classId:c.id,roadmapId:d.roadmapId||null}));
}
function chooseTopic(i,j){
  if(state.end||state.left!==durations[state.mode]*60){alert("Finish or reset the active timer before switching context.");return}
  state.focusTopic=ws().classrooms[i].topics[j].id;go(2);
}
function focusContext(){
  const topics=allTopics();
  return '<section class="orbit-context"><label>Focus topic<select id=focusTopic '+(state.end||state.left!==durations[state.mode]*60?"disabled":"")+' onchange="state.focusTopic=this.value;save()"><option value="">Unlinked focus</option>'+selectOptions(topics,state.focusTopic)+'</select></label><p>Completed focus sessions are recorded against this topic, not treated as mastery.</p></section>';
}
function recordFocusCompletion(){
  const topic=currentTopic(state.focusTopic);
  const id=state.focusSessionId||OrbitCore.id();
  ws().sessions=OrbitCore.recordSession(ws().sessions,{id,topicId:topic?.id||null,classId:topic?.classId||null,activeMs:durations[0]*60000,endedAt:new Date(state.end||Date.now()).toISOString()});
  state.focusSessionId=null;
}
function assessTopic(i,j){
  const t=ws().classrooms[i].topics[j];
  modal("Record learning evidence",'<label>Assessment score (0–100)<input required type=number min=0 max=100 name=score></label>'+field("Evidence or question attempted","description")+'<label><input type=checkbox name=independent style="width:auto"> Independently attempted without notes</label>',d=>{
    const score=Number(d.score);if(!OrbitCore.integer(score,0,100))return;
    t.evidence.push({id:OrbitCore.id(),day,score,description:OrbitCore.clean(d.description),independent:!!d.independent});
    t.review=OrbitCore.reviewDate(score,day,t.review?.level||0);
  });
}
function plannerUI(){
  const p=proposal;
  return '<section><h2>Capacity-aware weekly plan</h2><p>All unfinished tasks compete for the same time. Missing estimates remain unscheduled. Existing dates are unchanged until you approve a proposal.</p><div class="workspace-tabs">'+btn("Set capacity","capacityDialog()","primary")+btn("Generate proposal","generateProposal()")+btn("Undo last plan","undoPlan()")+'</div><p>'+ws().daily+' minutes/day, '+ws().buffer+' minutes reserved.</p><h3>Task estimates</h3>'+state.tasks.filter(t=>!t.done).map(t=>'<div class="orbit-item">'+esc(t.title)+' · '+(t.minutes?esc(t.minutes)+" min":"Estimate needed")+' '+btn("Edit estimate","estimateTask("+state.tasks.indexOf(t)+")")+'</div>').join("")+(p?'<h3>Proposed schedule</h3><p>'+p.demand+' estimated minutes / '+p.capacity+' available · '+p.unknown+' missing estimates</p>'+p.blocks.map(b=>'<div class=orbit-item>'+esc(b.day)+' · '+esc(b.title)+' · '+b.minutes+' min</div>').join("")+p.unscheduled.map(b=>'<div class=orbit-item>'+esc(b.title)+' · '+esc(b.reason)+(b.minutes?' · '+b.minutes+' min remaining':'')+'</div>').join("")+btn("Apply proposal","applyPlan()","primary")+btn("Discard proposal","proposal=null;render()"):"")+'</section>';
}
function capacityDialog(){modal("Daily capacity",'<label>Available minutes<input required type=number min=0 max=1440 name=daily value="'+ws().daily+'"></label><label>Reserved buffer minutes<input required type=number min=0 max=1440 name=buffer value="'+ws().buffer+'"></label>',d=>{if(+d.buffer>+d.daily){alert("Buffer cannot exceed available time");return}ws().daily=+d.daily;ws().buffer=+d.buffer;proposal=null})}
function estimateTask(i){const t=state.tasks[i];modal("Task workload",field("Estimated minutes","minutes",t.minutes||30,"number")+'<label>Hard deadline (optional)<input type=date name=deadline value="'+esc(t.deadline||"")+'"></label>',d=>{t.minutes=+d.minutes;t.deadline=d.deadline||null;proposal=null})}
function generateProposal(){proposal=OrbitCore.plan(state.tasks,{start:day,daily:ws().daily,buffer:ws().buffer});render()}
function applyPlan(){
  if(!proposal)return;
  const current=OrbitCore.plan(state.tasks,{start:day,daily:ws().daily,buffer:ws().buffer});
  if(JSON.stringify(current)!==JSON.stringify(proposal)){proposal=current;render();alert("Tasks changed. Review the refreshed proposal.");return}
  ws().previousPlan={blocks:ws().plan||[],dates:state.tasks.map(t=>({id:t.id,day:t.day}))};
  ws().plan=proposal.blocks;
  for(const t of state.tasks){const b=proposal.blocks.find(b=>b.id===t.id);if(b&&!t.done)t.day=b.day}
  proposal=null;render();
}
function undoPlan(){const p=ws().previousPlan;if(!p)return;for(const t of state.tasks){const old=p.dates.find(d=>d.id===t.id);if(old&&!t.done)t.day=old.day}ws().plan=p.blocks;delete ws().previousPlan;render()}
function evidenceUI(){
  const topics=allTopics();
  return '<section><h2>Learning evidence and revision</h2><p>These scores are self-recorded, not externally verified. Time alone is not learning evidence.</p>'+topics.filter(t=>t.review&&t.review.due<=day).map(t=>'<div class=orbit-item>Due for revision: '+esc(t.title)+'</div>').join("")+topics.filter(t=>t.evidence?.length).map(t=>'<article><h3>'+esc(t.title)+'</h3>'+t.evidence.map(e=>'<p>'+esc(e.day)+' · '+e.score+'% · '+esc(e.description)+' · '+(e.independent?"Independent":"Assisted")+'</p>').join("")+'</article>').join("")+'<h3>Focus history</h3>'+ws().sessions.slice().reverse().slice(0,100).map(s=>'<p>'+esc(s.endedAt.slice(0,10))+' · '+esc(currentTopic(s.topicId)?.title||"Unlinked")+' · '+Math.round(s.activeMs/60000)+' min</p>').join("")+'</section>';
}
function habitsUI(){
  return '<section><h2>Daily habits '+btn("Add habit","addHabit()","primary")+'</h2><p>Rest and partial progress count as distinct records. No punitive streaks.</p>'+ws().habits.map((h,i)=>{const e=ws().habitEvents.find(e=>e.id===h.id&&e.day===day);return '<div class=orbit-item><b>'+esc(h.title)+'</b><p>'+esc(e?.status||"Not recorded")+'</p><div class=workspace-tabs>'+["Completed","Partial","Intentional rest","Missed"].map((s,j)=>btn(s,"habitLog("+i+","+j+")",e?.status===s?"on":"")).join("")+'</div></div>'}).join("")+'</section>';
}
function addHabit(){modal("Add daily habit",field("Habit","title"),d=>ws().habits.push({id:OrbitCore.id(),title:OrbitCore.clean(d.title)}))}
function habitLog(i,j){const id=ws().habits[i].id;const status=["Completed","Partial","Intentional rest","Missed"][j];const e=ws().habitEvents.find(e=>e.id===id&&e.day===day);if(e)e.status=status;else ws().habitEvents.push({id,day,status});render()}
function settingsUI(){return '<section><h2>Local data and preferences</h2><p>Data is stored in this browser only. It is not encrypted by Orbit. Avoid shared devices and export backups before clearing browser data.</p>'+btn("Export all data (JSON)","exportOrbit()","primary")+'<label>Interface density<select onchange="ws().mode=this.value;render()">'+["minimal","standard","advanced"].map(m=>'<option '+(ws().mode===m?"selected":"")+'>'+m+'</option>').join("")+'</select></label><p>Minimal mode hides supplementary Today widgets. Advanced mode shows the saved plan on Today.</p></section>'}
function exportOrbit(){const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="orbit-study-backup-"+day+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function dashboardWorkspace(){
  const t=state.tasks.filter(t=>!t.done&&t.day<=day).sort((a,b)=>Number(!!b.priority)-Number(!!a.priority)||a.day.localeCompare(b.day))[0];
  return '<section class=orbit-context><h2>Next action</h2><p>'+esc(t?.title||"No tasks scheduled for today.")+'</p>'+btn("Open workspace","go(6)","primary")+(ws().mode==="advanced"?(ws().plan||[]).filter(b=>b.day===day&&!state.tasks.find(t=>t.id===b.id)?.done).map(b=>'<p>'+esc(b.title)+' · '+b.minutes+' min</p>').join(""):"")+'</section>';
}
