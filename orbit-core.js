'use strict';
const OrbitCore = (function createOrbitCore(){
  const id=()=>globalThis.crypto.randomUUID();
  const clean=(x,max=500)=>String(x??"").trim().slice(0,max);
  const validDay=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||"")&&!isNaN(Date.parse(x))&&new Date(x+"T00:00:00Z").toISOString().slice(0,10)===x;
  const plus=(day,n)=>{const d=new Date(day+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const integer=(x,min,max)=>Number.isInteger(Number(x))&&Number(x)>=min&&Number(x)<=max;
  function syllabus(text){
    let unit="Topics";
    const out=[],seen=new Set();
    for(const [i,raw] of String(text).split(/\r?\n/).entries()){
      const line=clean(raw,500);if(!line)continue;
      if(/^#{1,6}\s/.test(line)||/^(unit|chapter|module)\s+[\wIVX]+(?:[ .:\-–]|$)/i.test(line)){unit=line.replace(/^#+\s*/,"");continue}
      const title=line.replace(/^(?:[-*•]\s+|\d+[.)]\s+)/,"");
      const key=JSON.stringify([unit.toLowerCase(),title.toLowerCase()]);
      if(title&&!seen.has(key)){seen.add(key);out.push({unit,title,line:i+1})}
    }
    return out;
  }
  function roadmap(text){
    return String(text).split(/\r?\n/).flatMap((raw,i)=>{
      if(!raw.trim())return [];
      const [title,m,d,...extra]=raw.split("|").map(x=>x.trim());
      if(!title||extra.length||m&&!integer(m,1,10080)||d&&!validDay(d))throw Error("Invalid roadmap line "+(i+1)+". Use title | minutes | YYYY-MM-DD.");
      return [{title:clean(title),minutes:m?Number(m):null,deadline:d||null,line:i+1}];
    });
  }
  function plan(tasks,{start,days=7,daily=120,buffer=15}){
    if(!validDay(start)||!integer(days,1,90)||!integer(daily,0,1440)||!integer(buffer,0,1440)||buffer>daily)throw Error("Invalid planning capacity");
    const pending=tasks.filter(t=>!t.done);
    const byId=new Map(tasks.map(t=>[t.id,t]));
    const capacity=daily-buffer;
    const slots=Array.from({length:days},(_,i)=>({day:plus(start,i),remaining:capacity}));
    const blocks=[],unscheduled=[],finished=new Map(tasks.filter(t=>t.done).map(t=>[t.id,start]));
    const work=pending.slice().sort((a,b)=>(a.deadline||"9999").localeCompare(b.deadline||"9999")||Number(!!b.priority)-Number(!!a.priority)||String(a.id).localeCompare(String(b.id)));
    const demand=pending.reduce((s,t)=>s+(integer(t.minutes,1,10080)?Number(t.minutes):0),0);
    while(work.length){
      const i=work.findIndex(t=>(t.dependsOn||[]).every(k=>finished.has(k)||!byId.has(k)||unscheduled.some(u=>u.id===k)));
      if(i<0){unscheduled.push(...work.map(t=>({id:t.id,title:t.title,minutes:t.minutes??null,reason:"Dependency cycle or blocked prerequisite"})));break}
      const t=work.splice(i,1)[0],deps=t.dependsOn||[];
      if(deps.some(k=>!finished.has(k))){unscheduled.push({id:t.id,title:t.title,minutes:t.minutes??null,reason:"Unmet prerequisite"});continue}
      if(!integer(t.minutes,1,10080)){unscheduled.push({id:t.id,title:t.title,minutes:null,reason:"Estimate required"});continue}
      let left=Number(t.minutes);
      const earliest=deps.reduce((d,k)=>finished.get(k)>d?finished.get(k):d,start);
      let last=earliest;
      for(const slot of slots){
        if(!left)break;
        if(slot.day<earliest||t.deadline&&slot.day>t.deadline)continue;
        const m=Math.min(left,slot.remaining);
        if(m){blocks.push({id:t.id,title:t.title,day:slot.day,minutes:m});slot.remaining-=m;left-=m;last=slot.day}
      }
      if(left)unscheduled.push({id:t.id,title:t.title,minutes:left,reason:t.deadline?"Deadline or capacity conflict":"Insufficient capacity"});
      else finished.set(t.id,last);
    }
    return {capacity:capacity*days,demand,blocks,unscheduled,unknown:pending.filter(t=>!integer(t.minutes,1,10080)).length};
  }
  function focusElapsed(session,now){return Math.max(0,session.activeMs+(session.runningSince==null?0:Math.max(0,now-session.runningSince)))}
  function pause(session,now){return {...session,activeMs:focusElapsed(session,now),runningSince:null}}
  function resume(session,now){return session.runningSince==null?{...session,runningSince:now}:session}
  function complete(session,now){return {...pause(session,now),endedAt:now}}
  function mastery(evidence,today){
    const independent=evidence.filter(e=>e.independent&&integer(e.score,0,100)&&validDay(e.day)&&e.day<=today);
    const good=independent.filter(e=>e.score>=80);
    const days=[...new Set(good.map(e=>e.day))].sort();
    if(!independent.length)return "Insufficient evidence";
    if(independent.slice().sort((a,b)=>a.day.localeCompare(b.day)).at(-1).score<80)return "Practiced";
    if(days.length>=2&&days.at(-1)>=plus(days[0],7))return "Retained";
    return good.length?"Verified (self-recorded assessment)":"Practiced";
  }
  function reviewDate(score,day,level=0){const intervals=[1,3,7,14,30];const next=score>=80?Math.min(4,level+1):0;return {due:plus(day,score>=80?intervals[Math.min(4,level)]:1),level:next}}
  function recordSession(list,session){return list.some(s=>s.id===session.id)?list:[...list,session]}
  return {id,clean,validDay,plus,integer,syllabus,roadmap,plan,focusElapsed,pause,resume,complete,mastery,reviewDate,recordSession};
})();
if (typeof module !== 'undefined') module.exports = OrbitCore;
