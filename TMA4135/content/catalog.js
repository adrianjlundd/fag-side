window.chapters = [];
window.courseMeta = {
 foundations:["Foundations","Algebra, calculus and error estimates","∂","ochre"],
 interpolation:["Interpolation","Polynomials through known data","ℓ","green"],
 integration:["Numerical integration","Quadrature, precision and error bounds","∫","blue"],
 roots:["Nonlinear equations","Brackets, iterations and convergence","ƒ","plum"],
 laplace:["Laplace transforms","From time-domain problems to algebra","ℒ","rust"],
 ode:["Numerical ODEs","Time stepping, accuracy and stability","y′","blue"],
 fourier:["Fourier series","Harmonics, extensions and convergence","Σ","plum"],
 transforms:["Fourier transforms","Continuous spectra, convolution and the DFT","ℱ","blue"],
 heat:["Heat equation","Diffusion, boundary data and equilibrium","∂","rust"],
 wave:["Wave equation","Standing modes, propagation and reflection","∿","blue"],
 pde:["Analytical PDEs","Heat flow and vibrating strings","∇","green"]
};
window.routeBlocks = [
 ["Assessment & refreshers",30,"foundations","Spend 10 min on the short checks and 10 min repairing the weakest step. Use the last 10 min to split a fraction or match a table entry on paper.",["pre-split","pre-square"]],
 ["Interpolation",105,"interpolation","Spend 30 min constructing both forms with the worked examples covered. Use 60 min for the problems below, then 15 min explaining uniqueness and the error bound from memory.",["ip-cardinal","ip-newton","ip-remainder","ip-degree"]],
 ["Stretch break",15,"break","Put the workbook away. Stand up, stretch, and get some water."],
 ["Numerical integration",90,"integration","Use 20 min to reconstruct the weights from one panel. Spend 55 min comparing grids and solving an accuracy question, then 15 min checking exactness on monomials.",["quad-flow","quad-midgrid","quad-guarantee","quad-revision-mix"]],
 ["Short break",15,"break","Rest your eyes. Return to the next block when you are ready."],
 ["Nonlinear equations",90,"roots","Spend 25 min on a bracket and two iteration tables, 50 min working the problems below, and 15 min explaining the difference between a small step and a certified error.",["roots-halve","roots-newton","roots-fixed","roots-square-root-exam"]],
 ["Lunch & rest",30,"break","Take a full break before the transform block."],
 ["Laplace transforms",150,"laplace","Use 40 min to derive a transform and practise table matching. Spend 80 min on poles, initial data, delays and convolution. Reserve 30 min to redo one IVP and check the response at its switch.",["laplace-integral","laplace-recognise","laplace-square","laplace-ivp","laplace-delay","laplace-convolution"]],
 ["Short break",15,"break","Close your notebook before the final recall block."],
 ["Mixed recall & review",60,"mixed","Use the five-part arrival assessment. Then redo one exercise you flagged without opening a hint."]
];
window.studyDays=[
 ["14 Dec","Train day", "Follow the ten-hour route. End with the arrival assessment.", "train"],
 ["15 Dec","Retrieve yesterday’s methods","60–90 min. Rebuild one polynomial and one quadrature sum from memory. Revisit yesterday’s flags.","revision"],
 ["16 Dec","Convergence on paper","75–100 min. Derive the bisection bound, check a contraction interval and contrast two Newton starts.","chapter/roots"],
 ["17 Dec","Transform table fluency","90 min. Match four inverse transforms. Write out both shifting identities and solve a forced IVP.","chapter/laplace"],
 ["18 Dec","Time-step calculations","90–120 min. Work Euler, Heun and a tableau by hand. Check numerical and exact values.","chapter/ode"],
 ["19 Dec","Stability and retrieval","75–100 min. Derive an amplification factor. Reattempt two earlier questions independently.","chapter/ode"],
 ["20 Dec","Fourier coefficients","90 min. Derive the coefficients of a simple even or odd function, then check the mean.","chapter/fourier"],
 ["21 Dec","Extensions and jumps","75–100 min. Sketch a half-range extension. Evaluate a Fourier series at an endpoint and a jump.","chapter/fourier/3"],
 ["22 Dec","Fourier transforms","90 min. Practise the unitary normalisation, scaling, and convolution. Use Exercise 11 for deeper practice.","chapter/transforms"],
 ["23 Dec","Separate the heat equation","75–100 min. Derive eigenfunctions for fixed and insulated ends. Track the mean temperature.","chapter/heat"],
 ["24 Dec","Light recall","20–30 min. Use a blank page for six formula cues. Check the sheet after each attempt.","formula"],
 ["25 Dec","Christmas buffer","Rest or spend 20 min recovering one exercise marked for revision.","revision"],
 ["26 Dec","Wave equation","75–100 min. Enforce both initial conditions and compare motion with the heat equation.","chapter/wave"],
 ["27 Dec","Mixed problem pairs","90–120 min. Pair a numerical and an analytical question. Record the first line you struggled to write.","exam"],
 ["28 Dec","Historical exam practice","Two 50-min blocks. Select applicable subproblems from the exam index. Locate each formula before starting.","exam"],
 ["29 Dec","Timed rehearsal","Use a 4-hour block if available. Assemble six applicable questions from your papers, or split into two sittings. Mark method, execution and checks separately.","exam"],
 ["30 Dec","Repair and reattempt","60–90 min. Redo the three highest-cost mistakes from the rehearsal. Keep the hint panels closed.","revision"],
 ["31 Dec","Light formula review","20–40 min. Point to each formula you relied on yesterday. Write one condition and one trap per method.","formula"],
 ["1 Jan","New Year buffer","Rest or use 30 min for a few short checks in the weakest chapter.","revision"],
 ["2 Jan","Final mixed rehearsal","Up to 4 hours. Work a fresh selection from past papers under exam conditions. Note any remaining recall gaps.","exam"]
];
window.arrival=[
 ["A temperature is known at three distinct positions. What polynomial degree suffices? Write the basis function for the middle node when positions are 0, 1, 3.","Degree at most two. The middle basis is x(x − 3)/[(1 − 0)(1 − 3)] = x(3 − x)/2. It evaluates to 0,1,0."],
 ["For data f(0)=1, f(1)=3, f(2)=9, estimate the integral over [0,2] with one Simpson panel. Explain the scale.","The spacing is 1. Multiply (1 + 4·3 + 9) by 1/3 to obtain 22/3. Equivalently, multiply by the panel width 2 divided by 6."],
 ["Does x² − 3 have a root in [1,2]? Which half survives the first bisection?","Continuity and opposite signs (−2 and +1) guarantee a root. f(1.5) = −0.75. Keep [1.5,2]."],
 ["Invert e<sup>−2s</sup>/(s + 1)² and explain the argument of the exponential in time.","Before delay, 1/(s + 1)² corresponds to t e⁻ᵗ. Set τ = t − 2. The result is u(t − 2)·τe<sup>−τ</sup>."],
 ["For y′ + 2y = 0 and y(0) = 3, give the transform equation, recover y and check both conditions.","sY − 3 + 2Y = 0 gives Y = 3/(s + 2), so y = 3e<sup>−2t</sup>. At t=0 this is 3, and −6e<sup>−2t</sup> + 6e<sup>−2t</sup> = 0."]
];

