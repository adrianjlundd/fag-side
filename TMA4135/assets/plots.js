/* Each plot is drawn from the same numerical model used in its caption. */
window.workbookPlot = function (topic, value, mode="square",shift=0) {
 const conf = {
   interpolation:[-1.4,1.4,-0.5,3,"Middle height",0,2.5,0.25,1,"x","p(x)"],
   integration:[0,2,0,4.5,"Subintervals",1,12,1,3,"x","f(x)"],
   roots:[0.5,2.1,-2,2.5,"Bisections",0,7,1,1,"x","f(x)"],
   laplace:[0,6,-0.1,1.2,"Delay a",0,4,0.25,2,"t","g(t)"],
   ode:[0,2,0,1.1,"Euler steps",2,16,1,4,"t","y(t)"],
   transforms:[-6,6,-1.6,1.8,"Pulse half-width a",0.25,2,0.25,1,"x","f(x)"],
   fourier:[-3.15,3.15,-1.5,1.5,"Terms",1,40,1,3,"x","S(x)"],
   pde:[0,1,-0.2,1.2,"Time t",0,0.4,0.01,0.05,"x","u(x,t)"],
   foundations:[-1.3,1.3,0,3.9,"Taylor centre",-0.8,0.8,0.1,0,"x","f(x)"]
 }[topic];
 const [xmin,xmax,ymin,ymax,label,min,max,step,initial,xlab,ylab] = conf;
 const v = value === undefined ? initial : Number(value);
 let spectrum="";
 const W=600,H=216,L=38,R=16,T=22,B=29;
 const X=x=> L+(x-xmin)*(W-L-R)/(xmax-xmin),Y=y=>T+(ymax-y)*(H-T-B)/(ymax-ymin);
 const path=(points,cls="curve")=>'<polyline class="'+cls+'" points="'+points.map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ')+'"/>';
 const line=(x1,y1,x2,y2,c)=>path([[x1,y1],[x2,y2]],c);
 const dot=(x,y)=>'<circle class="plotdot" cx="'+X(x)+'" cy="'+Y(y)+'" r="4"/>';
 const fun=(f,cls,a=xmin,b=xmax)=>path(Array.from({length:301},(_,i)=>{const x=a+(b-a)*i/300;return [x,f(x)]}),cls);
 const fmt=n=>Number(n.toFixed(5)).toString();
 let layers="",caption="",prompt="",name="";
 if(topic==="interpolation"){
   const p=x=>v+(1.5-v)*x*x+0.5*x;
   layers=fun(p)+[-1,0,1].map(x=>dot(x,p(x))).join('');
   name="Change the middle reading";caption="p(x) = "+fmt(v)+" + 0.5x + ("+fmt(1.5-v)+")x². The outer values stay at p(−1)=1 and p(1)=2.";prompt="Find the middle height that makes the quadratic term vanish.";
 } else if(topic==="integration"){
   const h=2/v;let sum=0;
   for(let i=0;i<v;i++){const a=i*h,b=(i+1)*h;sum+=h*(a*a+b*b)/2;layers+=path([[a,0],[a,a*a],[b,b*b],[b,0],[a,0]],"shade");}
   layers+=fun(x=>x*x);name="Refine a trapezoidal grid";caption="For f(x)=x² on [0,2], the trapezoidal sum is "+fmt(sum)+". The exact area is 8/3 and the overestimate is "+fmt(sum-8/3)+".";prompt="Double the number of subintervals. Compare the two errors.";
 } else if(topic==="roots"){
   let a=1,b=2;for(let i=0;i<v;i++){const m=(a+b)/2;if(m*m<2)a=m;else b=m;}
   layers=path([[a,ymin],[a,ymax],[b,ymax],[b,ymin],[a,ymin]],"shade")+fun(x=>x*x-2)+dot(a,a*a-2)+dot(b,b*b-2);
   name="Shrink a root bracket";caption="For x² − 2, the retained bracket is ["+String(a)+", "+String(b)+"]. Its midpoint has error at most "+String((b-a)/2)+".";prompt="Predict the next bracket from the sign at its midpoint.";
 } else if(topic==="laplace"){
   layers=line(0,0,v,0,"curve")+line(v,0,v,1,"guide")+fun(x=>Math.exp(-(x-v)),"curve",v,6)+dot(v,1);
   name="Delay a causal signal";caption="At t = "+fmt(v)+" the exponential switches on at height 1. The transform is exp(−"+fmt(v)+"s)/(s + 1).";prompt="Change the delay and compare the height one time unit after each switch.";
 } else if(topic==="ode"){
   const h=2/v,pts=[[0,1]];for(let i=1;i<=v;i++)pts.push([i*h,pts[i-1][1]*(1-h)]);
   layers=fun(x=>Math.exp(-x))+path(pts,"approx")+pts.map(p=>dot(...p)).join('');name="Step along a decaying solution";caption="For y′ = −y, Euler multiplies by 1 − h at every step. At t=2 it gives "+fmt(pts[v][1])+" versus exact "+fmt(Math.exp(-2))+".";prompt="Halve the step and compare the final errors.";
 } else if(topic==="transforms"){
   const d=Number(shift),amp=Math.sqrt(2/Math.PI);
   const base=w=>amp*(w===0?v:Math.sin(v*w)/w);
   layers=path([[-6,0],[d-v,0],[d-v,1],[d+v,1],[d+v,0],[6,0]],"curve");
   name="Link a pulse to its spectrum";
   caption="Half-width "+v+", centre "+d+". At zero frequency the height is "+fmt(amp*v)+". First positive zero: π/a ≈ "+fmt(Math.PI/v)+". The phase factor is exp(−iωd).";
   prompt="Widen the pulse to pull the zeros closer. Move its centre and watch the real part change while the magnitude stays fixed.";
   spectrum=fun(w=>Math.abs(base(w)),"guide")+fun(w=>base(w)*Math.cos(w*d),"approx");
 } else if(topic==="fourier"){
   const pi=Math.PI;
   const series=x=>{
     let sum=mode==="triangle"||mode==="even"?0.5:0;
     for(let j=1;j<=v;j++){
       const odd=2*j-1;
       if(mode==="square")sum+=4*Math.sin(odd*x)/(pi*odd);
       if(mode==="saw")sum+=2*(-1)**(j+1)*Math.sin(j*x)/(pi*j);
       if(mode==="triangle"||mode==="even")sum+=(mode==="even"?1:-1)*4*Math.cos(odd*x)/(pi*odd)**2;
       if(mode==="odd")sum+=2*Math.sin(j*x)/(pi*j);
     }
     return sum;
   };
   const exact=x=>({square:Math.sign(x),saw:x/pi,triangle:Math.abs(x)/pi,even:1-Math.abs(x)/pi,odd:Math.sign(x)*(1-Math.abs(x)/pi)})[mode];
   layers=fun(exact,"guide",-pi,-0.00001)+fun(exact,"guide",0.00001,pi)+fun(series);
   name="Build a periodic wave";
   caption=v+" terms · S(0) = "+fmt(series(0))+". The dashed curve is the target. "+({square:"Use odd sine terms. Look for the Gibbs peak near zero.",triangle:"The triangle |x|/π has odd cosine harmonics and mean 1/2.",saw:"For x/π the jump occurs where the right end joins the left.",even:"Reflect 1 − x/π evenly. The cosine series approaches 1 at zero.",odd:"Reflect 1 − x/π oddly. Every sine vanishes at the jump."})[mode];
   prompt="Add one harmonic at a time. Compare the two extensions near zero and watch how far the square wave overshoots.";
 } else if(topic==="pde"){
   layers=fun(x=>Math.sin(Math.PI*x),"guide")+fun(x=>Math.exp(-Math.PI*Math.PI*v)*Math.sin(Math.PI*x));name="Watch one heat mode decay";caption="With diffusivity 1 and fixed zero ends, u(x,t)=sin(πx) exp(−π²t). Peak temperature is "+fmt(Math.exp(-Math.PI*Math.PI*v))+".";prompt="Compare the shape and the height as time increases.";
 } else {
   layers=fun(Math.exp)+fun(x=>Math.exp(v)*(1+x-v),"approx")+dot(v,Math.exp(v));name="Move a Taylor expansion centre";caption="At x = "+fmt(v)+", the tangent has slope eˣ = "+fmt(Math.exp(v))+". Its height and slope match the exponential there.";prompt="Compare the gap close to the centre with the gap one unit away.";
 }
 const ay=Math.min(ymax,Math.max(ymin,0)),ax=Math.min(xmax,Math.max(xmin,0));
 let grid="";for(let j=0;j<=6;j++){let x=xmin+j*(xmax-xmin)/6;grid+=line(x,ymin,x,ymax,"grid");}for(let j=0;j<=4;j++){let y=ymin+j*(ymax-ymin)/4;grid+=line(xmin,y,xmax,y,"grid");}
 const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
 const svg='<svg class="mathplot" viewBox="0 0 600 216" role="img" aria-label="'+name+'"><defs><clipPath id="plotcut"><rect x="38" y="22" width="546" height="165"/></clipPath></defs>'+grid+line(xmin,ay,xmax,ay,"axis")+line(ax,ymin,ax,ymax,"axis")+'<g clip-path="url(#plotcut)">'+layers+'</g>'+txt(L,207,fmt(xmin))+txt(544,207,fmt(xmax))+txt(580,207,xlab)+txt(L,15,ylab)+txt(3,32,fmt(ymax))+'</svg>';
 let charts=svg;
 if(topic==="transforms"){
   charts=svg+'<p>Frequency domain · solid real part, dashed magnitude</p>'+svg.replace(layers,spectrum).replaceAll('plotcut','freqcut').replace('>x</text>','>ω</text>').replace('>f(x)</text>','>F(ω)</text>');
 }
 return {name,svg:charts,caption,prompt,label,min,max,step,initial,v};
};
