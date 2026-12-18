/* Native MathML for the principal identities. All glyphs and layout work offline. */
(() => {
 const i=x=>'<mi>'+x+'</mi>', n=x=>'<mn>'+x+'</mn>', o=x=>'<mo>'+x+'</mo>', row=(...s)=>'<mrow>'+s.join('')+'</mrow>';
 const frac=(a,b)=>'<mfrac>'+row(a)+row(b)+'</mfrac>', pow=(a,b)=>'<msup>'+row(a)+row(b)+'</msup>';
 const sub=(a,b)=>'<msub>'+row(a)+row(b)+'</msub>', lim=(op,lo,hi)=>'<munderover>'+o(op)+row(lo)+row(hi)+'</munderover>';
 const par=x=>row(o('('),x,o(')')), fn=(f,x)=>row(i(f),par(x)), eq=o('='),add=o('+'),minus=o('−'),x=i('x'),j=i('j'),k=i('k'),a=i('a'),b=i('b'),s=i('s'),t=i('t'),h=i('h');
 const xk=sub(x,k), xj=sub(x,j), xnext=sub(x,row(k,add,n(1))), ell=sub(i('ℓ'),k), f=z=>fn('f',z), F=z=>fn('F',z);
 const rules={
  'ode/0':['Position and velocity',frac(i('d')+i('u'),i('d')+t)+eq+i('v')+o(',')+frac(i('d')+i('v'),i('d')+t)+eq+fn('g',t+o(',')+i('u')+o(',')+i('v'))],
  'ode/1':['Forward Euler',sub(i('y'),k+add+n(1))+eq+sub(i('y'),k)+add+h+fn('f',sub(t,k)+o(',')+sub(i('y'),k))],
  'ode/2':['Heun’s weighted slope',i('Y')+eq+i('y')+add+frac(h,n(2))+par(sub(k,n(1))+add+sub(k,n(2)))],
  'ode/3':['Runge–Kutta output',i('Y')+eq+i('y')+add+h+lim('∑',j+eq+n(1),i('s'))+sub(b,j)+sub(k,j)],
  'ode/4':['Second-order condition',lim('∑',j+eq+n(1),i('s'))+sub(b,j)+sub(i('c'),j)+eq+frac(n(1),n(2))],
  'ode/5':['Global error at a fixed time',sub(i('E'),k)+eq+o('|')+fn('y',sub(t,k))+minus+sub(i('y'),k)+o('|')],
  'ode/6':['Backward Euler amplification',fn('R',i('z'))+eq+frac(n(1),n(1)+minus+i('z'))],
  'ode/7':['Local error step controller',sub(h,i('new'))+eq+i('γ')+h+pow(par(frac(i('tol'),i('err'))),frac(n(1),i('p')+add+n(1)))],
  'foundations/0':['Partial fractions for distinct poles',frac(n(1),par(s+add+n(2))+par(s+add+n(3)))+eq+frac(n(1),s+add+n(2))+minus+frac(n(1),s+add+n(3))],
  'foundations/1':['Hold y fixed',frac(o('∂')+i('u'),o('∂')+x)+eq+n(2)+x+pow(i('e'),i('y'))+o(',')+i('u')+eq+pow(x,n(2))+pow(i('e'),i('y'))],
  'foundations/2':['Integration by parts',o('∫')+i('u')+i('d')+i('v')+eq+i('u')+i('v')+minus+o('∫')+i('v')+i('d')+i('u')],
  'foundations/4':['Projection coefficient for nonzero u',i('c')+eq+frac(o('⟨')+i('v')+o(',')+i('u')+o('⟩'),o('⟨')+i('u')+o(',')+i('u')+o('⟩'))],
  'foundations/5':['Recover a cosine',fn('cos',i('θ'))+eq+frac(pow(i('e'),i('i')+i('θ'))+add+pow(i('e'),minus+i('i')+i('θ')),n(2))],
  'interpolation/0':['Line through two distinct nodes',fn('p',x)+eq+sub(i('y'),n(0))+add+frac(sub(i('y'),n(1))+minus+sub(i('y'),n(0)),sub(x,n(1))+minus+sub(x,n(0)))+par(x+minus+sub(x,n(0)))],
  'interpolation/3':['Remainder with m nodes',f(x)+minus+fn('p',x)+eq+frac(pow(i('f'),par(i('m')))+par(i('ξ')),i('m')+o('!'))+lim('∏',j+eq+n(0),i('m')+minus+n(1))+par(x+minus+xj)],
  'interpolation/4':['The m Chebyshev roots on [−1,1], k = 1,…,m',xk+eq+fn('cos',frac(par(n(2)+k+minus+n(1))+i('π'),n(2)+i('m')))],
  'interpolation/5':['Example of a three-function trigonometric model',fn('p',x)+eq+i('A')+add+i('B')+fn('cos',x)+add+i('C')+fn('sin',x)],
  'integration/2':['Moment test on [a,b]',lim('∑',j+eq+n(1),i('m'))+sub(i('w'),j)+pow(xj,k)+eq+frac(pow(b,k+add+n(1))+minus+pow(a,k+add+n(1)),k+add+n(1))],
  'integration/3':['Composite trapezoid error, M₂ bounds |f″|',o('|')+i('I')+minus+sub(i('T'),i('N'))+o('|')+o('≤')+frac(par(b+minus+a)+pow(h,n(2))+sub(i('M'),n(2)),n(12))],
  'integration/4':['Map a reference node t to [a,b]',x+eq+frac(a+add+b,n(2))+add+frac(b+minus+a,n(2))+t],
  'integration/5':['Leading-power error estimate for the finer grid',i('I')+minus+sub(i('Q'),frac(h,n(2)))+o('≈')+frac(sub(i('Q'),frac(h,n(2)))+minus+sub(i('Q'),h),pow(n(2),i('p'))+minus+n(1))],
  'roots/3':['Successive-step bound for a contraction with factor q < 1',o('|')+xnext+minus+i('r')+o('|')+o('≤')+frac(i('q'),n(1)+minus+i('q'))+o('|')+xnext+minus+xk+o('|')],
  'laplace/1':['Sine table row',i('ℒ')+o('{')+fn('sin',i('ω')+t)+o('}')+eq+frac(i('ω'),pow(s,n(2))+add+pow(i('ω'),n(2)))],
  'laplace/2':['A repeated pole needs both powers',frac(i('A'),s+minus+a)+add+frac(i('B'),pow(par(s+minus+a),n(2)))],
  'laplace/6':['Multiplication by time',i('ℒ')+o('{')+t+f(t)+o('}')+eq+minus+frac(i('d')+i('F'),i('d')+s)],
  'interpolation/1':['Cardinal basis',ell+par(x)+eq+lim('∏',row(j,eq,n(0),o(','),j,o('≠'),k),i('n'))+frac(x+minus+xj,xk+minus+xj)],
  'interpolation/2':['Divided difference',i('f')+o('[')+xk+o(',')+i('…')+o(',')+xj+o(']')+eq+frac(i('f')+o('[')+xnext+o(',')+i('…')+o(',')+xj+o(']')+minus+i('f')+o('[')+xk+o(',')+i('…')+o(',')+sub(x,row(j,minus,n(1)))+o(']'),xj+minus+xk)],
  'integration/0':['One Simpson panel',i('S')+eq+frac(b+minus+a,n(6))+o('[')+f(a)+add+n(4)+f(frac(a+add+b,n(2)))+add+f(b)+o(']')],
  'integration/1':['Composite trapezoidal rule',sub(i('T'),i('N'))+eq+h+o('[')+frac(sub(i('f'),n(0)),n(2))+add+lim('∑',row(j,eq,n(1)),row(i('N'),minus,n(1)))+sub(i('f'),j)+add+frac(sub(i('f'),i('N')),n(2))+o(']')],
  'roots/0':['Midpoint of a bracket',i('m')+eq+frac(a+add+b,n(2))],
  'roots/1':['Fixed-point iteration',xnext+eq+fn('g',xk)],
  'roots/2':['Newton’s tangent step',xnext+eq+xk+minus+frac(f(xk),fn('f′',xk))],
  'laplace/0':['One-sided transform',F(s)+eq+lim('∫',n(0),i('∞'))+pow(i('e'),minus+s+t)+f(t)+i('d')+t],
  'laplace/3':['Derivative rule',i('ℒ')+o('{')+fn('y′',t)+o('}')+eq+s+fn('Y',s)+minus+fn('y',n(0))],
  'laplace/4':['Time delay',i('ℒ')+o('{')+fn('u',t+minus+a)+f(t+minus+a)+o('}')+eq+pow(i('e'),minus+a+s)+F(s)],
  'laplace/5':['Causal convolution',par(i('f')+o('∗')+i('g'))+par(t)+eq+lim('∫',n(0),t)+f(i('τ'))+fn('g',t+minus+i('τ'))+i('d')+i('τ')],
  'foundations/3':['Quadratic Taylor polynomial',sub(i('P'),n(2))+par(i('c')+add+h)+eq+f(i('c'))+add+h+fn('f′',i('c'))+add+frac(pow(h,n(2)),n(2))+fn('f″',i('c'))]
 };
 window.methodIdentity=(id,idx)=>{const r=rules[id+'/'+idx];return r?'<figure class="identity"><figcaption>'+r[0]+'</figcaption><math display="block" xmlns="http://www.w3.org/1998/Math/MathML">'+row(r[1])+'</math></figure>':'';};
})();
