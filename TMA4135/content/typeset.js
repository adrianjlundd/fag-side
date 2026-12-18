/* Pre-authored Unicode shorthand is expanded into ordinary HTML scripts and MathML fractions. */
(() => {
 const alphabets=[
  ["⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿⁱˣʸᵗˢᵃᵇᶜᵏᵖᴿᐟ","0123456789+−()nixytsabckpR/","sup"],
  ["₀₁₂₃₄₅₆₇₈₉₊₋₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜₓ","0123456789+−()aehijklmnoprstx","sub"]
 ];
 const scriptRules=alphabets.map(([chars,plain,tag])=>({pattern:new RegExp("["+chars+"]+","gu"),map:Object.fromEntries([...chars].map((c,i)=>[c,plain[i]])),tag}));
 const math=body=>'<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>'+body+'</mrow></math>';
 const esc=x=>x.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
 // These atoms are taken only from already identified mathematical expressions.
 function atoms(expr){
  const tokens=expr.match(/<sup>[^<]*<\/sup>|<sub>[^<]*<\/sub>|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿⁱˣʸᵗˢᵃᵇᶜᵏᵖᴿ]+|[₀₁₂₃₄₅₆₇₈₉ᵢⱼₖ]+|\d+(?:\.\d+)?|sin|cos|exp|ln|[^\s]/gu)||[];
  const parts=[];
  for(const t of tokens){
   const rule=scriptRules.find(r=>Object.hasOwn(r.map,t[0]));
   if((rule||/^<s/.test(t))&&parts.length){
    const tag=(rule?.tag||t.slice(1,4))==="sub"?"msub":"msup";
    const arg=rule?[...t].map(c=>rule.map[c]).join(""):t.slice(5,-6);
    parts.push('<'+tag+'>'+parts.pop()+'<mrow>'+atoms(arg)+'</mrow></'+tag+'>');
   }else{const tag=/^\d/.test(t)?"mn":/^\p{L}/u.test(t)?"mi":"mo";parts.push('<'+tag+'>'+esc(t)+'</'+tag+'>');}
  }
  return parts.join("");
 }
 function operators(text,stash){
  // The two stored diagonal matrices have scalar numerical entries.
  text=text.replace(/diag\((\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)\)/g,(_,a,b)=>stash(math('<mo>(</mo><mtable>'+[[a,"0"],["0",b]].map(row=>'<mtr>'+row.map(v=>'<mtd><mn>'+v+'</mn></mtd>').join("")+'</mtr>').join("")+'</mtable><mo>)</mo>')));
  text=text.replace(/∛\(([^()]+)\)/gu,(_,arg)=>stash(math('<mroot><mrow>'+atoms(arg)+'</mrow><mn>3</mn></mroot>')));
  text=text.replace(/√(\[2e²\/\(12·10⁻⁵\)\]|\([^()]+\)|\d+(?:\.\d+)?|[a-z])/gu,(_,arg)=>{
   const inner=/^[([]/.test(arg)?arg.slice(1,-1):arg;
   const [a,b]=inner.split("/");
   return stash(math('<msqrt><mrow>'+(b?'<mfrac><mrow>'+atoms(a)+'</mrow><mrow>'+atoms(b)+'</mrow></mfrac>':atoms(a))+'</mrow></msqrt>'));
  });
  text=text.replace(/[Σ∑Π∏]([ᵢⱼ]+)?/gu,(symbol,index)=>{
   const op='<mo largeop="true">'+(/[Σ∑]/u.test(symbol)?'∑':'∏')+'</mo>';
   return stash(math(index?'<munder>'+op+ '<mrow>'+atoms(index.replaceAll('ᵢ','i').replaceAll('ⱼ','j'))+'</mrow></munder>':op));
  });
  return text.replace(/∫([₀₁])?(<sup>∞<\/sup>|ᴿ|ᵗ|¹|²|³|ᵖⁱ)?\s*((?:(?:<sup>[^<]*<\/sup>|[\p{L}\p{N}⁻⁺()τ·+− ]){0,100}?d[xtuvτ](?![a-z]))|x[²⁴]|xq|q)?/gu,(_,lo,hi,integrand)=>{
   const op='<mo largeop="true">∫</mo>';
   const upper={"ᴿ":"R","ᵗ":"t","¹":"1","²":"2","³":"3","ᵖⁱ":"π","<sup>∞</sup>":"∞"}[hi];
   const lower=lo==="₀"?"0":"1";
   return stash(math((lo&&upper?'<msubsup>'+op+'<mn>'+lower+'</mn>'+atoms(upper)+'</msubsup>':op)+(integrand?atoms(integrand):'')));
  });
 }
 // Tokenise mathematical operands before expanding their scripts. Balanced
 // groups stay together, so (s+1)/(s²+4) gets a single full-width bar.
 function fractions(text){
  const tokens=text.match(/<sup>[^<]*<\/sup>|<sub>[^<]*<\/sub>|&[a-z]+;|[A-Za-z]+|\d+(?:\.\d+)?|\s+|./gu)||[];
  const groups={"(":")","[":"]","{":"}","⟨":"⟩"};
  const word=t=>/^[A-Za-z]{2,}$/.test(t);
  const prose=t=>word(t)&&!/^(?:sin|cos|tan|exp|ln|log|sinh|cosh|sqrt|dt|dx|ds|dy|df|du|dv|dy|dF|dxi|qd|tol|error)$/.test(t);
  const fences=t=>/^\s+$/.test(t)||/^[+,;:=−<>→≈≤≥−–-]$/.test(t)||t.startsWith("&")||prose(t);
  function parse(begin,end){
   const a=[];
   for(let k=begin;k<end;k++){
    const t=tokens[k];
    if(t==="|"||t==="‖"){
     const j=tokens.indexOf(t,k+1);
     if(j>k+1&&j<end&&!tokens.slice(k+1,j).some(u=>prose(u)||u==="="||u===",")){
      a.push(t+parse(k+1,j)+t);k=j;continue;
     }
    }
    if(groups[t]){
     let depth=1,j=k+1;for(;j<end;j++){if(tokens[j]===t)depth++;if(tokens[j]===groups[t]&&!--depth)break;}
     if(j<end){a.push(t+parse(k+1,j)+tokens[j]);k=j;continue;}
    }a.push(t);
   }
   for(let k=0;k<a.length;k++)if(a[k]==="/"){
    let l=k-1,r=k+1;while(l>=0&&!a[l].trim())l--;while(r<a.length&&!a[r].trim())r++;
    const atom=t=>t&&!fences(t)&&!["/",".","·","×","?"].includes(t)&&! /^[()[\]{}]$/.test(t);
    if(!atom(a[l])||!atom(a[r]))continue;
    if(/^4[ND]$/.test(a.slice(l-1,l+1).join("")))continue;
    while(l>0&&atom(a[l-1]))l--;
    while(r+1<a.length&&atom(a[r+1]))r++;
    if(a[r+1]==="!")r++;
    const mid=a.indexOf("/",l),top=a.slice(l,mid).join("").trim(),bottom=a.slice(mid+1,r+1).join("").trim();
    if(!top||!bottom)continue;
    const f='<span class="math-quotient" role="math"><span>'+top+'</span><span class="division-sign">/</span><span>'+bottom+'</span></span>';
    a.splice(l,r-l+1,f);k=l;
   }return a.join("");
  }return parse(0,tokens.length);
 }
 function inline(html){
  return html.split(/(<\/?(?:p|em|strong|b|i|table|thead|tbody|tr|th|td|ul|li|br)\b[^>]*>)/gi).map((part,i)=>{
   if(i%2)return part;
   const saved=[];
   let out=fractions(operators(part,m=>{saved.push(m);return String.fromCharCode(0xe000+saved.length-1);}));
   for(const {pattern,map,tag} of scriptRules)out=out.replace(pattern,m=>'<'+tag+'>'+[...m].map(c=>map[c]).join('')+'</'+tag+'>');
   return out.replace(/[\ue000-\uf8ff]/g,c=>saved[c.charCodeAt(0)-0xe000]);
  }).join('');
 }
 for(const c of window.chapters){
  if(c.typeset)continue;
  c.intro=inline(c.intro);c.prereq=inline(c.prereq);c.summary=c.summary.map(inline);
  for(const s of c.sections){
   s.body=inline(s.body);
   for(const e of s.examples){e.title=inline(e.title);e.steps=e.steps.map(inline);e.answer=inline(e.answer);}
   for(const q of s.checks){q.q=inline(q.q);q.a=inline(q.a);}
  }
  for(const e of c.exercises){for(const k of ["q","answer","mistake"])if(e[k])e[k]=inline(e[k]);e.steps=e.steps.map(inline);e.hints=e.hints.map(inline);}
 }
 for(const f of window.reference.formulas)f.body=inline(f.body);
 window.arrival=window.arrival.map(pair=>pair.map(inline));
 for(const g of Object.values(window.readingGuides||{})){g.task=inline(g.task);g.solution=inline(g.solution);}
})();
