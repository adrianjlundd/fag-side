/* Closed-form modal sums on a unit interval. */
(() => {
 const pi=Math.PI;
 function profile(mode,x,t,k,c,N,harmonic,displacement,velocity){
   if(mode==="travel")return Math.exp(-90*(x-0.2-c*t)**2);
   const heat=["fixed","insulated","mixed","decay"].includes(mode);
   const single=["decay","standing"].includes(mode);
   let value=mode==="insulated"?0.5:0;
   for(let j=1;j<=(single?1:N);j++){
     const n=single?harmonic:j;
     const w=(mode==="mixed"?n-0.5:n)*pi;
     const shape=mode==="insulated"?Math.cos(w*x):Math.sin(w*x);
     let amplitude=single?1:4*Math.sin(w/2)/(w*w);
     if(mode==="insulated")amplitude=2*(1-(-1)**n)/(w*w);
     if(mode==="mixed")amplitude=2*Math.sin(w)/(w*w);
     const factor=heat?Math.exp(-k*w*w*t):displacement*Math.cos(c*w*t)+velocity*Math.sin(c*w*t)/(c*w);
     value+=shape*amplitude*factor;
   }
   return value;
 }
 const controls={
   time:["Time t",0,2,.005,.1],diff:["Diffusivity κ",.01,1,.01,.1],speed:["Speed c",.25,2,.05,1],
   terms:["Terms N",1,40,1,11],harmonic:["Mode n",1,6,1,1],height:["Displacement scale A",-1,1,.1,1],velocity:["Velocity scale B",-2,2,.1,0]
 };
 const modes={
  standing:["Standing harmonic","sin(nπx)[A cos(cnπt) + B sin(cnπt)/(cnπ)]. Set A=0 for a pure velocity launch."],
  pluck:["Superposed harmonics","For each n multiply the standing mode by 4 sin(nπ/2)/(nπ)². A and B scale the initial triangle and its velocity."],
  travel:["Right-moving pulse","exp(−90(x−0.2−ct)²). This is a window on the infinite line. The pulse leaves the window without reflecting."],
  compare:["Heat and wave together","Same triangular profile and fixed ends. Each initial mode is multiplied by exp(−κn²π²t) for heat and cos(cnπt) for a string at rest."],
  fixed:["Fixed ends","Triangular profile min(x,1−x). Each sine is weighted by 4 sin(nπ/2)/(nπ)² and decays as exp(−κn²π²t)."],
  insulated:["Insulated ends","Initial profile 1−x. Each cosine has coefficient 2[1−(−1)ⁿ]/(nπ)². The mean 1/2 persists."],
  mixed:["Fixed left, insulated right","Initial profile x. For w=(n−1/2)π the sine coefficient is 2 sin(w)/w². The slope at the right stays zero."],
  decay:["One heat mode","sin(nπx) exp(−κn²π²t). Double n and compare the time needed to reach half height."]
 };
 window.pdeLab=(id)=>{
   const available=id==="heat"?["fixed","insulated","mixed","decay"]:["standing","pluck","travel","compare"];
   return '<section class="graph" data-pdelab="'+id+'"><h2>'+ (id==="heat"?"Heat along a rod":"Motion of a string")+'</h2><label>Profile <select id="pdeMode">'+available.map(m=>'<option value="'+m+'">'+modes[m][0]+'</option>').join("")+'</select></label><div id="pdeChart"></div><p id="plotCaption"></p>'+Object.entries(controls).map(([key,[label,min,max,step,value]])=>'<label style="display:block">'+label+' <output>'+value+'</output><input type="range" id="'+(key==="time"?"slider":"pde-"+key)+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join("")+'<p id="investigate"></p><button data-pdereset>Reset graph</button></section>';
 };
 window.paintPde=()=>{
  const root=document.querySelector("[data-pdelab]");if(!root)return;
  const mode=root.querySelector("select").value;
  const wave=root.dataset.pdelab==="wave",single=["standing","decay"].includes(mode);
  const visible=["time",wave?"speed":"diff"];
  if(mode!=="travel")visible.push(single?"harmonic":"terms");
  if(["standing","pluck"].includes(mode))visible.push("height","velocity");
  if(mode==="compare")visible.push("diff");
  const args=Object.keys(controls).map(key=>{
    const el=root.querySelector(key==="time"?"#slider":"#pde-"+key);
    el.parentElement.style.display=visible.includes(key)?"block":"none";
    el.previousElementSibling.value=el.value;
    return Number(el.value);
  });
  const [t,k,c,N,n,A,B]=args;
  const scale=wave&&mode!=="travel"?Math.max(1,Math.abs(A)+Math.abs(B)/(pi*c)):1;
  const y=v=>125-88*v/scale;
  const curve=(kind,cls,time)=>'<polyline class="'+cls+'" points="'+Array.from({length:401},(_,j)=>{const x=j/400;return (44+520*x)+','+y(profile(kind,x,time,k,c,N,n,A,B));}).join(" ")+'"/>';
  const compare=mode==="compare";
  root.querySelector("#pdeChart").innerHTML='<svg class="mathplot" viewBox="0 0 600 245" role="img" aria-label="Profile against position"><path d="M44 22V222M44 125H566" stroke="currentColor" fill="none"/><text x="8" y="16">u(x,t)</text><text x="6" y="41">'+scale.toFixed(1)+'</text><text x="19" y="129">0</text><text x="5" y="215">−'+scale.toFixed(1)+'</text><text x="44" y="238">0</text><text x="300" y="238">0.5</text><text x="555" y="238">1  x</text>'+curve(compare?"fixed":mode,compare?"approx":"guide",compare?t:0)+curve(mode,"curve",t)+'</svg>';
  root.querySelector("#plotCaption").textContent="t = "+t+" · u(0.5,t) = "+profile(mode,.5,...args).toFixed(4)+". "+modes[mode][1];
  root.querySelector("#investigate").textContent=compare?"Green shows the wave and ochre shows heat. Try t=1 with c=1.":"The dashed curve shows the initial profile. "+(wave?"Vary time and follow a crest or a node.":"Compare the late profile with the initial mean. Switch the end conditions to see which modes survive.");
 };
 document.addEventListener("input",e=>{if(e.target.closest("[data-pdelab]"))window.paintPde();});
 document.addEventListener("click",e=>{if(e.target.hasAttribute("data-pdereset")){const root=e.target.closest("[data-pdelab]");root.outerHTML=window.pdeLab(root.dataset.pdelab);window.paintPde();}});
})();
