(() => {
"use strict";
const $ = s=>document.querySelector(s);
const chapters=window.chapters, meta=window.courseMeta;
const byId=Object.fromEntries(chapters.map(c=>[c.id,c]));
const numericTasks={
 "ip-line":["Predicted volume at minute 5",16,0.00001],
 "ip-weights":["Interpolated value",3,0.00001],
 "quad-flow":["Simpson estimate (within 0.001)",34/3,0.001],
 "quad-uneven":["Total integral",6,0.00001],
 "roots-guarantee":["Minimum completed halvings",12,0],
 "roots-halve":["Midpoint of the final bracket",11/16,0.00001],
 "pre-taylor":["Taylor estimate at x = 1.2",0.18,0.00001]
};
const bank=chapters.flatMap(c=>c.exercises.map(e=>{
 const spec=numericTasks[e.id];
 return {...e,chapter:c.id,numeric:spec?{label:spec[0],value:spec[1],tolerance:spec[2]}:undefined};
}));
const levels=["","Foundation","Standard","Exam","Challenging"];
const states=["Not attempted","Attempted","Solved independently","Solved with hints","Could not solve","Needs revision"];
const key="tma4135-workbook-v1";
const defaults=()=>({version:1,ex:{},blocks:{},days:{},recall:{},flags:{},theme:"light",last:"",scroll:{},trainLast:"",collapsed:false});
const validState=obj=>{
 if(!obj || obj.version!==1 || !obj.ex || typeof obj.ex!=="object" || Array.isArray(obj.ex)) throw Error("Invalid workbook backup");
 const p=defaults();
 for(const id of Object.keys(obj.ex)) if(bank.some(e=>e.id===id)&&states.includes(obj.ex[id])) p.ex[id]=obj.ex[id];
 for(const field of ["blocks","days","recall","flags","scroll"]){
   for(const [id,v] of Object.entries(obj[field]||{})){
    if(!/^[\w/#.-]{1,160}$/.test(id)||["constructor","__proto__","prototype"].includes(id))continue;
    if(field==="scroll"){if(Number.isFinite(v)&&v>=0)p.scroll[id]=v;}
    else if(field==="blocks"){if(["done","skipped"].includes(v))p.blocks[id]=v;}
    else if(v===true)p[field][id]=true;
   }
 }
 for(const k of ["last","trainLast"])if(typeof obj[k]==="string"&&/^(chapter|exercise|practice|train|arrival|revision)(\/[a-z0-9-]+)*$/.test(obj[k]))p[k]=obj[k];
 p.theme=obj.theme==="dark"?"dark":"light";p.collapsed=obj.collapsed===true;return p;
};
let progress=defaults(), storage=true;
try{const raw=localStorage.getItem(key);if(raw)progress=validState(JSON.parse(raw));}catch{storage=false;}
let toastTimer;function notice(s){$("#status").textContent=s;$("#status").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#status").classList.remove("show"),3400);}
function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{storage=false;notice("Storage unavailable. Export your progress before closing.");}}
const paths={
 desk:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 train:'M6 14V6q0-3 6-3t6 3v8q0 3-3 3H9q-3 0-3-3z M6 10h12 M9 17l-3 4m9-4 3 4 M8 19h8 M10 13h.1m4 0h.1',
 book:'M3 5q4-2 9 1 5-3 9-1v15q-5-2-9 1-5-3-9-1z M12 6v15',
 pen:'m4 16 11-11 4 4L8 20l-5 1z M13 7l4 4',
 formula:'M5 4h14l-1 4 M15 4l-6 8 6 8 M5 20h14v-3',
 revise:'M4 10a8 8 0 1 1 1 7 M4 4v6h6',
 plan:'M4 6h16v15H4z M8 3v6m8-6v6 M4 11h16 M8 15h3',
 exam:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h7m-7 4h7',
 menu:'M3 5h18v14H3z M9 5v14',
 theme:'M20 15a8 8 0 0 1-11-11 9 9 0 1 0 11 11z',
 tick:'m4 12 5 5L20 6',clock:'M12 3a9 9 0 1 0 .1 0 M12 7v6l4 2',
 layers:'m3 9 9-5 9 5-9 5z M3 13l9 5 9-5 M3 17l9 5 9-5',chev:'m9 5 7 7-7 7',flag:'M5 21V4q4-3 8 0t7 0v10q-3 2-7 0t-8 0',
 file:'M5 3h10l4 4v14H5z M14 3v5h5',chart:'M3 3v18h18 M6 17l4-7 4 3 6-9'
};
const ico=(k,n=18)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const navGroups=[["Workspace",[["desk","Study desk","desk"],["train","Train mode","train"],["chapters","Course chapters","book"],["practice","Exercise bank","pen"]]],["Reference",[["formula","Formula companion","formula"],["exam","Exam analysis","exam"]]],["Study tools",[["revision","Revision","revise"],["plan","Study plan","plan"]]]];
const link=(r,t,cls="")=>'<a class="'+cls+'" href="#'+r+'">'+t+'</a>';
const tag=(s)=>'<span class="tag">'+s+'</span>';
const num=n=>String(n).padStart(2,"0");
const heading=(k,t,d="")=>'<div class="heading"><div class="eyebrow">'+k+'</div><h1>'+t+'</h1>'+(d?'<p>'+d+'</p>':'')+'</div>';
const section=(title,action="")=>'<div class="section-head"><h2>'+title+'</h2>'+action+'</div>';
const statusOf=e=>progress.ex[e.id]||states[0];
const weak=e=>[states[3],states[4],states[5]].includes(statusOf(e));
const chapterRef=c=>'<div class="source"><strong>Source notes</strong><ul>'+c.refs.map(r=>'<li>'+r+'</li>').join('')+'</ul></div>';
const ordered=items=>'<ol>'+items.map(s=>'<li>'+s+'</li>').join('')+'</ol>';
const detail=(title,inside)=>'<details><summary>'+title+'</summary><div class="inside">'+inside+'</div></details>';
const pageOf=(str,id)=>/\bp(?:age)?\.?\s*1\b/i.test(str||"")?1:/\bp(?:age)?\.?\s*2\b/i.test(str||"")?2:["laplace","transforms"].includes(id)?1:2;
const sheetButton=(id,ref)=>'<button class="quiet" data-sheet="'+pageOf(ref,id)+'">'+ico("file",15)+' View sheet</button>';
const compactEx=e=>link('exercise/'+e.id,'<span><strong>'+e.title+'</strong><small>'+meta[e.chapter][0]+' · '+levels[e.level]+' · '+e.min+' min</small></span>'+ico('chev',15),'exrow');
const chrows=(list)=>list.map(c=>{const [short,desc,sym,color]=meta[c.id];const solved=c.exercises.filter(e=>statusOf(e)===states[2]).length;
return link('chapter/'+c.id,'<span class="glyph '+color+'">'+sym+'</span><span class="row-title"><strong>'+short+'</strong><small>'+desc+'</small></span><span class="count">'+solved+'/'+c.exercises.length+' solved</span>'+ico('chev',16),'chapter-row');}).join('');
const firstOpen=()=>routeBlocks.findIndex((_,i)=>!progress.blocks[i]);
const remaining=()=>routeBlocks.reduce((sum,row,i)=>sum+(progress.blocks[i]?0:row[1]),0);
const duration=m=>m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+'m';
function coverArt(){
const p=x=>0.52+0.59*x-0.31*x*x, X=x=>45+62*(x+1.4),Y=y=>100-y*40;
const pts=Array.from({length:100},(_,i)=>{const x=-1.65+i*4.65/99;return X(x)+','+Y(p(x));});
return '<svg class="cover-art" role="img" aria-label="A quadratic interpolant passing through three nodes" viewBox="0 0 350 160"><defs><pattern id="papergrid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0v18" fill="none" stroke="#b9d2b7" stroke-width=".6" opacity=".26"/></pattern></defs><rect width="350" height="160" fill="url(#papergrid)"/><g stroke="#b6cbb5" opacity=".65"><path d="M18 100H333 M132 148V12" fill="none"/></g><g font-family="Georgia,serif" font-style="italic" fill="#d4e6cd" font-size="13"><text x="333" y="115">x</text><text x="118" y="18">y</text><text x="256" y="45">p(x)</text></g><polyline points="'+pts.join(' ')+'" fill="none" stroke="#d8e6b3" stroke-width="2.6"/>'+[-0.9,0.5,2.4].map(x=>'<path d="M'+X(x)+' 100V'+Y(p(x))+'" stroke="#d4dfc0" stroke-dasharray="3 4" opacity=".7"/><circle cx="'+X(x)+'" cy="'+Y(p(x))+'" r="4.3" fill="#f0d399" stroke="#234f42" stroke-width="2"/>').join('')+'</svg>';
}
function desk(){
 const solved=bank.filter(e=>statusOf(e)===states[2]).length, flagged=bank.filter(weak).length;
 const cur=firstOpen(); const resume=progress.last;
 return heading("Personal workbook","Study desk","Mathematics 4D · Autumn 2026")+
 '<section class="journey-cover"><div><div class="cover-meta">'+ico("train")+' TRAIN MODE <span>14 DEC</span></div><h2>The train session</h2><p>A ten-hour study route through the essentials, with worked examples, paper practice and room for breaks.</p>'+link("train",cur===0?"Open train mode":cur<0?"Review train route":"Continue train route","cover-button")+'</div>'+coverArt()+'</section>'+
 '<div class="metrics">'+[[ico("book"),chapters.length,"Study chapters"],[ico("pen"),bank.length,"Practice exercises"],[ico("tick"),solved,"Solved independently"],[ico("flag"),flagged,"To revisit"]].map(([i,n,s])=>'<div>'+i+'<strong>'+n+'</strong><small>'+s+'</small></div>').join('')+'</div>'+
 '<div class="desk-grid"><section>'+section("Course chapters",link("chapters","View all","text-link"))+'<div class="rows">'+chrows(chapters)+'</div></section><section>'+section("Study notebook")+'<div class="notebook">'+ico("plan",23)+'<h3>Exam preparation</h3><p class="date">4 January 2027</p><p>Six main problems · 60 points<br>Mathematics 4D · four hours</p>'+link("plan","Open study plan","text-link")+'<hr><h4>'+(resume?'Pick up where you left off':'Start with a quick check')+'</h4><p>'+(resume?'Your last study activity is saved on this device.':'Test the algebra and calculus you will use in the first chapters.')+'</p>'+link(resume||"chapter/foundations",resume?"Continue studying":"Open foundations","button")+'</div></section></div>';
}
function schedule(){
 let elapsed=0;const next=firstOpen();const done=routeBlocks.filter((b,i)=>progress.blocks[i]).length;
 return heading("14 December · self-paced route","Train mode","Use a notebook for the calculations. Each block stays open until you decide to move on.")+
 '<div class="strip"><div><strong>'+done+' / 10</strong><small>Blocks finished or skipped</small></div><div><strong>'+duration(remaining())+'</strong><small>Scheduled time remaining</small></div><div><strong>8h 45m</strong><small>Active study · 1h 15m breaks</small></div></div>'+
 (progress.trainLast?link(progress.trainLast,"Resume my last train activity","button"):"")+section("Journey schedule")+
 routeBlocks.map(([name,min,id,desc,sel],i)=>{const start=elapsed;elapsed+=min;const hh=m=>num(Math.floor(m/60))+':'+num(m%60);
 const c=byId[id], st=progress.blocks[i];const chosen=c?sel.map(key=>c.exercises.find(e=>e.id===key)):[]; 
 return '<section class="block '+(id==="break"?'break ':'')+(i===next?'current':'')+'"><div class="time">'+hh(start)+'<small>'+hh(elapsed)+'</small></div><div><div class="blocktitle"><h3>'+name+'</h3>'+tag(st||(i===next?"Up next":duration(min)))+'</div><p>'+desc+'</p>'+
 (c?'<div class="buttonline">'+link("chapter/"+id,"Open lesson","button")+' '+link("practice/"+id,"All practice","quiet")+'</div><div class="route-ex">'+chosen.map(e=>link("exercise/"+e.id,e.title)).join('')+'</div>':id==="mixed"?link("arrival","Start arrival assessment","button"):"")+
 '<div class="buttonline">'+(st?'<button data-block="'+i+'" data-st="">Reopen block</button>':'<button data-block="'+i+'" data-st="done">Mark complete</button><button class="quiet" data-block="'+i+'" data-st="skipped">Skip block</button>')+'</div></div></section>';}).join('');
}
function chapterView(id,part){
 const c=byId[id];if(!c)return missing();
 const tab=part||'0', idx=Number(tab),s=c.sections[idx];const tabs=c.sections.map((s,i)=>[String(i),s.title]).concat([["lab","Graph lab"],["review","Chapter review"]]);
 if(!tabs.some(t=>t[0]===tab))return missing();
 const i=tabs.findIndex(t=>t[0]===tab), prev=tabs[i-1],next=tabs[i+1], progressKey=id+'-'+tab;
 return heading("Course chapter · "+num(chapters.indexOf(c)+1),c.title,c.intro)+
 '<div class="lesson-layout"><nav class="contents" aria-label="Lesson sections"><h4>In this chapter</h4>'+tabs.map(([n,t])=>link("chapter/"+id+"/"+n,t,n===tab?"selected":"")).join('')+link("practice/"+id,"Practice exercises")+(["heat","wave"].includes(id)?link("chapter/fourier/4","Review half-range series")+link(id==="heat"?"chapter/transforms/4":"chapter/heat/2",id==="heat"?"Review convolution":"Review eigenvalues"):"")+'</nav><article class="lesson">'+
 (s?'<div class="eyebrow">Lesson '+num(idx+1)+'</div><h2>'+s.title+'</h2>'+detail("Prerequisite refresher",c.prereq)+s.body+(s.identity?'<figure class="identity">'+s.identity+'</figure>':methodIdentity(id,idx))+(s.examples||[]).map((ex,i)=>'<section class="example"><div class="eyebrow">Worked example '+num(i+1)+'</div><h3>'+ex.title+'</h3>'+ordered(ex.steps)+'<div class="answer"><strong>Result</strong> '+ex.answer+'</div></section>').join('')+
 (s.checks||[]).map(check=>'<section class="selfcheck"><div class="eyebrow">Pencil check</div><p>'+check.q+'</p>'+detail('Check your reasoning',check.a)+'</section>').join('')+
 (()=>{const related={ode:["ode-system","ode-euler","ode-heun","ode-tableau","ode-order","ode-global","ode-stiff","ode-adapt"],foundations:["pre-square","pre-partial","pre-parts","pre-taylor","pre-projection","pre-split"],interpolation:["ip-line","ip-cardinal","ip-newton","ip-remainder","ip-chebyshev","ip-trig"],integration:["quad-flow","quad-midgrid","quad-moment","quad-guarantee","quad-gauss-map","quad-gauss-three"],roots:["roots-halve","roots-fixed","roots-newton","roots-certificate"],laplace:["laplace-integral","laplace-recognise","laplace-repeat","laplace-ivp","laplace-delay","laplace-convolution","laplace-system"]};const e=bank.find(e=>e.id===(s.practice||related[id][idx]));return '<div class="next-practice"><strong>Independent practice</strong>'+compactEx(e)+'</div>';})():
 tab==="lab"?graph(id):'<h2>Chapter review</h2><ul>'+c.summary.map(s=>'<li>'+s+'</li>').join('')+'</ul>'+chapterRef(c)+link("practice/"+id,"Practise this chapter","button"))+
 '<div class="buttonline">'+sheetButton(id,s?.ref)+'<button class="quiet" data-flag="'+progressKey+'">'+ico('flag',15)+(progress.flags[progressKey]?'Flagged for revision':'Flag this lesson')+'</button></div><div class="pager">'+(prev?link("chapter/"+id+"/"+prev[0],"Previous","button"):"<span></span>")+(next?link("chapter/"+id+"/"+next[0],"Next · "+next[1],"primary"):link("practice/"+id,"Open chapter exercises","primary"))+'</div></article></div>';
}
function stiffResult(h){const a=1-50*h,b=1/(1+50*h);return "h = "+Number(h.toFixed(3))+" · forward factor "+Number(a.toFixed(3))+" ("+(Math.abs(a)>1?"growth":Math.abs(a)===1?"constant amplitude":"decay")+") · backward factor "+Number(b.toFixed(3))+" (decay).";}
function graph(id,v){
 if(id==="heat"||id==="wave")return window.pdeLab(id);
 const stability=id==="ode"?'<section class="example"><h3>Test a stiff mode</h3><p>For λ = −50, vary the step size. Find the forward Euler boundary where a mode alternates with constant amplitude. Compare the backward Euler factor at the same step.</p><label>Step size h <input type="range" id="stiffStep" min="0.005" max="0.1" step="0.005" value="0.04"></label><p id="stiffOutput">'+stiffResult(0.04)+'</p><button type="button" data-resetstiff>Reset comparison</button></section>':'';
 const p=workbookPlot(id,v);return '<section class="graph" data-graph="'+id+'"><div class="eyebrow">Graph lab</div><h2>'+p.name+'</h2><p>'+p.prompt+'</p>'+(id==="fourier"?'<label>Wave <select id="waveMode"><option value="square">Square</option><option value="triangle">Triangle</option><option value="saw">Sawtooth</option><option value="even">Even extension</option><option value="odd">Odd extension</option></select></label>':'')+(id==="transforms"?'<label>Centre d <input type="range" id="pulseShift" min="-3" max="3" step="0.25" value="0"></label>':'')+'<div id="plot">'+p.svg+'</div><label>'+p.label+' <output>'+p.v+'</output><input id="slider" type="range" min="'+p.min+'" max="'+p.max+'" step="'+p.step+'" value="'+p.v+'"></label><p id="plotCaption">'+p.caption+'</p><button data-resetgraph="'+id+'">Reset graph</button></section>'+stability;
}
let filterLevel="",filterState="",searchTerm="";
const options=(items,value)=>items.map(([v,t])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+t+'</option>').join('');
function practice(id){
 const c=byId[id];return heading("Paper practice","Exercise bank","Choose a problem, work it on paper and record how independently you solved it.")+
 '<div class="filters"><label>Chapter<select id="fTopic">'+options([["","All chapters"],...chapters.map(c=>[c.id,c.title])],c?.id||"")+'</select></label><label>Difficulty<select id="fLevel">'+options([["","All levels"],...levels.slice(1).map((v,i)=>[String(i+1),v]),["hard","Exam & challenging"]],filterLevel)+'</select></label><label>Progress<select id="fState">'+options([["","All progress"],["incomplete","Incomplete"],["weak","Revisit"],...states.map(s=>[s,s])],filterState)+'</select></label><label>Find exercise<input id="fSearch" type="search" placeholder="Search by title"></label></div><div id="results"></div>';
}
function fillResults(){
 const topic=$("#fTopic").value;const data=bank.filter(e=>(!topic||e.chapter===topic)&&(!filterLevel||(filterLevel==="hard"?e.level>=3:e.level===Number(filterLevel)))&&(!filterState||(filterState==="incomplete"?[states[0],states[1],states[4],states[5]].includes(statusOf(e)):filterState==="weak"?weak(e):statusOf(e)===filterState))&&e.title.toLowerCase().includes(searchTerm.toLowerCase()));
 $("#results").innerHTML=section(data.length+' exercises')+(data.map(compactEx).join('')||'<p>No exercises match these filters.</p>');
}
function exercise(id){
 const e=bank.find(e=>e.id===id);if(!e)return missing();const st=statusOf(e);
 return heading(meta[e.chapter][0]+" · "+levels[e.level],e.title)+
 '<article class="problem"><div class="problem-meta">'+tag(ico("clock",14)+' '+e.min+' min')+tag(e.source)+'</div><div class="question">'+e.q+'</div>'+
 (e.numeric?'<form id="numericForm"><label>'+e.numeric.label+' <input name="value" autocomplete="off" placeholder="Decimal or fraction"></label> <button>Check value</button><p id="numberResult" aria-live="polite"></p></form>':'')+
 '<div class="formula-note">'+ico("formula")+'<span>'+e.ref+'</span>'+sheetButton(e.chapter,e.ref)+'</div>'+
 '<h3>Hints & solution</h3>'+e.hints.map((h,i)=>detail('Hint '+(i+1)+' · '+['Choose a method','Set it up','Take the next step'][i],h)).join('')+detail("Show final answer only",e.answer)+detail("Show complete worked solution",ordered(e.steps)+'<div class="answer">'+e.answer+'</div>'+(e.mistake?'<p><strong>Common mistake.</strong> '+e.mistake+'</p>':"")+'<p>'+e.ref+'</p>')+
 '<div class="record"><label>Record your attempt<select id="exerciseStatus">'+options(states.map(s=>[s,s]),st)+'</select></label><small>Saved on this device when browser storage is available.</small></div><div class="pager">'+link("chapter/"+e.chapter,"Related lesson","button")+link("practice/"+e.chapter,"Chapter exercises","button")+'</div></article>';
}
function formulas(){
 return heading("Reference · two-page original","Formula companion","The revision lecture identifies the exam sheet. The supplied PDF matches the file linked on slide 2 of Lecture 28.")+
 '<div class="buttonline">'+sheetButton("laplace","p. 1")+link("practice/laplace","Practise table matching","button")+'</div><div class="legend"><span class="green">✓ Provided on sheet</span><span class="ochre">◇ Recognition or manipulation</span><span class="rust">✎ Independent knowledge</span><span>◌ Unverified</span></div>'+
 window.reference.formulas.map(f=>'<section class="refcard"><div class="eyebrow">'+f.topic+' · page '+f.page+'</div><h3>'+f.title+'</h3><span class="sheet-label '+(f.status.startsWith("Provided")?'green':'rust')+'">'+(f.status.startsWith("Provided")?'✓ ':'✎ ')+f.status+'</span><p>'+f.body+'</p><button class="quiet" data-sheet="'+f.page+'">View original page '+f.page+'</button></section>').join('');
}
function exams(){
 const paths=window.coverage;
 const study=route=>route.lessons.map(([number,url])=>link(url,'Lesson '+number)).join(' + ')+' · '+link('exercise/'+route.id,'Practice');
 const sets=detail("Find a lesson by exercise set",'<p>Choose a part for its method and a related drill. Mixed programming questions include only the hand mathematics.</p>'+Object.entries(paths.sets).map(([n,rows])=>detail('Exercise '+n,rows.map(item=>'<p><strong>'+item.part+'</strong> '+item.task+item.scope+'<br>'+study(item)+'</p>').join(''))).join(''));
 const r=window.reference;return heading("Source analysis","Historical exams",r.examIntro)+sets+'<div class="tablebox"><table><thead><tr><th>Paper / part</th><th>Topic & method</th><th>Use for 4D</th><th>Points</th></tr></thead><tbody>'+r.exams.map((e,i)=>'<tr><td>'+e.term+'<br><strong>'+e.part+'</strong></td><td><strong>'+e.topic+'</strong><br>'+e.method+'<br>'+study(paths.papers[i])+'</td><td>'+e.applicability+'</td><td>'+e.points+'</td></tr>').join('')+'</tbody></table></div>';
}
function revision(){
 const flagged=bank.filter(weak),lessons=chapters.flatMap(c=>[...c.sections.map((s,i)=>[String(i),s.title]),["lab","Graph lab"],["review","Chapter review"]].filter(([n])=>progress.flags[c.id+'-'+n]).map(([n,t])=>link('chapter/'+c.id+'/'+n,c.title+' · '+t,'exrow')));
 return heading("Study tools","Revision","Reattempt a flagged problem on blank paper. Compare the first line you wrote with the worked solution.")+section("Exercises to revisit")+ (flagged.map(compactEx).join('')||'<p class="empty">Exercises you solve with hints, cannot solve or mark for revision will appear here.</p>')+section("Flagged lessons")+(lessons.join('')||'<p class="empty">Use “Flag this lesson” to save a place in a chapter.</p>')+section("Progress backup")+'<p>Export a JSON copy before moving the workbook to another folder or browser. Import restores a saved copy on this device.</p><div class="buttonline"><button id="export">Export progress</button><button id="import">Import progress</button></div>';
}
function plan(){
 return heading("14 December – 3 January","Study plan","Twenty study days with a final buffer on 3 January. Move a session to a buffer day if you need more practice.")+link("revision","Open my revision queue","button")+section("Daily sessions")+studyDays.map(([date,title,desc,r],i)=>'<div class="day"><label><input type="checkbox" data-day="'+i+'" '+(progress.days[i]?'checked':'')+' aria-label="Complete '+date+'"></label><span class="time">'+date+'</span><div><h3>'+title+'</h3><p>'+desc+'</p>'+link(r,"Open activity","text-link")+'</div></div>').join('')+'<div class="note"><strong>3 January · Final buffer</strong><p>30–45 min. Review recurring errors, prepare the allowed sheets and calculator, then finish early. Exam on 4 January.</p></div>';
}
function arrival(){return heading("Train mode · end-of-journey assessment","Arrival assessment","Allow 35 minutes without hints, then use the remaining block to correct your weakest answer. Mark each item when you can reproduce it unaided.")+arrivalItems()+link("train","Return to train route","button");}
function arrivalItems(){return window.arrival.map(([q,a],i)=>'<section class="selfcheck"><div class="eyebrow">Recall '+num(i+1)+'</div><p>'+q+'</p>'+detail("Check the solution",a)+'<label class="check"><input data-recall="'+i+'" type="checkbox" '+(progress.recall[i]?'checked':'')+'> Reproduced independently</label></section>').join('');}
function missing(){return heading("Navigation","Page unavailable")+link("desk","Return to study desk","button");}
function reading(id){
 const guide=window.readingGuides[id];if(!guide)return missing();
 return heading("Study plan · follow-on reading",guide.title,guide.lead)+
 section("Where to study")+ordered(guide.refs)+'<section class="selfcheck"><div class="eyebrow">Bridge exercise</div><p>'+guide.task+'</p>'+detail("Show worked solution",guide.solution)+'</section>'+graph(id)+link("plan","Return to study plan","button");
}
let route="",fromTrain=false;const here=()=>location.hash.slice(1)||"desk";
function render(reset=false){
 const before=route;if(before&&before!==here())progress.scroll[before]=window.scrollY;
 route=here();const [area,id,part]=route.split("/");
 if(area==="train")fromTrain=true;
 if(["desk","chapters","plan","exam","revision"].includes(area))fromTrain=false;
 if(["chapter","exercise","arrival"].includes(area)){progress.last=route;if(fromTrain)progress.trainLast=route;}
 if(area==="train"&&!progress.last)progress.last="train";
 const selected=area==="guide"?"plan":area==="chapter"?"chapters":area==="exercise"?"practice":area==="arrival"?"train":area;
 const label=navGroups.flatMap(g=>g[1]).find(n=>n[0]===selected)?.[1]||"Study desk";
 $("#links").innerHTML=navGroups.map(([g,rows])=>'<div class="navgroup"><small>'+g+'</small>'+rows.map(([r,t,k])=>link(r,ico(k)+'<span>'+t+'</span>',r===selected?'active':'')).join('')+'</div>').join('');
 $("#crumb").innerHTML='<span>Workbook</span> / <strong>'+label+'</strong>';document.title=label+' · Mathematics 4D';
 const views={desk,train:schedule,chapters:()=>heading("Course library","Course chapters","Open a lesson, test yourself on paper and use the graph lab to explore the method.")+'<div class="rows">'+chrows(chapters)+'</div>',chapter:()=>chapterView(id,part),practice:()=>practice(id),exercise:()=>exercise(id),formula:formulas,exam:exams,revision,plan,arrival};
 views.guide=()=>reading(id);
 $("#main").innerHTML=(views[area]||missing)()+(storage?'':'<p class="note">Browser storage is unavailable. Export progress from Revision before closing.</p>');
 window.paintPde();
 if(area==="practice"){$("#fSearch").value=searchTerm;fillResults();}
 if(innerWidth<920)document.body.classList.remove('mobile-nav');
 document.documentElement.dataset.theme=progress.theme;document.body.classList.toggle('collapsed',progress.collapsed);save();
 if(before!==route||reset){window.scrollTo(0,progress.scroll[route]||0);$("#main").focus({preventScroll:true});}
}
function openSheet(p){
 p=Number(p)===2?2:1;const source="formula-sheet/page-"+p+".png";$("#sheetImage").src=source;$("#sheetImage").alt="Original formula sheet page "+p;$("#fullSheet").href=source;$("#pdfLink").href="formula-sheet/formulas.pdf#page="+p;$("#pageDesc").textContent=p===1?"Page 1 · Fourier and Laplace transforms, trigonometry":"Page 2 · Fourier series, interpolation and numerical methods";$("#drawer").hidden=false;document.body.classList.add("sheet-open");$("#drawer").querySelectorAll('[data-page]').forEach(b=>b.classList.toggle("selected",Number(b.dataset.page)===p));$("#closeSheet").focus();
}
function closeSheet(){if($("#drawer").hidden)return;$("#drawer").hidden=true;document.body.classList.remove("sheet-open");$("#sheet").focus();}
$("#menu").innerHTML=ico('menu');$("#theme").innerHTML=ico('theme');$("#sheet").innerHTML=ico('file',16)+'<span>Formula sheet</span>';
document.addEventListener('click',ev=>{
 const b=ev.target.closest("button");if(!b)return;
 if(b.id==="menu"){if(innerWidth<920)document.body.classList.toggle("mobile-nav");else{progress.collapsed=!progress.collapsed;document.body.classList.toggle("collapsed",progress.collapsed);save();}}
 if(b.id==="theme"){progress.theme=progress.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=progress.theme;save();}
 if(b.id==="sheet"||b.dataset.sheet||b.dataset.page)openSheet(b.dataset.sheet||b.dataset.page||1);
 if(b.id==="closeSheet")closeSheet();
 if(b.dataset.block!==undefined){if(b.dataset.st)progress.blocks[b.dataset.block]=b.dataset.st;else delete progress.blocks[b.dataset.block];save();render();notice("Journey schedule updated");}
 if(b.dataset.flag){if(progress.flags[b.dataset.flag])delete progress.flags[b.dataset.flag];else progress.flags[b.dataset.flag]=true;save();b.innerHTML=ico("flag",15)+(progress.flags[b.dataset.flag]?'Flagged for revision':'Flag this lesson');}
 if(b.hasAttribute("data-resetstiff")){$("#stiffStep").value=0.04;$("#stiffOutput").textContent=stiffResult(0.04);} if(b.dataset.resetgraph){const g=b.closest(".graph");const box=document.createElement("div");box.innerHTML=graph(b.dataset.resetgraph);g.replaceWith(box.firstElementChild);}
 if(b.id==="export"){const url=URL.createObjectURL(new Blob([JSON.stringify(progress,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="mathematics-4d-progress.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
 if(b.id==="import")$("#importFile").click();
});
document.addEventListener('input',ev=>{const b=ev.target;if(b.closest("[data-pdelab]"))return;if(b.id==="stiffStep")$("#stiffOutput").textContent=stiffResult(Number(b.value));if(b.id==="slider"||b.id==="waveMode"||b.id==="pulseShift"){const g=b.closest(".graph"),p=workbookPlot(g.dataset.graph,$("#slider").value,$("#waveMode")?.value,$("#pulseShift")?.value);$("#plot").innerHTML=p.svg;$("#plotCaption").textContent=p.caption;g.querySelector("output").textContent=p.v;}if(b.id==="fSearch"){searchTerm=b.value;fillResults();}});
document.addEventListener('change',async ev=>{const b=ev.target;
 if(b.id==="exerciseStatus"){progress.ex[route.split('/')[1]]=b.value;save();notice("Attempt recorded");}
 if(b.id==="fTopic"){location.hash="practice"+(b.value?"/"+b.value:"");}
 if(b.id==="fState"||b.id==="fLevel"){filterLevel=$("#fLevel").value;filterState=$("#fState").value;fillResults();}
 if(b.dataset.day!==undefined||b.dataset.recall!==undefined){const o=b.dataset.day!==undefined?progress.days:progress.recall;const id=b.dataset.day??b.dataset.recall;if(b.checked)o[id]=true;else delete o[id];save();}
 if(b.id==="importFile"&&b.files[0]){try{const loaded=validState(JSON.parse(await b.files[0].text()));progress=loaded;save();render();notice("Progress restored");}catch{notice("This file is not a valid Mathematics 4D progress backup.");}b.value="";}
});
document.addEventListener('submit',ev=>{if(ev.target.id!=="numericForm")return;ev.preventDefault();const e=bank.find(x=>x.id===route.split("/")[1]),raw=ev.target.elements.value.value.trim().replace(",",".");const parts=raw.split("/");const valid=parts.length<=2&&parts.every(x=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim()));const n=valid?Number(parts[0])/(parts.length===2?Number(parts[1]):1):NaN;$("#numberResult").textContent=!Number.isFinite(n)?"Enter a finite number or a fraction such as 3/4.":Math.abs(n-e.numeric.value)<=e.numeric.tolerance?"Correct within the stated precision.":"Check the set-up and try again.";});
document.addEventListener('keydown',e=>{if(e.key==="Escape"){closeSheet();document.body.classList.remove('mobile-nav');}});
window.addEventListener('pagehide',()=>{progress.scroll[route]=window.scrollY;save();});
window.addEventListener('hashchange',()=>render());
render(true);
})();
