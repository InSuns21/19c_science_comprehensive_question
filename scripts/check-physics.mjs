import './check-plans.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const close=(actual,expected,tol)=>assert.ok(Math.abs(actual-expected)<=tol,actual+' != '+expected);
// C: composition, mercury barometer, buoyancy and comparison vessel.
const oxygenFraction=(100.0-79.0)/100.0, residualFraction=1-oxygenFraction;
const airMolarMass=(residualFraction*28+oxygenFraction*32)/1000;
const ambientPressure=13600*9.80*.760, airDensity=ambientPressure*airMolarMass/(8.314*293);
const outerVolume=1.10e-3, buoyancy=airDensity*outerVolume*9.80;
const buoyancyMassChange=airDensity*outerVolume*(1-293/294)*1e6;
close(oxygenFraction,.21,1e-12);close(residualFraction,.79,1e-12);
close(ambientPressure,101300,10);close(airMolarMass,.02884,1e-12);close(airDensity,1.20,.002);
close(buoyancy,.0129,.0001);close(buoyancyMassChange,4.49,.02);
for(const airRho of [1.0,1.2,1.4])close((.151-airRho*outerVolume)*9.8-(.150-airRho*outerVolume)*9.8,.001*9.8,1e-12);
console.log('PASS: air composition, mercury barometer, ideal-gas density, buoyancy and cancellation.');
const empty=150.0000, volumeL=(1150.000-empty)/1.000/1000;
const density=m=>(m-empty)/volumeL;
const n=density(151.2505),mix=density(151.2572),o=density(151.4290),x=density(151.7840);
close(volumeL,1,.00001);close(n,1.2505,1e-9);close(mix,1.2572,1e-9);
close(o,1.4290,1e-9);close(x,1.7840,1e-9);
close((1-273/274)*100,.365,.001);
close((mix-n)*volumeL*1000,6.7,1e-6);
close(buoyancyMassChange/((mix-n)*volumeL*1000),.67,.005);
console.log('PASS: water volume calibration, gas weighing and temperature sensitivity.');
close((mix-n)/n*100,.536,.001);
close((mix-n)/(o-n)*100,3.75,.01);
close((mix-n)/(x-n)*100,1.256,.002);
close(residualFraction*(mix-n)/(x-n)*100,.992,.002);
close(28*x/n,39.9,.05);
// K: historical hypotheses, rounded atomic-weight trends and density prediction.
close(14*3,42,1e-12);close((42-39.9)/39.9*100,5.26,.01);
close(1+2/5,1.4,1e-12);close(1+2/6,4/3,1e-12);
const historical=[[19,35.5,55],[16,32,52.3],[14,31,51.4],[12,28.3,48.1]];
const increments=historical.map(([a,b,c])=>[b-a,c-b]);
for(const [a,b] of increments){assert.ok(a>=16&&a<=17.01);assert.ok(b>=19.5&&b<=20.5);}
close(4+16,40-20,1e-12);close(x*20/39.9,.894,.0005);
console.log('PASS: historical nitrogen hypothesis, periodic weight trends and predicted gas density.');
const baseline=5.000*710+1.000, dist=baseline*Math.sin(75*Math.PI/180)/Math.sin(30*Math.PI/180);
close(baseline,3551,1e-9);close(dist,6860,.01);
const surveyedDistance=Number(dist.toPrecision(4));
const forward=surveyedDistance/19.60, reverse=surveyedDistance/20.42;
close((forward+reverse)/2,343,.05);close((forward-reverse)/2,7,.05);
console.log('PASS: baseline, triangulation, reciprocal acoustic measurement and wind correction.');
const air=surveyedDistance/20.00, dAir=(90.75-5)/500, f=air/(2*dAir);
close(air,343,.001);close(f,1000,.001);close(2*2.5*f,5000,.01);
close(air*(84.70-5)/(90.75-5),318.8,.001);
close(air*(92.25-5)/(90.75-5),349,.001);
console.log('PASS: direct air measurement and Kundt calibration of rod and both gases.');
const cN=2*f*(92.25-5)/500,cX=2*f*(84.70-5)/500;
close(cN,349,.001);close(cX,318.8,.001);close(cX/cN,.9135,.0001);
close(Math.log2(2.64),1.401,.001);
close(Math.log2(3.17),1.664,.002);
close(293*3.17/2,464.4,.05);
const P=100000,rN=density(151.150),rX=density(151.640);
close(rN,1.150,1e-9);close(rX,1.640,1e-9);
close(rN*cN**2/P,1.401,.001);
close(rX*cX**2/P,1.667,.001);
close(Math.sqrt(P/rN),294.9,.1);close(Math.sqrt(P/rX),246.9,.1);
close(1+2/3,5/3,1e-12);close(1+2/5,7/5,1e-12);
close(Math.sqrt(5/3*P/rX),cX,.1);
close(Math.sqrt(7/5*P/rN),cN,.2);
console.log('PASS: densities, mixing fractions, wavelengths, sound speeds, independent heat-capacity ratios, isothermal speeds and compression temperature.');

// Episode 1: retain guard digits in ratios and compare the two experiments.
{
  const oxygenLimit=n+.001*(o-n);
  close(mix-oxygenLimit,.0065215,1e-10);
  const unknownM=28*x/n;
  close(x*20/unknownM,.8932142857,1e-9);
  for(const [rho,speed,pressureRatio] of [[rN,cN,2.64],[rX,cX,3.17]]){
    const inferred=rho*speed**2/P;
    close(inferred,Math.log2(pressureRatio),.003);
    assert.ok(Math.sqrt(P/rho)<speed);
  }
  const first=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const tube=first.match(/<figure [^>]*id="fig-G"[^>]*>(.*?)<\/figure>/s)?.[1];
  const peaks=[...tube.matchAll(/L(\d+) 124L/g)].map(m=>Number(m[1]));
  assert.equal(peaks.length,6,'G must illustrate positions 1 through 6');
  const spacing=peaks[1]-peaks[0];
  assert.ok(spacing>0);
  peaks.forEach((v,i)=>assert.equal(v,peaks[0]+i*spacing));
  assert.ok(tube.includes('M'+peaks[0]+' 150H'+peaks[1]),'G spacing endpoints');
  const heat=first.match(/<article id="I">(.*?)<\/article>/s)[1];
  assert.ok(heat.includes('H(4)') && heat.includes('J(3)'));
  console.log('PASS: episode 1 mixture bound, guard digits, independent heat ratios, tube intervals and references.');
}

// Standing wave: verify the textbook phase convention, fixed wall and half-wave spacing.
for (const x of [0,0.125,0.25,0.5,0.8,1.0]) {
  for (const t of [0,0.07,0.25,0.75]) {
    const A=2, lambda=0.5,T=1;
    const y1=A*Math.sin(2*Math.PI*(t/T+x/lambda));
    const y2=-A*Math.sin(2*Math.PI*(t/T-x/lambda));
    close(y1+y2,2*A*Math.sin(2*Math.PI*x/lambda)*Math.cos(2*Math.PI*t/T),1e-12);
  }
}
// High-school sign convention: work done on the gas, DeltaU = Q + W.
const R=8.314, cv=1.5*R, cp=cv+R, dT=10;
const W=-R*dT, Q=cp*dT;
close(Q+W,cv*dT,1e-10);
close(cv*dT-W,Q,1e-10);
console.log('PASS: standing-wave phase convention and first-law work sign.');

 // Verify the small-step adiabatic formulas against the exact Poisson relation.
 for(const gamma of [7/5,5/3]){
   const eps=-1e-5;
   close((1+eps)**(-gamma)-1,-gamma*eps,2e-10+5e-11);
   close((1+eps)**(1-gamma)-1,-(gamma-1)*eps,1e-10);
   // Divide compression into small steps. First-order pressure changes converge.
   let pressure=1;
   const steps=10000, dv=-0.5/steps;
   for(let i=0;i<steps;i++)pressure*=1-gamma*dv/(1+i*dv);
   close(pressure,2**gamma,0.001);
   assert.ok(2**gamma>2);
 }
 console.log('PASS: adiabatic increments, convergence to Poisson law, comparison with isothermal compression.');


// Episode 2: independent measurement routes and optical models.
{
 const cA=1.50e11/500;
 for(const [distance,time] of [[.5,250],[1.5,750]])close(distance*1.5e11/time,cA,1e-6);
 close(4000/.1,40000,1e-10);
 const D=4000/Math.cos(Math.PI/3), N=720, fWheel=13;
 const c=4*D*N*fWheel;
 close(D,8000,1e-9);close(c,2.9952e8,.01);close((cA-c)/cA,.0016,1e-12);
 close(2*fWheel,26,1e-10);close(.1/13+10/D,.0089423,1e-7);
 const lambda=.000300*.004/2;
 close(lambda,6e-7,1e-15);close(c/lambda,4.992e14,1e4);
 const n=Math.sin(Math.PI/4)/Math.sin(32*Math.PI/180);
 close(n,1.3344,.001);close(1/n,.7494,.001);
 const omega=2*Math.PI*500, K=4*10*5*omega;
 const ca=K/.00210,cw=K/.00280;
 close(ca,2.99e8,5e5);close(cw,2.24e8,5e5);close(cw/ca,.75,1e-12);close(cw/ca,1/n,.002);
 const epsilon=1.77e-9*.001/.200,mu=.00251*.5/(1000**2*.001);
 close(epsilon,8.85e-12,1e-20);close(mu,1.255e-6,1e-15);
 close(1/Math.sqrt(epsilon*mu),3e8,2e5);
 const f=1/(2*Math.PI*Math.sqrt(1e-6*2.53e-12));
 close(f,1e8,1e5);close(3*f,3e8,3e5);
 const u=3e4,arm=11,x=u*u/(c*c);
 const parallel=2*arm/c/(1-x),perp=2*arm/c/Math.sqrt(1-x);
 const fringe=2*arm*x/lambda;
 close(fringe,.368,.001);close(2*c*(parallel-perp)/lambda,fringe,1e-6);
 assert.ok(fringe>.020);
 const e=1.6e-19,h=e*(1.31-.482)/2e14,W=h*6e14-e*.482;
 close(h,6.624e-34,1e-45);close(W,3.20e-19,4e-22);close(W/h,4.835748792e14,1e5);
 console.log('PASS: episode 2 astronomical and terrestrial light speed, interference, refraction, rotating mirror, electromagnetic wave, ether test and photoelectric data.');
}



// Episode 2 research-chain revision: derive results from published calibration data.
{
 const html=readFileSync(new URL('../episode-02.html',import.meta.url),'utf8');
 const part=id=>{const s=html.match(new RegExp('<article id="'+id+'">([\\s\\S]*?)</article>'))?.[1];assert.ok(s,id);return s.split('<details class="solution">')[0];};
 const val=(id,re)=>{const m=part(id).match(re);assert.ok(m,id+': '+re);return Number(m[1]);};
 const arc=val('A',/([0-9.]+)\\ \\mathrm\{km\}\\\) と測った/);
 const lat=val('A',/緯度差を([0-9.]+)°とする/);
 const b=2*arc*180/Math.PI*Math.sin(lat*Math.PI/360);
 close(b,6001.907,0.002);
 const f=val('C',/の間に([0-9.]+)回転した/)/val('C',/測った \\\(([0-9.]+)\\ \\mathrm\{s\}\\\)/);
 close(f,13,1e-10);
 const d=val('E',/標準尺の \\\(([0-9.]+)\\ \\mathrm\{mm\}\\\)/)*val('E',/は([0-9.]+)目盛だった/)/val('E',/が([0-9.]+)目盛に対応/);
 close(d,.3,1e-10);
 const table=part('G').match(/<table id="g-magnetic-rotation">([\s\S]*?)<\/table>/)[1];
 const readings=[...table.matchAll(/<tr><th scope="row">[^<]+<\/th>((?:<td>[0-9.]+<\/td>){4})<\/tr>/g)].map(m=>[...m[1].matchAll(/<td>([0-9.]+)<\/td>/g)].map(n=>+n[1]));
 assert.equal(readings.length,3);
 const theta=readings.map(([i0,i45,i90,i135])=>Math.atan2(i45-i135,i0-i90)*90/Math.PI);
 close(theta[0],0,1e-10);close(theta[1],10,.03);close(theta[2],-10,.03);close(theta[1]-theta[2],20,.06);
 const lever=val('I',/軸から \\\(([0-9.]+)\\ \\mathrm m\\\)/);
 const shift=val('I',/接線方向に \\\(([0-9.]+)\\ \\mathrm\{\\mu m\}\\\)/)*1e-6;
 const image=val('I',/像は \\\(([0-9.]+)\\ \\mathrm\{mm\}\\\)/)*1e-3;
 const L=image/(2*shift/lever);
 close(L,10,1e-10);
 const Q=val('J',/銀が \\\(([0-9.]+)\\ \\mathrm\{mg\}\\\)/)/val('J',/析出質量を約 \\\(([0-9.]+)\\ \\mathrm\{mg\}\\\)/);
 const i=Q/val('J',/基準電流を \\\(([0-9.]+)\\ \\mathrm\{s\}\\\)/);
 const v=val('J',/と \\\(([0-9.]+)\\times10\^3\\ \\mathrm J\\\)/)*1000/Q;
 const ic=i*val('J',/基準電流の \\\(([0-9.]+)\\times10\^\{-8\}\\\)/)*1e-8;
 const vc=v*val('J',/基準電圧の([0-9.]+)倍/);
 close(ic,.177e-6,1e-15);close(vc,100,1e-10);
 const eps=ic/vc*.001/.2,mu=1.255e-6;
 close(eps,8.85e-12,1e-21);
 const speed=1/Math.sqrt(eps*mu);close(speed,300058892.337,.01);
 const optical=4*8000*720*f;
 assert.ok(Math.abs(speed/optical-1)<.009);
 for(const a of [.01,.5,3,100])close(1/Math.sqrt((a*a*eps)*(mu/(a*a))),speed,1e-6);
 assert.equal((html.match(/class="toc-meta"/g)||[]).length,17);
 for(const id of 'ABCDEFGHIJKLMNOPQ'){
  const m=part(id).match(/<div class="meta">([^<]+)<\/div>/);assert.ok(m,id);
  assert.ok(html.includes('<span class="toc-meta">'+m[1]+'</span>'),id);
 }
 console.log('PASS: episode 2 measured scales, magneto-optical reversal, independent electrical prediction and unit rescaling.');
}

// Episode 3: Earth size, gravity, independent laboratory G, and interior models.
{
 const R=111200/(Math.PI/180), volume=4*Math.PI*R**3/3;
 close(R,6.371e6,400);close(2*Math.PI*R,4.003e7,10000);close(volume,1.083e21,1e18);
 const g=4*Math.PI**2/2.007**2;
 close(g,9.80,.002);close((2*Math.PI/86164)**2*R,.0339,.0001);
 const gm=g*R**2,moon=4*Math.PI**2*3.84e8**3/(27.3*86400)**2;
 close(gm,3.98e14,3e11);close(moon,4.02e14,3e11);close(moon*81/82,3.97e14,3e11);
 for(const scale of [.1,2,10])close((gm*scale)/scale,gm,1);
 const l=.9,m=.7,I=2*m*l*l,k=4*Math.PI**2*I/500**2;
 close(k,1.79e-4,1e-7);
 const theta=.0024/(2*l),force=k*theta/(2*l),G=force*.23**2/(m*150);
 close(theta,.00133333,1e-8);close(force,1.33e-7,4e-10);close(G,6.68e-11,4e-14);
 const M=gm/G,rho=M/volume;
 close(M,5.95e24,4e21);close(rho,5495.2,.01);
 close(rho,3*g/(4*Math.PI*G*R),1e-9);
 assert.equal((rho/2700).toFixed(2),'2.04');
 const ah=G*2.7e15/(20000**2),deflection=Math.atan(ah/9.8)*180/Math.PI*3600;
 close(ah,4.51e-4,1e-6);close(deflection,9.5,.02);assert.ok(deflection>3);
 const h=3,root=2700*h/(3300-2700);
 close(root,13.5,1e-12);close(30+h+root,46.5,1e-12);
 close(2700*h-(3300-2700)*root,0,1e-12);close(2700*30/(30+h),2455,1);
 const vp=120000/20,vs=120000/34.3,mu=2700*vs**2,K=2700*vp**2-4*mu/3;
 close(vp,6000,1e-9);close(vs,3500,2);close(mu,3.30e10,6e7);close(K,5.3136727044e10,1e5);
 close(Math.sqrt((K+4*mu/3)/2700),vp,1e-9);
 const r=R*Math.cos(57*Math.PI/180),q=(r/R)**3;
 close(r,3.47e6,3000);close(q,.162,.001);
 close(Math.asin(.75*Math.sin(40*Math.PI/180))*180/Math.PI,28.8,.1);
 const core=(rho-(1-q)*4400)/q;
 close(core,1.12e4,50);close((1-q)*4400+q*core,rho,1e-9);
 console.log('PASS: episode 3 meridian arc, pendulum, lunar orbit, torsion calibration, G, Earth density, deflection, isostasy, seismic velocities and core model.');
}


// Episode 4: baseline calibration, network geometry, least-squares and validation.
{
 const S=100*10*(1+1.2e-5*10),L=Math.sqrt(S*S-2**2),arcsec=Math.PI/648000;
 close(S,1000.120,1e-9);close(L,1000.118,1e-6);
 close(L-Math.sqrt(1000**2-2**2),.120,1e-6);
 const point=(a,b)=>{const u=Math.tan(a),v=Math.tan(b),x=L*v/(u+v);return [x,u*x];};
 const error=(a,b)=>{const p=point(a,b),q=point(a+arcsec,b);return Math.hypot(p[0]-q[0],p[1]-q[1]);};
 const P=point(Math.PI/4,Math.PI/4),Q=point(89*Math.PI/180,89*Math.PI/180);
 close(P[0],500.059,1e-6);close(P[1],500.059,1e-6);close(Math.hypot(...P),707.19,.005);
 close(Q[1],28648.36,.01);close(error(Math.PI/4,Math.PI/4),.00343,3e-6);
 close(error(89*Math.PI/180,89*Math.PI/180),3.98,.005);
 const R=111200/(Math.PI/180),excess=(L*P[1]/2)/(R**2)/arcsec;
 close(excess,.00127,2e-6);close(2+1-1,2,1e-12);
 close(2+1-1-3*(2/3),0,1e-12);
 const obs=[1000.10,1000.14,1000.13];
 close(obs.reduce((a,b)=>a+b)/3,1000.123333333,1e-8);
 close((obs[0]+obs[1]+4*obs[2])/6,1000.126666667,1e-8);
 const a=-1/3,b=-1/3,c=-4/3;
 close(a+b+c,-2,1e-12);
 const weightedCost=(a,b,c)=>a*a+b*b+c*c/4;
 assert.ok(weightedCost(a,b,c)<weightedCost(-2/3,-2/3,-2/3));
 const baseline=1000.13,angles=[8.25,20.62,26.4],factors=[baseline,baseline,1250];
 const rhs=angles.map((a,i)=>a*arcsec*factors[i]);
 for(const [i,v] of [.04,.10,.16].entries())close(rhs[i],v,.0001);
 const A=[[-1,1],[1,1],[1,2]],l=[.04,.10,.16],normal=A[0].map((_,i)=>A[0].map((_,j)=>A.reduce((s,row)=>s+row[i]*row[j],0)));
 assert.deepEqual(normal,[[3,2],[2,6]]);
 const y=A[0].map((_,i)=>A.reduce((s,row,j)=>s+row[i]*l[j],0));
 close(y[0],.22,1e-12);close(y[1],.46,1e-12);
 const p=(6*y[0]-2*y[1])/14,q=(3*y[1]-2*y[0])/14;
 close(p,.028571428571,1e-12);close(q,.067142857143,1e-12);
 close(3*p+2*q,.22,1e-12);close(2*p+6*q,.46,1e-12);
 let qi=0,pi=0;
 for(let k=1;k<=12;k++){
  const prev=qi;pi=(.22-2*qi)/3;qi=(.46-2*pi)/6;
  close(qi-q,(2/9)*(prev-q),1e-12);
  if(k===4){close(pi,.029062643,1e-9);close(qi,.066979119,1e-9);close(3*pi+2*qi-.22,.0011461667,1e-9);}
 }
 close(pi,p,1e-8);close(qi,q,1e-8);
 const res=A.map((row,i)=>row[0]*p+row[1]*q-l[i]);
 close(res.reduce((s,v)=>s+v*v,0),2.857142857e-5,1e-12);
 for(let i=0;i<2;i++)close(A.reduce((s,row,j)=>s+row[i]*res[j],0),0,1e-12);
 assert.ok(Math.abs(q-.07)<.01);
 close(.02*Math.sqrt(6/14),.01309,.00001);close(.02*Math.sqrt(3/14),.00926,.00001);
 const len=R*Math.PI/180/1000;
 close(len*Math.cos(35*Math.PI/180),91.09,.005);
 close(len*.5,55.60,.001);close(Math.cos(35*Math.PI/180)/.5,1.6383,.00001);
 console.log('PASS: episode 4 baseline, intersection geometry, closure, weighted least squares, normal equations, iterative convergence, projection and independent validation.');
}


// Episode 2 depth revision: scale, wave hypotheses, calibrated electric/magnetic constants,
// charge conservation, plane-wave solutions and elastic medium.
{
 const delta=15.75*Math.PI/648000, mars=6e6/delta, ratio=1.881**(2/3), au=mars/(ratio-1);
 close(mars,7.86e10,1e8);close(ratio,1.524,.001);close(au,1.50e11,5e8);
 close(1/15.75,.0635,.0001);
 const lambda=6e-7, slit=1e-4, screen=2;
 close(2*screen*lambda/slit,.024,1e-12);
 for(const [theta,expected] of [[0,1],[30,.75],[60,.25],[90,0]])close(Math.cos(theta*Math.PI/180)**2,expected,1e-12);
 close(Math.cos(Math.PI/4)**4,.25,1e-12);
 const Q=.177e-6*1,C=Q/100,epsilon=C*.001/.2;
 close(C,1.77e-9,1e-15);close(epsilon,8.85e-12,1e-18);
 const B=2.51e-4/(2*.1),mu=B*.5/(1000*.5),L=1000*B*.001/.5;
 close(B,.001255,1e-12);close(mu,1.255e-6,1e-12);close(L,.00251,1e-12);
 close(100*.001*B/.01,.01255,1e-12);
 const current=.177e-6,derivative=current/(epsilon*.2);
 close(epsilon*.2*derivative,current,1e-18);
 const speed=1/Math.sqrt(epsilon*mu),omega=2*Math.PI*1e8,k=omega/speed,E0=2,B0=E0/speed;
 close(speed,3.000588923e8,1e3);
 for(const phase of [.2,1,2]){
  close(k*E0*Math.cos(phase),omega*B0*Math.cos(phase),1e-12);
  close(k*B0*Math.cos(phase),mu*epsilon*omega*E0*Math.cos(phase),1e-12);
 }
 const f=1/(2*Math.PI*Math.sqrt(1e-6*2.53e-12));
 close(f/2,1/(2*Math.PI*Math.sqrt(1e-6*4*2.53e-12)),1e-7);
 close(Math.sqrt(9e16),3e8,1e-7);
 console.log('PASS: expanded episode 2 parallax, diffraction, polarization, electrostatic/magnetic calibration, displacement current and Maxwell plane-wave consistency.');
}


// Episode 3 depth revision: curvature, pendulum dynamics, lunar parallax,
// shell theorem, torsion, density, elastic constitutive relation, refraction.
{
 const Re=110600/(Math.PI/180),Rp=111700/(Math.PI/180),ratio=(Re/Rp)**(1/3);
 close(1-ratio,.003293437,1e-9);
 const a=Rp*ratio,b=a*ratio;
 close(b*b/a,Re,1e-6);close(a*a/b,Rp,1e-6);
 close((200.7/202.2)**2,.9852182374,1e-9);
 const R=111200/(Math.PI/180),baseline=8e6,delta=1.209*Math.PI/180;
 const mid=baseline/(2*Math.tan(delta/2)),offset=Math.sqrt(R**2-(baseline/2)**2),lunar=mid+offset;
 close(lunar,3.84e8,1e5);close(offset,4.96e6,1e4);
 close(4*Math.PI**2*3.84e8/(27.3*86400)**2,.002725,1e-6);
 // Dimensionless shell potential with G=M=a=1; check inside/outside and continuity.
 const phi=r=>-((r+1)-Math.abs(r-1))/(2*r);
 for(const r of [.01,.2,.9,1])close(phi(r),-1,1e-12);
 for(const r of [1,1.1,2,10])close(phi(r),-1/r,1e-12);
 close((phi(2.00001)-phi(1.99999))/.00002,.25,1e-8);
 close(.9*2e-6/.0101,1.782178e-4,1e-10);
 close(.9*4e-6/.0200,1.8e-4,1e-12);
 close(540/200*1000,2700,1e-12);
 close(1000*3/3*1e9,1e12,1e-5);
 const rho=2700,vp=12000/2,vs=12000/3.43,mu=rho*vs**2,K=rho*vp**2-4*mu/3;
 close(Math.sqrt((K+4*mu/3)/rho),vp,1e-9);
 close(Math.sqrt(mu/rho),vs,1e-9);
 const v1=6,v2=8,i=Math.asin(v1/v2),h=6.6*v1/(2*Math.cos(i));
 close(h,29.94,.03);
 close(i*180/Math.PI,48.59,.02);
 for(const x of [180,240,300]){
  const direct=x/v1,refract=2*h/(v1*Math.cos(i))+(x-2*h*Math.tan(i))/v2;
  close(refract,x/v2+6.6,1e-12);assert.ok(refract<direct);
 }
 close(6.6/(1/v1-1/v2),158.4,1e-10);
 console.log('PASS: expanded episode 3 curvature, lunar geometry, shell theorem, torsion calibration, rock density and seismic refraction.');
}


// Episode 4 depth revision: instrument calibration, spherical excess,
// error models, linearization, network adjustment, covariance propagation.
{
 const closeTo=(a,b,tol=1e-10)=>close(a,b,tol);
 const alpha=(10.0012-10)/(10*10);
 closeTo(alpha,1.2e-5,1e-12);closeTo(10*(1+20*alpha),10.0024,1e-10);
 closeTo(1.650-.850+2.100-.900,2);
 const b1=12*3600+8,b2=192*3600+2-180*3600,p1=57*3600+8,p2=237*3600+2-180*3600;
 closeTo((b1-b2)/2,3);closeTo((p1+p2-b1-b2)/2,45*3600);
 const arc=Math.PI/648000,R=111200/(Math.PI/180);
 closeTo(.005/1000/arc,1.031324,.000001);
 closeTo(5e9/R**2/arc,25.406234,.000001);
 closeTo((3*Math.PI/2-Math.PI)*R**2,Math.PI*R**2/2,1);
 const errors1=[-.02,.02,0,.02,-.02],errors2=errors1.map(x=>x/2);
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
 const variance=a=>a.reduce((s,v)=>s+(v-mean(a))**2,0)/(a.length-1);
 closeTo(mean(errors1),0);closeTo(Math.sqrt(variance(errors1)),.02);
 closeTo(Math.sqrt(variance(errors2)),.01);
 closeTo(.02/Math.sqrt(4),.01);
 const obs=[1000.1,1000.14,1000.13],sigma=[.02,.02,.01];
 const weights=sigma.map(s=>1/s**2),best=obs.reduce((s,v,i)=>s+v*weights[i],0)/weights.reduce((s,v)=>s+v,0);
 const negativeLogL=x=>obs.reduce((s,v,i)=>s+(v-x)**2/(2*sigma[i]**2),0);
 assert.ok(negativeLogL(best)<negativeLogL(mean(obs)));
 for(const dx of [-.02,-.001,.001,.02])assert.ok(negativeLogL(best)<negativeLogL(best+dx));
 const u=500,v=-250,p=.03,q=.07,approx=(-v*p+u*q)/(u*u+v*v);
 closeTo(approx,.000136,1e-12);
 closeTo((Math.atan2(v+q,u+p)-Math.atan2(v,u))/arc,approx/arc,.001);
 const B=(300.03-.02)/3,C=(600.06-.01)/3;
 closeTo(2*B-C,-.01);closeTo(-B+2*C,300.03);
 const residual=[B-100.02,C-B-100.03,C-200];
 closeTo(residual[0],-1/60,1e-10);closeTo(residual[1],-1/60,1e-10);closeTo(residual[2],1/60,1e-10);
 const coeffP=[-8,4,2].map(x=>x/14),coeffQ=[5,1,4].map(x=>x/14),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const vx=dot(coeffP,coeffP)*.02**2,vy=dot(coeffQ,coeffQ)*.02**2,cov=dot(coeffP,coeffQ)*.02**2;
 closeTo(vx,6/14*.02**2);closeTo(vy,3/14*.02**2);closeTo(cov,-2/14*.02**2);
 closeTo(cov/Math.sqrt(vx*vy),-2/Math.sqrt(18));
 closeTo(dot(coeffP,[.04,.10,.16]),.028571428571,1e-12);
 closeTo(dot(coeffQ,[.04,.10,.16]),.067142857143,1e-12);
 closeTo(Math.sqrt(vy+.01**2),.0136277029,1e-10);
 console.log('PASS: expanded episode 4 calibration, spherical excess, variance, likelihood, linearization, network adjustment and covariance.');
}


// Episode 2 third revision: independent calibration, identification and model tests.
{
 const arc=Math.PI/648000;
 close(15.75*Math.sin(Math.PI/3),13.6399,.001);
 const times=[[0,0,12],[40,.8,420],[80,1.6,828],[120,.8,436],[160,0,44]];
 const drift=(436-420)/80,c=1.6*1.5e11/(828-12-80*drift);
 close(drift,.2,1e-12);close(c,3e8,1);
 for(const [k,x,y] of times)close(12+k*drift+1.5e11*x/c,y,1e-10);
 const wheelSpeed=2*8000*720*(65-13.1)/2;
 close(wheelSpeed,2.98944e8,1);
 for(const [z,i] of [[0,1],[.25,.5],[.5,0],[.75,.5],[1,1]])close(Math.abs(1-2*z),i,1e-12);
 // Boundary conditions for the mechanical standing-wave model.
 for(const t of [.1,.5,2.3]){
  close(Math.cos(-t)-Math.cos(t),0,1e-12);
  close(-Math.sin(-t)-Math.sin(t),0,1e-12);
 }
 close(9+4+2*Math.sqrt(9*4),25,1e-12);close(9+4-2*Math.sqrt(9*4),1,1e-12);
 close((22-4)/(4*Math.sqrt(9*4)),.75,1e-12);
 const beta=1.5*Math.PI;
 close((Math.sin(beta)/beta)**2,.04503,.00001);
 const d=(82-18)/2,e=(74-26)/2;
 close(Math.hypot(d,e),40,1e-12);close(Math.atan2(e,d)/2*180/Math.PI,18.43495,.00001);
 assert.ok(1/Math.sqrt(2)-(1/.75)/Math.sqrt(2)<0);
 const ratio=(2.38-(-1.82))/(2.99-(-2.61));
 close(ratio,.75,1e-12);close(2.08/2.82,.73759,.00001);close(2.12/2.78,.76259,.00001);
 const slope=(3.74e-9-1.97e-9)/(2000-1000),eps=slope/.2;
 close(eps,8.85e-12,1e-20);close(1.97e-9-slope*1000,.2e-9,1e-18);
 close(slope*500+.2e-9,1.085e-9,1e-18);
 close(Math.sqrt(1.77/1.97),.94788,.0001);
 const fields=[[.01260,.0100],[.00620,.0200],[.00315,.0400]].map(([V,t])=>V*t/.1);
 close(fields.reduce((a,b)=>a+b)/3,.001253333333,1e-12);
 const mu=1.255e-6,I=.1,R=.25,B=r=>mu*I/(2*Math.PI)*(r<=R?r/R**2:1/r);
 close(B(.125),3.994789071606573e-8,1e-16);close(B(.25),7.989578143213146e-8,1e-16);close(B(.5),B(.125),1e-16);
 const slopeLC=(2.61**2-1.49**2)/6e-12;
 close(slopeLC/(Math.PI*3e8)**2,.862e-6,5e-10);
 close(1.49**2/slopeLC-2e-12,.901e-12,5e-16);
 close(Math.sqrt((1.49**2+2.61**2)/2),2.125,.001);
 close(Math.sin(Math.PI/10)/(Math.PI/10),.984,.001);
 close(2/Math.PI,.637,.001);
 const lambda=6e-7,arm=11,alpha=1.2e-5;
 close(2*.15e-6/lambda,.5,1e-12);
 close(2*arm*alpha*.001/lambda,.44,1e-12);
 close(.02*lambda/(2*arm*alpha),4.54545e-5,1e-10);
 close(2.9952e8*Math.sqrt(.02*lambda/(2*arm)),6995,15);
 close((.482+1.31)/2,.896,1e-12);
 close(1.2e-6/1.6e-19,7.5e12,1);
 close((1.2e-6/1.6e-19)/(10e-6/(6.624e-34*7e14)),.34776,1e-5);
 console.log('PASS: episode 2 independent observation and inference, optical calibration, field distribution and model falsification.');
}


// Episode 2 diagram geometry and plotted observations.
{
 const radians=x=>x*Math.PI/180;
 close(Math.hypot(60,60*Math.tan(radians(60))),120,1e-10);
 close(Math.atan2(60*Math.tan(radians(60)),60),radians(60),1e-10);
 // Exact optical path difference, rationalized to avoid subtraction cancellation.
 const d=.0003,L=2,x=.04,r1=Math.hypot(L,x-d/2),r2=Math.hypot(L,x+d/2);
 close(r2-r1,2*d*x/(r1+r2),1e-15);
 close(2*d*x/(r1+r2),d*x/L,2e-9);
 for(const [angle,intensity] of [[0,82],[45,74],[90,18],[135,26]])close(50+32*Math.cos(radians(2*angle))+24*Math.sin(radians(2*angle)),intensity,1e-10);
 const diffract=x=>x===0?1:(Math.sin(Math.PI*x/12)/(Math.PI*x/12))**2;
 for(const x of [-24,-12,12,24])close(diffract(x),0,1e-25);
 close(diffract(18),.045031637,1e-9);
 close(.2+.00177*500,1.085,1e-12);
 close(.2+.00177*2000,3.74,1e-12);
 close(.7653333333333*5+.6894333333333,4.5161,1e-10);
 close(.414*(7-6)+.482,.896,1e-12);
 close(6-.482/.414,4.835748792,1e-9);
 console.log('PASS: episode 2 figure geometry, analytic curve positions and plotted observation consistency.');
}


// Episode 3: independent model checks and plotted Earth geometry.
{
 const R=111200/(Math.PI/180),Re=110600/(Math.PI/180),Rp=111700/(Math.PI/180),k=(Re/Rp)**(1/3);
 close(R/1.002,6358573.535,.01);close(k*Rp,6.379e6,1000);close(k*k*Rp,6.358e6,1000);
 // Numerical quadrature of the pendulum energy integral after sin(theta/2)=sin(theta0/2)sin(u).
 const periodRatio=theta=>{const z=Math.sin(theta/2)**2,n=4000;let sum=0;for(let j=0;j<n;j++){const u=(j+.5)*Math.PI/(2*n);sum+=1/Math.sqrt(1-z*Math.sin(u)**2);}return sum/n;};
 close(periodRatio(1*Math.PI/180),1.000019,1e-6);
 close(periodRatio(20*Math.PI/180),202.2/200.7,.0004);
 close((2*Math.PI/86164)**2*R*.5,.01695,2e-5);
 close(1/8000+.01/1.209,.00840,1e-5);
 const normalizedG=r=>r<=1?r:1/r**2;
 close(normalizedG(0),0,1e-12);close(normalizedG(1),1,1e-12);
 close(normalizedG(2),.25,1e-12);
 close(2*Math.PI*Math.sqrt(1.134/1.8e-4),498.7,.1);
 const d=.23,l=.9;
 close(d**3/((2*l)**2+d**2)**1.5,.00203617778494,1e-13);
 close((540-340)/1,200,1e-12);
 close(9.8*(3*Math.PI/648000)*20000**2/6.68e-11,8.53e14,1e12);
 close(2700*3/(3200-2700),16.2,1e-12);
 close(2700*3/(3400-2700),11.5714,.0001);
 close(Math.sqrt((54+4*32/3)*1e9/2700)/1000,5.98,.01);
 close(Math.sqrt(32e9/2700)/1000,3.44,.01);
 close((24-12)/(4.1-2.1),6,1e-12);close(2.1-12/6,.1,1e-12);
 const i=Math.asin(.75),h=6.6*6/(2*Math.cos(i));
 close(2*h*Math.tan(i),67.9,.05);
 const q=Math.cos(57*Math.PI/180)**3;
 close((5495.2-(1-q)*4200)/q,1.22e4,100);
 close((5495.2-(1-q)*4600)/q,1.01e4,100);
 console.log('PASS: Earth independent model checks, oscillation, calibration, density sensitivity and travel-time geometry.');
}


// Episode 4: independent calibration, model tests, coordinate sensitivity and precision.
{
 // Check the two endpoints of the horizontal angle against the actual sight lines.
 const surveyPage=readFileSync(new URL('../episode-04.html',import.meta.url),'utf8');
 const instrument=surveyPage.match(/<article id="C">[\s\S]*?<\/figure>/)[0];
 const rays=[...instrument.matchAll(/d="M335 131L([\d.]+) ([\d.]+)" class="diagram-(?:blue|ochre)"/g)];
 assert.equal(rays.length,2);
 const sweep=instrument.match(/M([\d.]+) ([\d.]+)A41 41 0 0 0 ([\d.]+) ([\d.]+)/);
 const angle=(x,y)=>Math.atan2(131-y,x-335)*180/Math.PI;
 for(let i=0;i<2;i++){
  const sight=angle(rays[i][1],rays[i][2]);
  close(sight,[12,57][i],.001);
  close(angle(sweep[1+2*i],sweep[2+2*i]),sight,.002);
 }
 // K(3): perturb the minimizer and verify the increment from the three raw residuals.
 const objective=(x,y)=>(-x+y-.04)**2+(x+y-.10)**2+(x+2*y-.16)**2;
 const east=20/700,north=47/700;
 for(const [h,k] of [[0,0],[.01,0],[0,-.02],[-.02,.01],[.005,-.007]]){
  close(objective(east+h,north+k)-objective(east,north),2*h*h+2*k*k+(h+2*k)**2,1e-15);
 }
 const R=6371000,L=1000.118,arc=Math.PI/648000;
 close((.804-.8)/(10-50),-.0001,1e-12);
 close(L*R/(R+500),1000.039519107,1e-5);
 close(9/(90*3600)*45*3600,4.5,1e-12);
 const northShift=a=>L/2*(Math.tan(a*Math.PI/180+arc)-Math.tan(a*Math.PI/180));
 close(northShift(45),.00485,1e-5);close(northShift(89),7.96,.01);
 const area=R*R*arc;close(area,1.968e8,5e4);close(Math.sqrt(2*area)/1000,19.8,.1);
 close((1000.118-1000.018)/1000.018,1e-4,1e-8);
 close(Math.sqrt(.02**2/4+.01**2),.0141421356237,1e-12);
 const sq=x=>2*x*x+(x-3)**2,abs=x=>2*Math.abs(x)+Math.abs(x-3);
 for(const x of [-1,0,.5,1,2,3,4]){assert.ok(sq(x)>=sq(1));assert.ok(abs(x)>=abs(0));}
 close((.02**2+.02**2+16*.01**2)/36,1/15000,1e-12);
 close((.02**2+.02**2+.01**2)/9,.0001,1e-12);
 const u=500,v=-250,p=.03,q=.07;
 close(Math.atan((u*q-v*p)/(u*u+v*v+u*p+v*q)),Math.atan2(v+q,u+p)-Math.atan2(v,u),1e-12);
 const wp=(3*.10-.5*.22)/6.5,wq=(2.25*.22-.5*.10)/6.5;
 close(wp,.0292307692308,1e-12);close(wq,.0684615384615,1e-12);
 close(2.25*wp+.5*wq,.10,1e-12);close(.5*wp+3*wq,.22,1e-12);
 const A=[[-1,1,0],[0,-1,1],[-1,0,1]];
 for(const row of A)close(row.reduce((a,b)=>a+b,0),0,1e-12);
 const err=k=>(.94/14)*(2/9)**k;
 assert.ok(err(5)>1e-5&&err(6)<=1e-5);
 const S=[[6,-2],[-2,3]].map(row=>row.map(x=>x*.02**2/14));
 for(const [vec,eig] of [[[2,-1],.0002],[[1,2],.0004*2/14]]){
  const av=S.map(row=>row.reduce((sum,x,i)=>sum+x*vec[i],0));
  av.forEach((x,i)=>close(x,eig*vec[i],1e-12));
 }
 close(Math.cos(35*Math.PI/180)/Math.cos(Math.PI/3),1.63830408858,1e-11);
 close((.1-.94/14)/Math.sqrt(.02**2*3/14+.01**2),2.411,.005);
 console.log('PASS: survey independent model checks, exact direction difference, weighted network, datum, convergence, principal variances and projection.');
}

// Episode 5: raw observations, independent calibration and predicted mechanics.
{
 const g=9.8, k=.1*g/.01;
 close(Math.hypot(3,4),5,1e-12);
 close(Math.atan2(4,3)*180/Math.PI,53.130102354,1e-8);
 close(k,98,1e-10);close(k*.015,1.47,1e-12);close(k*.0004,.0392,1e-12);
 const xs=[0,.050,.201,.449,.800],vs=xs.slice(1).map((x,i)=>(x-xs[i])/.5);
 const as=vs.slice(1).map((v,i)=>(v-vs[i])/.5);
 as.forEach((a,i)=>close(a,[.404,.388,.412][i],1e-12));close(2*xs[4]/4,.4,1e-12);
 [.196,.784,1.764].forEach((s,i)=>close(2*s/(.2*(i+1))**2,g,1e-12));
 close((1.46-.48)/(.15-.05),g,1e-12);close((1.05-.35)/(.15-.05),7,1e-12);
 const rows=[[.02,.029,.116,.261],[.04,.059,.235,.530],[.06,.089,.355,.798]];
 for(const [d,s1,s2,s3] of rows){close(s1,s2/4,.0005+1e-12);close(s3,s2*2.25,.002);close(2*s2,(g*d-.006)/.82,.002);}
 const slope=g*(.06-.02)/(2*(.355-.116)),offset=.02*g-slope*2*.116;
 close(slope,.820,.001);close(offset,.006,.001);
 const I=.04*.05**2/2,meq=I/.05**2;
 close(I,5e-5,1e-12);close(meq,.020,1e-12);
 for(const [M,s] of [[.4,.460],[.8,.235],[1.2,.158],[.6,.232]]){const dm=M===.6?.03:.04;close(s,(g*dm-.006)/(2*(M+meq)),.001);}
 const samples=[0,400,600,400,0],imp=samples.slice(1).reduce((sum,F,i)=>sum+(F+samples[i])*.00025/2,0);
 close(imp,.350,1e-12);close(.1*(-1.5-2),-imp,1e-12);close(imp/.001,350,1e-10);
 close(Math.sqrt(2*g*.05),.02/.0202,.001);close(Math.sqrt(2*g*.0125),.02/.0404,.001);
 close(.2*Math.sqrt(2*g*.05),.4*Math.sqrt(2*g*.0125),1e-12);
 for(const [u1,u2,v1,v2,loss] of [[1.5,0,.5,2,0],[1.5,0,1,1,.075],[1,-2,0,0,.3]]){
  close(.2*u1+.1*u2,.2*v1+.1*v2,1e-12);
  close((.2*(u1*u1-v1*v1)+.1*(u2*u2-v2*v2))/2,loss,1e-12);
  if(v1===v2)close(.2*.1/(2*(.2+.1))*(u1-u2)**2,loss,1e-12);
 }
 const work=.4*2/2;close(work,.4,1e-12);close(Math.sqrt(2*work/.2),2,1e-12);close(work-.2*1.98**2/2,.00796,1e-12);
 close(.98/.96,1.020833333,1e-9);assert.ok(.98-.02<=.96+.02);
 // Episode 5 research-chain calibration checks, including the raw data in the page.
 const html5=readFileSync(new URL('../episode-05.html',import.meta.url),'utf8');
 const article5=id=>html5.match(new RegExp('<article id="'+id+'">[\\s\\S]*?</article>'))?.[0]||'';
 assert.ok(article5('C').includes('1000.0\\,\\mathrm s')&&article5('C').includes('1002.0\\,\\mathrm s'));
 close((1000/1002)**2,0.99601196808,1e-10);
 const low=.000600*g,high=.000620*g,mid=(low+high)/2;
 close(low,.00588,1e-12);close(high,.006076,1e-12);close(mid,.005978,1e-12);
 assert.ok(low<.006 && .006<high);
 for(const [dm,mm] of [[.02,[29,116,261]],[.04,[59,235,530]],[.06,[89,355,798]]]){
   [.5,1,1.5].forEach((seconds,i)=>assert.equal(Math.round(500*(dm*g-.006)*seconds**2/(.8+meq)),mm[i]));
 }
 for(const [height,observed] of [[.05,.0202],[.0125,.0404]]){
   let duration=0;
   for(let n=0;n<1000;n++){
     const s=.00002*(n+.5);
     duration+=.00002/Math.sqrt(2*g*(height-.5*(1-Math.cos(2*s))));
   }
   assert.ok(Math.abs(duration-observed)<.0003);
 }
 close((high-low)/2,.000098,1e-12);
 close((.03*g-mid)/(.600+meq)/2,.23227580645,1e-10);
 assert.ok(article5('F').includes('<td>0.600</td><td>次第に遅くなる</td>'));
 assert.ok(article5('F').includes('<td>0.620</td><td>次第に速くなる</td>'));
 close(k*.006,.588,1e-12);close(k*.008,.784,1e-12);
 close(Math.hypot(k*.006,k*.008),.980,1e-12);
 const tableRows=[['東だけ','6.0','—','0.368','0.000'],['北だけ','—','8.0','0.000','0.489'],['両方','6.0','8.0','0.367','0.491']];
 for(const row of tableRows)assert.ok(article5('K').includes('<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>'));
 close(2*(.367-.368),-.002,1e-12);close(2*(.491-.489),.004,1e-12);
 const bounds=x=>[2*(x-.001)/1.01**2,2*(x+.001)/.99**2];
 for(const [x,y] of [[.368,.367],[.489,.491]]){
  const [a,b]=bounds(x),[c,d]=bounds(y);assert.ok(Math.max(a,c)<=Math.min(b,d));
 }
 console.log('PASS: episode 5 clock rate, independent friction bracket and vector superposition measurement.');
 console.log('PASS: mechanics static calibration, kinematics, Atwood model, holdout prediction, impulse, pendulum, collisions, energy and error intervals.');
}

 
// Episode 6: independent thermal unit, raw observations and corrections.
{
 const t=x=>(x-12)/2;
 close(t((52.02+52.06+52.04)/3),20.02,1e-10);
 close(t(52.06)-t(52.02),.02,1e-10);
 const w=(160*(60-36)-200*(36-20))/(36-20);
 close(w,40,1e-12);close((100*80+240*20)/340,37.6470588235,1e-9);
 close((100+w)*(27.5-20)/(200*(80-27.5)),.1,1e-12);
 close(((100+w)*(40-25)-20*25)/20,80,1e-12);
 const b=(127.45-100)/75;close(b,.366,1e-12);close(-100/b,-273.224043716,1e-9);
 close((50+100/b)/(100/b),1.183,1e-12);
 close(2500*(2.10+2.10+2.00),15500,1e-9);
 const loss=.2*1.5**2/2-.3/2;close(loss,.075,1e-12);
 close(loss/4.2/30,.000595238095238,1e-12);
 const work=2*5*9.8*1.2;close(work,117.6,1e-12);
 for(const [n,dt,j] of [[10,.61,4.38152],[20,1.22,4.38152],[30,1.815,4.41773]])close(n*work/(440*dt),j,1e-5);
 close(6*2*200/(440*1.29),4.22833,1e-5);
 close((20*work-48)/(440*(1.22+.03)),4.189090909,1e-9);
 close(5/9/200,.002777777778,1e-12);close(5/9/(20*9.829),.002826,1e-6);
 close(.0056/1.25,.00448,1e-12);
 close(772.692*1.355818/(453.59237*5/9),4.15733,1e-5);
 close(400-150,250,1e-12);close(800-500,300,1e-12);
 // Episode 6 research chain: start from the published raw observations.
 const html6=readFileSync(new URL('../episode-06.html',import.meta.url),'utf8');
 const chapter6=id=>html6.split('<article id="'+id+'">')[1].split('</article>')[0];
 const h6=chapter6('H');
 const rawRows=[...h6.matchAll(/<tr><td>(羽根車|電気)<\/td><td>(\d+|—)<\/td><td>([\d.]+)<\/td><\/tr>/g)];
 assert.equal(rawRows.length,4);
 const degreesPerDivision=(30-20)/(210-10);
 close(degreesPerDivision,.05,1e-12);
 const rawDeltas=rawRows.map(m=>+m[3]*degreesPerDivision);
 [.61,1.22,1.815,1.29].forEach((v,i)=>close(rawDeltas[i],v,1e-12));
 close(loss/4.2/30/.5,.001190476190476,1e-12);
 const pressureDifference=b*.0028;
 close(pressureDifference,.0010248,1e-12);
 assert.ok(pressureDifference<.01);
 close(.01/b,.02732240437,1e-10);
 const measuredPulleyLoss=20*2*1.00*1.20;
 close(measuredPulleyLoss,48,1e-12);close(300*.100,30,1e-12);
 assert.ok(chapter6('I').includes('1.00\\,\\mathrm N'));
 const correctedDt=rawDeltas[1]+.60*degreesPerDivision;
 close(correctedDt,1.25,1e-12);
 const jMin=(20*work-measuredPulleyLoss)/(440*(correctedDt+.0056));
 const jMax=(20*work-measuredPulleyLoss)/(440*(correctedDt-.0056));
 close(jMin,4.17040748356,1e-10);close(jMax,4.20794249145,1e-10);
 const balance=[418-100.5*jMax,422-99.5*jMin];
 close(balance[0],-4.89822039099,1e-10);close(balance[1],7.04445538533,1e-10);
 assert.ok(balance[0]<0&&balance[1]>0);
 for(const token of ['0.0500','12.20','24.40','36.30','25.80'])assert.ok(h6.includes(token));
 for(const token of ['4.1704','4.2079','0.0010'])assert.ok(chapter6('I').includes(token));
 for(const token of ['-4.90','7.04'])assert.ok(chapter6('K').includes(token));
 console.log('PASS: episode 6 published raw scale readings, collision detectability, independent pressure sensitivity, corrected work-equivalent bounds and holdout cycle residual.');
 console.log('PASS: heat independent unit, calibration, latent heat, extrapolation, friction, collision, Joule corrections, historical unit conversion and first-law balance.');
}

// Episode 7: independent heat balances, reversible-cycle geometry and statistical entropy.
{
 const T=(360+300)/2, hot=120*(360-T), cold=120*(T-300);
 close(T,330,1e-12);close(hot,cold,1e-12);close(hot,3600,1e-12);
 close(125*9.8*3,3675,1e-9);close(9600-5900-3675,25,1e-9);
 close(3675/9600,.3828125,1e-12);
 const nR=8, cv=1.5*nR, th=600, tc=300, gamma=5/3;
 close(cv*50,600,1e-12);close((cv+nR)*50,1000,1e-12);
 close(400/2**(gamma-1),251.9842,1e-3);
 const v1=1,v2=2,v3=v2*(th/tc)**(1/(gamma-1)),v4=v3/2;
 close(th*v2**(gamma-1),tc*v3**(gamma-1),1e-9);close(th*v1**(gamma-1),tc*v4**(gamma-1),1e-9);
 const qh=nR*th*Math.log(v2/v1),qc=nR*tc*Math.log(v3/v4);
 const integrate=(a,b,f)=>{let sum=0;for(let i=0;i<10000;i++)sum+=f(a+(b-a)*(i+.5)/10000)*(b-a)/10000;return sum};
 const cycle=integrate(v1,v2,v=>nR*th/v)+integrate(v2,v3,v=>nR*th*v2**(gamma-1)/v**gamma)+integrate(v3,v4,v=>nR*tc/v)+integrate(v4,v1,v=>nR*th*v1**(gamma-1)/v**gamma);
 close(cycle,qh-qc,1e-3);close((qh-qc)/qh,.5,1e-12);close(qh/th-qc/tc,0,1e-12);
 close(600/.5-1000,600-400,1e-12);close((540+30+180)/180,25/6,1e-12);close(270/(300-270),9,1e-12);
 close(120*(Math.log(330/360)+Math.log(330/300)),120*Math.log(330**2/(360*300)),1e-10);
 close(120*Math.log(330**2/(360*300)),.99586,.001);close(nR*Math.log(2),5.54518,.00001);close(546/273-546/300,.18,1e-12);
 const counts=[0,0,0,0,0];for(let i=0;i<16;i++)counts[i.toString(2).replace(/0/g,'').length]++;
 assert.deepEqual(counts,[1,4,6,4,1]);close(Math.log(256/70),1.2967,.001);close(2**10,1024,1e-12);
 console.log('PASS: episode 7 heat transfer, measured work, Carnot integral, refrigerator, entropy and configuration counts.');
}

{
 // Episode 8: independent numerical checks; synthetic data, not historical originals.
 close(Math.sqrt(3*1e5/1.16),508.5476277,.001);
 const f=.55*1.2/1000, ell=70e-9, d=6*Math.SQRT2*f*ell;
 const c=1/(Math.SQRT2*Math.PI*d*d*ell);
 close(d,3.920199995e-10,1e-18);
 close(c*.0288/1.2,5.021481692e23,1e15);
 close((9e-7/900)/.5,2e-9,1e-17);
 close(1+Math.sqrt(2)+2+Math.sqrt(5),6.65028154,1e-7);
 const steps=[-1,1];let ss=0;for(const x of steps)for(const y of steps)ss+=(x+y)**2/4;close(ss,2,1e-12);
 // Rebuild the free path and number density from plate measurements.
 const gasViscosity=7e-4/.1/(.5/.001);
 const rmsSpeed=Math.sqrt(3e5/1.2);
 const freePath=3*gasViscosity/(1.2*rmsSpeed);
 close(gasViscosity,1.4e-5,1e-15);
 close(rmsSpeed,500,1e-12);
 close(freePath,70e-9,1e-18);
 const numberAt=(packing,b)=>{
   const path=gasViscosity/(b*1.2*rmsSpeed);
   const diameter=6*Math.SQRT2*packing*1.2/1000*path;
   return .0288/1.2/(Math.SQRT2*Math.PI*diameter**2*path);
 };
 const baseline=numberAt(.55,1/3);
 close(baseline,5.021481692e23,1e15);
 close(numberAt(.605,1/3)/baseline,1/1.21,1e-12);
 close(numberAt(.55,1.1/3)/baseline,1.331,1e-12);
 const pixel=20/200,frame=10/50;
 close(20*frame,4,1e-12);
 close(10*pixel,1,1e-12);
 const D=172*pixel**2*1e-12/(4*5*frame);close(8.31*293/(6*Math.PI*1e-3*.5e-6*D),6.007988063e23,1e15);
 const mass=4*Math.PI/3*(.5e-6)**3*100;
 close(8.31*293*Math.log(250/92)/(mass*9.81*8e-6),5.9233678465e23,1e15);
 close(8.31*293*Math.log(92/34)/(mass*9.81*8e-6),5.898219125e23,1e15);
 close(965/(2*.3175/63.5)/1.6e-19,6.03125e23,1e15);
 close(8*.0281/(2330*(.543e-9)**3),6.026163312e23,1e15);
 close(Math.asin(.154/(2*.543/Math.sqrt(8)))*180/Math.PI,23.65,.1);
 close(Math.exp(-2),.13533528,1e-8);
 // H(4): eliminate kBT via Stokes–Einstein instead of substituting rounded NA.
 const ratio=Math.exp(-mass*9.81*8e-6/(6*Math.PI*1e-3*.5e-6*D));
 close(250*ratio,90.69547,1e-5);
 assert.ok(250.5*ratio<91.5);
 close(249.5*ratio,90.51408,1e-5);
 close(250.5*ratio,90.87686,1e-5);
 // J(3): constant current despite a factor of two in local prefactor.
 const gapNm=Math.log(2)/20;
 close(gapNm,.03465736,1e-8);
 close(2*Math.exp(-20*gapNm),1,1e-12);
 const scaleError=1.02;
 const shiftedRadius=.5e-6*scaleError;
 const shiftedD=172*(pixel*scaleError)**2*1e-12/(4*5*frame);
 const ratioG=(.5e-6*D)/(shiftedRadius*shiftedD);
 const ratioH=mass/(4*Math.PI/3*shiftedRadius**3*100);
 close(ratioG,.94232233,1e-8);
 close(ratioG,ratioH,1e-12);
 console.log("episode-08 molecular estimates OK");
}

// Episode 5 teaching audit: independently check bounds and actual vector geometry.
{
 const g=9.80,html=readFileSync(new URL('../episode-05.html',import.meta.url),'utf8');
 const svg=label=>html.match(new RegExp('<svg[^>]*aria-label="'+label+'[^"]*"[^>]*>([\\s\\S]*?)</svg>'))?.[1];
 const pathList=label=>[...svg(label).matchAll(/<path d="([^"]+)" class="diagram-(blue|ochre)"\/>/g)].map(m=>m[1]);
 const paths=pathList('図A-1');
 const east=paths[0].match(/^M(\d+) (\d+)H(\d+)/).slice(1).map(Number);
 const north=paths[1].match(/^M(\d+) (\d+)V(\d+)/).slice(1).map(Number);
 const balance=paths[2].match(/^M(\d+) (\d+)L(\d+) (\d+)/).slice(1).map(Number);
 close((east[2]-east[0])/3,(north[1]-north[2])/4,1e-12);
 close(east[2]-east[0]+balance[2]-balance[0],0,1e-12);
 close(north[2]-north[1]+balance[3]-balance[1],0,1e-12);
 const tri=pathList('図A-2');
 const h=tri[0].match(/^M(\d+) (\d+)H(\d+)/).slice(1).map(Number);
 const v=tri[1].match(/^M(\d+) (\d+)V(\d+)/).slice(1).map(Number);
 const diag=tri[2].match(/^M(\d+) (\d+)L(\d+) (\d+)/).slice(1).map(Number);
 close((h[2]-h[0])/3,(v[1]-v[2])/4,1e-12);
 close(Math.hypot(diag[2]-diag[0],diag[3]-diag[1])/5,(h[2]-h[0])/3,1e-12);
 assert.deepEqual([h[2],h[1]],[v[0],v[1]]);assert.deepEqual([diag[0],diag[1]],[h[0],h[1]]);assert.deepEqual([diag[2],diag[3]],[v[0],v[2]]);
 // Compare the actual fit-line endpoints with the plotted endpoint coordinates.
 const d=svg('図D-2'),pts=[...d.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"[^>]*class="point"\/>/g)].map(m=>m.slice(1,3).map(Number));
 const fits=pathList('図D-2').map(p=>p.match(/^M([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+)/).slice(1).map(Number));
 assert.deepEqual(fits,[ [...pts[0],...pts[2]], [...pts[3],...pts[5]] ]);
 // Midpoint integration of uniform annuli, independently of the closed form.
 const R=.05,mp=.04,n=10000,dr=R/n;let I=0;
 for(let i=0;i<n;i++){const r=(i+.5)*dr,dm=mp*((i+1)**2-i**2)/n**2;I+=r*r*dm;}
 close(I,mp*R*R/2,1e-12);
 const prediction=(.03*g-.006)/(.6+I/R**2);
 close(prediction/2,.2322580645,1e-9);
 const k0Max=.2*.01**2/2;close(k0Max,.00001,1e-15);
 assert.ok(k0Max<(.4-.2*1.98**2/2)/100);
 close(.05-.049,.001,1e-12);close((.05-.049)/.05,.02,1e-12);
 const lower=.96/.98,upper=1.00/.94;assert.ok(lower<=1&&upper>=1);
 close((.5/.49)**2-1,.04123281966,1e-8);
 close((.5/.51)**2-1,-.03883121876,1e-8);
 console.log('PASS: episode 5 audited SVG scale and fitted endpoints, annular quadrature, launch bound, pendulum loss and uncertainty bounds.');
}


// Episode 7 audit: validate the rendered cycle data, not just the analytic work.
{
 const html=readFileSync(new URL('../episode-07.html',import.meta.url),'utf8');
 const svg=html.match(/<svg[^>]*aria-label="図D-1[^"]*"[^>]*>([\s\S]*?)<\/svg>/)[1];
 const curves=[...svg.matchAll(/<path d="([^"]+)" class="diagram-(blue|ochre)"\/>/g)].map(m=>[...m[1].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(m=>[(+m[1]-65)/58,(265-+m[2])/220]));
 assert.equal(curves.length,4);
 const invariant=[1,2**(2/3),.5,1];
 curves.forEach((curve,i)=>{
   assert.ok(curve.length>=20);
   const next=curves[(i+1)%4];
   assert.deepEqual(curve.at(-1),next[0]);
   for(const [v,p] of curve)close(i%2===0?p*v:p*v**(5/3),invariant[i],.0005);
 });
 close(curves[0][0][0],1,1e-8);close(curves[1][0][0],2,1e-8);
 close(curves[2][0][0],2*2**1.5,.0001);close(curves[3][0][0],2**1.5,.0001);
 const measured=[710/180,730/180],predicted=750/180;
 assert.ok(measured[1]<predicted);close(720/180,4,1e-12);close((measured[1]-measured[0])/2,1/18,1e-12);
 console.log('PASS: episode 7 audited cycle SVG continuity, four invariants and predicted/measured COP interval.');
}


// Episode 8 audit: compare the actual SVG geometry with the numerical data.
{
 const html=readFileSync(new URL('../episode-08.html',import.meta.url),'utf8');
 const svg=id=>html.match(new RegExp('<svg[^>]*aria-label="図'+id+'[^"]*"[^>]*>([\\s\\S]*?)</svg>'))[1];
 const pts=id=>[...svg(id).matchAll(/<circle[^>]*cx="([\d.]+)" cy="([\d.]+)"[^>]*>/g)].map(m=>m.slice(1).map(Number));
 assert.deepEqual(pts('E-2').map(([x,y])=>[(x-155)/70,(123-y)/70]),[[0,0],[1,0],[0,1],[2,1],[1,-1]]);
 const gp=pts('G-2');assert.equal(gp.length,3);gp.forEach(([x,y],i)=>{const [t,msd]=[[1,1.72],[2,3.44],[4,6.88]][i];close((x-65)/80,t,1e-9);close((205-y)*1.72/40,msd,1e-9);});
 const hp=pts('H-2');assert.equal(hp.length,3);hp.forEach(([x,y],i)=>{close((x-65)/20,i*8,1e-9);close(Math.exp(3+(205-y)/63),[250,92,34][i],.03);});
 const ip=pts('I-2');assert.equal(ip.length,5);ip.forEach(([x],i)=>close(5+(x-189)/172,[5.021481692,6.007988063,5.910793486,6.03125,6.026163312][i],.00005));
 const rings=[...svg('K-1').matchAll(/points="([^"]+)"/g)].map(m=>m[1].split(' ').slice(0,-1).map(p=>p.split(',').map(v=>Math.round(Number(v)*10)/10).join(',')));
 assert.equal(rings.length,5);assert.equal(new Set(rings.flat()).size,22);rings.slice(1).forEach((r,i)=>assert.equal(r.filter(v=>rings[i].includes(v)).length,2));
 console.log('PASS: episode 8 actual SVG coordinates, MSD, sedimentation log plot, five estimates and pentacene connectivity.');
}

// Episode 2: check the actual drawing paths as well as the model calculations.
{
 const html=readFileSync(new URL('../episode-02.html',import.meta.url),'utf8');
 const figure=id=>{
   const start=html.indexOf('aria-label="図'+id+'　');
   assert.ok(start>=0,'missing figure '+id);
   return html.slice(start,html.indexOf('</svg>',start));
 };
 const capture=(source,re)=>{
   const found=source.match(re);
   assert.ok(found,'unrecognized optics geometry '+re);
   return found.slice(1).map(Number);
 };
 // The left face of the Gaussian box lies inside the plate, its right face in air.
 const capacitor=figure('J1');
 const [left,inner,opposite]=capture(capacitor,/M(\d+) \d+H(\d+)V\d+H\d+Z M(\d+)/);
 const [box,width]=capture(capacitor,/<rect x="(\d+)" y="\d+" width="(\d+)"[^>]*class="opt-surface"/);
 assert.ok(left<box && box<inner && inner<box+width && box+width<opposite);
 // Each active conductor fits inside a circular cross section. Leads are off the balance.
 const activeLength=.0200, area=.00100;
 assert.ok(activeLength<2*Math.sqrt(area/Math.PI));
 const field=2.51e-4/(5*activeLength*2);
 close(field,.001255,1e-14);
 for(const span of [.125,.250,.500]){
   const turns=1000*span/.5;
   close(field*span/(turns*.500),1.255e-6,1e-16);
 }
 // A closepath after several movetos would return to the RIGHT capacitor terminal.
 const [x,y,xLeft,xRight,xReturn,yReturn]=capture(figure('N1'),
   /M(\d+) (\d+)H(\d+)M\d+ \d+V\d+M\d+ \d+V\d+M(\d+) \d+H[^"]+H(\d+)V(\d+)"/);
 assert.ok(xLeft<xRight);
 assert.deepEqual([xReturn,yReturn],[x,y],'LC wire must return to the left terminal');
 const [x1,y1,x2,y2,x3,y3,x4,y4]=capture(figure('O1'),
   /M(\d+) (\d+)L(\d+) (\d+)L(\d+) (\d+)L(\d+) (\d+)Z" class="opt-surface"/);
 assert.ok(x1===x2 && x2<x3 && x3===x4 && y1<y2 && y4<y3,'non-crossing shear element');
 close(y2-y1,y3-y4,1e-10);
 const tube=figure('Q1');
 const [cathode,top,bottom]=capture(tube,/M(\d+) (\d+)V(\d+) M\d+ \d+V\d+/);
 const beams=[...tube.matchAll(/M(\d+) (\d+)L(\d+) (\d+)" class="diagram-blue"/g)];
 assert.equal(beams.length,2);
 for(const [,sx,,ex,ey] of beams)assert.ok(+sx>+ex && +ex>=cathode && +ex-cathode<10 && +ey>top && +ey<bottom);
 // Find the intercept by extrapolating the measured voltage, without rounding W.
 const threshold=6-.482*2/(1.31-.482);
 assert.equal(threshold.toFixed(2),'4.84');
 assert.ok(html.includes('f_0=W/h\\simeq'+threshold.toFixed(2)+'\\times10^{14}'));
 console.log('PASS: episode 2 Gaussian box, probe lengths, LC return, shear element, incident rays and threshold.');
}

// Episode 3: geometric meaning of dimension lines and interfaces in the published SVGs.
{
 const page=readFileSync(new URL('../episode-03.html',import.meta.url),'utf8');
 function diagram(id){
   const start=page.indexOf('aria-label="図'+id+'　');
   assert.ok(start>=0,'missing figure '+id);
   return page.slice(start,page.indexOf('</svg>',start));
 }
 function values(svg,re){
   const m=svg.match(re);
   assert.ok(m,'unrecognized Earth figure geometry '+re);
   return m.slice(1).map(Number);
 }
 const d=diagram('D1');
 const [px,py,bx,by]=[...d.matchAll(/<circle cx="(\d+)" cy="(\d+)"/g)].slice(0,2).flatMap(m=>m.slice(1).map(Number));
 const [x,y,u,v]=values(d,/M(\d+) (\d+)L(\d+) (\d+)" class="axis" marker-start=/);
 assert.deepEqual([u-x,v-y],[bx-px,by-py],'measure the string, not its projection');
 const e=diagram('E1');
 const [ox,oy,radius]=values(e,/<circle cx="(\d+)" cy="(\d+)" r="(\d+)"/);
 const [ax,ay,cx,cy]=values(e,/M(\d+) (\d+)L(\d+) (\d+)" class="diagram-ochre"/);
 const [hx,hy,mx,my]=values(e,/M(\d+) (\d+)L(\d+) (\d+)" class="dash"\s*\/><circle/);
 assert.deepEqual([hx,hy],[(ax+cx)/2,(ay+cy)/2]);
 assert.ok(ox<hx && hx<mx && oy===hy && hy===my,'geocentre, midpoint and Moon must be collinear');
 close(Math.hypot(ax-ox,ay-oy),radius,.25);
 assert.ok(e.includes('M'+ox+' '+oy+'L'+ax+' '+ay+'" class="axis"'),'radius OA');
 const [rock,average]=[...diagram('J2').matchAll(/<rect [^>]*height="([\d.]+)"/g)].map(m=>Number(m[1]));
 close(average/rock,5500/2700,1e-5);
 const l=diagram('L1');
 const [airy,pratt]=values(l,/M16 (\d+)L218 \d+ M242 (\d+)L444 \d+/);
 const [rootBottom]=values(l,/H153L117 (\d+)L81/);
 const [columnBottom]=values(l,/L379 92V(\d+)H307Z/);
 assert.ok(airy>rootBottom && pratt===columnBottom,'separate Airy and Pratt reference levels');
 const [centreY,coreRadius]=values(diagram('P1'),/<circle cx="\d+" cy="(\d+)" r="([\d.]+)" class="opt-surface"/);
 const [chordY]=values(diagram('P1'),/M[\d.]+ ([\d.]+)L[\d.]+ [\d.]+" class="diagram-blue"/);
 close(centreY-chordY,coreRadius,1e-9);
 console.log('PASS: episode 3 string, lunar baseline, density scale, compensation depths and tangent ray.');
}

// Episode 3: compare measurement uncertainty with the effect being tested.
{
 const source=readFileSync(new URL('../episode-03.html',import.meta.url),'utf8');
 const section=id=>source.split('<article id="'+id+'">')[1].split('</article>')[0];
 const R=111.2*180/Math.PI;
 const d=4000/Math.tan(1.209*Math.PI/360);
 const r=d+Math.sqrt(R**2-4000**2);
 const angleError=d/r*.01/1.209;
 close(angleError,.00816,.00001);
 close(3*angleError,.0245,.0001);
 assert.ok(3*angleError>1/82);
 const bias=111.2*648000/(3597*Math.PI)-R;
 close(bias,5.314,.001);
 assert.ok(bias<(111.7-110.6)*180/Math.PI);
 assert.ok(section('G').includes('2.45')&&section('K').includes('5.31'));

 // Read the actual observations, including the near point where the
 // refracted phase exists but loses the race against the direct wave.
 const plateau=section('O').split('<caption>台地上のP波の初動</caption>')[1].split('</table>')[0];
 const rows=Array.from(plateau.matchAll(/<tr><td>([\d.]+)<\/td><td>([\d.]+)<\/td><\/tr>/g),m=>[+m[1],+m[2]]);
 assert.deepEqual(rows.map(([x])=>x),[240,300,360]);
 const v=6,w=8,cos=Math.sqrt(1-(v/w)**2),tol=.05;
 const early=rows.filter(([x,t])=>t+tol<x/v);
 assert.deepEqual(early.map(([x])=>x),[300,360]);
 const intercepts=early.map(([x,t])=>t-x/w);
 for(const c of intercepts)close(c,10.25,1e-9);
 const c=intercepts[0],depth=c*v/(2*cos),err=tol*v/(2*cos);
 const critical=2*depth*v/(w*cos),cross=c/(1/v-1/w);
 close(depth,46.49,.001);close(err,.23,.004);
 close(critical,105.43,.002);close(cross,246,1e-9);
 // Independent ray-length calculation for every row.
 for(const [x,t] of rows){
  const head=2*depth/(cos*v)+(x-critical)/w;
  assert.ok(x>=critical);
  close(Math.min(x/v,head),t,1e-9);
 }
 const candidates=[33,...[3200,3300,3400].map(rho=>33+2700*3/(rho-2700))];
 assert.deepEqual(candidates.filter(h=>Math.abs(h-depth)<=err),[46.5]);
 for(const result of ['46.49','105.4','246','46.26〜46.72','44.6'])assert.ok(section('O').includes(result),result);
 console.log('PASS: episode 3 parallax precision, vertical deflection, first arrivals and mountain compensation tests.');
}

// Episode 4: repeat the same sighting, adjust the baseline, and check
// the projected easting against a held-out observation.
{
 const html=readFileSync(new URL('../episode-04.html',import.meta.url),'utf8');
 const part=id=>html.split('<article id="'+id+'">')[1].split('</article>')[0];
 const arc=Math.PI/648000,base=Math.sqrt(1000.120**2-2**2);
 const y=(L,delta)=>L/2*Math.tan(Math.PI/4+delta*arc);
 const cold=Math.sqrt(1000**2-2**2);
 close(1000*(y(base,4.5)-y(base,0)),21.82,.01);
 close(1000*(y(cold,4.5)-y(base,0)),-38.18,.01);
 // Check that the three pairs of sides in E cover all eight regions.
 const signs=Array.from(part('E').matchAll(/<td>([＋−]{3})<\/td>/g),m=>m[1]);
 assert.equal(new Set(signs).size,8);
 assert.equal(signs.length,8);
 for(let i=0;i<8;i+=2){
  assert.equal(signs[i].split('−').length,i===0?1:2);
  assert.equal(signs[i+1],signs[i].replace(/[＋−]/g,c=>c==='＋'?'−':'＋'));
 }
 const baseline=Array.from(part('I').split('観測値は')[1].split('。')[0].matchAll(/1000\.\d+/g),m=>Number(m[0]));
 assert.deepEqual(baseline,[1000.10,1000.14,1000.13]);
 const weighted=(baseline[0]+baseline[1]+4*baseline[2])/6;
 close((weighted-base)*500,4.33,.01);
 const sd=Math.hypot(.020,.020,4*.010)/12;
 close(sd,.00408,.00001);
 // Reconstruct p,q from the three observations via the two normal equations.
 const angles=Array.from(part('K').matchAll(/<td>\+([\d.]+)″<\/td>/g),m=>Number(m[1]));
 assert.deepEqual(angles,[8.25,20.62,26.40]);
 const [a,b,d]=angles.map((v,i)=>Math.round(v*arc*(i===2?1250:1000.13)*100)/100);
 const u=-a+b+d,v=a+b+2*d;
 const p=(6*u-2*v)/14,q=(3*v-2*u)/14;
 const x=Number(weighted.toFixed(2))/2+p;
 close(x,500.09357143,1e-8);
 close((q-p-a)**2+(p+q-b)**2+(p+2*q-d)**2,1/35000,1e-12);
 const latitude=Number(part('O').match(/北緯([\d.]+)°に固定/)?.[1]);
 close(latitude,35.005,1e-10);
 const phi=latitude*Math.PI/180,phi0=35*Math.PI/180;
 const scale=Math.cos(phi0)/Math.cos(phi);
 const longitude=x/(6371000*Math.cos(phi));
 const X=6371000*Math.cos(phi0)*longitude;
 close(X,scale*x,1e-10);close(1000*(X-x),30.56,.01);
 const se=.020*Math.hypot(-8,4,2)/14;
 const Z=Number(part('P').match(/標識の東座標として[^0-9]+(500\.\d+)/)?.[1]);
 close((Z-x)/Math.hypot(.010,se),2.21,.005);
 close((Z-X)/Math.hypot(.010,scale*se),.36,.005);
 close((Z+.080)-(X+.080),Z-X,1e-12);
 for(const [id,values] of Object.entries({D:['21.8','38 mm'],I:['4.33','4.08'],O:['500.12413','30.56'],P:['2.21','0.36']}))
  for(const value of values)assert.ok(part(id).includes(value),id+' missing '+value);
 console.log('PASS: episode 4 calibration, shared baseline, projection and external coordinate check.');
}

 
// Episode 7 research chain: independent calibration and holdout residuals.
{
 const h=readFileSync(new URL('../episode-07.html',import.meta.url),'utf8');
 const ch=id=>h.split('<article id="'+id+'">')[1].split('</article>')[0];
 const vals=id=>[...ch(id).split('<figure')[0].matchAll(/\\\(([\d.]+)\\,\\mathrm[^)]+\\\)/g)].map(m=>+m[1]);
 const [u,i,t,dt,ta,tb]=vals('A'),capacity=u*i*t/dt;
 close(capacity,120,1e-12);close((ta+tb)/2,330,1e-12);
 close(capacity*(ta-tb)/2,3600,1e-12);
 const [th,tc,duration,run,stop,cooler,dTc,mass,height]=vals('B');
 const qh=(run-stop)*duration,qc=cooler*dTc,work=mass*9.80*height;
 close(qh,9600,1e-12);close(qc,5900,1e-12);
 close(qh-qc-work,25,1e-12);
 close((work-10)/(qh+40),.3801867219917012,1e-12);
 close((work+10)/(qh-40),.3854602510460251,1e-12);
 assert.ok((work+10)/(qh-40)<1-tc/th);
 const [T,pressure,volume,heat,rise]=vals('C');
 close(pressure*volume/T,8,1e-12);close(heat/rise,12,1e-12);
 const [cold,hot,input,heater,C,seconds,delta,eLeak,ePower]=vals('G');
 const leak=C*delta/seconds,predicted=input+heater+leak,error=eLeak+2*ePower;
 close(leak,30,1e-12);close(cold/(hot-cold),9,1e-12);
 assert.deepEqual([predicted-error-730,predicted+error-710],[11,49]);
 close(710/182,3.901098901098901,1e-12);close(730/178,4.101123595505618,1e-12);
 const counts=ch('J').match(/回数は順に([0-9、]+)だった/)[1].split('、').map(Number);
 assert.equal(counts.reduce((a,b)=>a+b,0),160);
 close(counts.reduce((a,b,i)=>a+b*i,0)/160,2.03125,1e-12);
 assert.ok(ch('D').includes('Cの測定から求めた'));
 console.log('PASS: episode 7 raw calibration, independent heat and work, efficiency bounds, refrigeration holdout and observed configurations.');
}

// Episode 9: independent scales, arrival interval, two-line inference and orbital correction.
{
 const h=readFileSync(new URL('../episode-09.html',import.meta.url),'utf8');
 const part=id=>h.split('<article id="'+id+'">')[1].split('</section>')[0];
 const get=(id,re)=>{const m=part(id).match(re);assert.ok(m,id+' observation extraction '+re);return Number(m[1]);};
 const distance=get('B',/距離 \\\(([\d.]+)\\,\\mathrm m/),dt=get('B',/両方向とも \\\(([\d.]+)\\pm/);
 const cycles=get('B',/に(\d+)周期/),clock=get('B',/時間 \\\(([\d.]+)\\,\\mathrm s/);
 const baseline=get('D',/間隔を \\\(([\d.]+)\\pm/),travel=get('D',/通過間隔は \\\(([\d.]+)\\pm/);
 const v=distance/dt,f=cycles/clock,u=baseline/travel;
 for(const [id,tokens] of Object.entries({B:['340.0','1.000','0.500','220周期','0.386'],D:['200.0','10.00','467','416'],G:['499.80','500.20','96.0','104.0','102.0','599.80','600.20','196.0','204.0','202.4'],H:['480 nm','720 nm']}))for(const token of tokens)assert.ok(part(id).includes(token),id+' missing '+token);
 close(v,340,1e-12);close(f,440,1e-12);close(u,20,1e-12);close(v/f,2*.386,.001);
 close(f*v/(v-u),467.5,1e-10);close(f*v/(v+u),415.55555556,1e-8);
 const a=get('E',/接近時を \\\(([\d.]+)\\pm/),b=get('E',/遠ざかる時を \\\(([\d.]+)\\pm/);
 close(2*a*b/(a+b),440.02718006795,1e-9);close(v*(a-b)/(a+b),19.6375990939977,1e-9);
 assert.ok(339*(465-418)/(465+418)<200/10);assert.ok(341*(469-414)/(469+414)>200/10);
 const lateral=get('D',/線路から \\\(([\d.]+)\\,\\mathrm m/),longitudinal=get('D',/線路に沿って \\\(([\d.]+)\\,\\mathrm m/);
 const radial=u*longitudinal/Math.hypot(longitudinal,lateral);
 close(radial,19.9007438042,1e-9);
 close(f*v/(v-radial),467.354,0.002);
 close(lateral/v,0.0294117647059,1e-12);
 const lower=339*(465-418)/(465+418),upper=341*(469-414)/(469+414);
 close(lower,18.0441676104,1e-9);close(upper,21.2400906002,1e-9);
 assert.ok(v*(a-b)/(a+b)<199.8/10.05);
 assert.ok(lower<199.8/10.05&&upper>200.2/9.95);
 const small=u/v,ratio=Math.sqrt((1+small)/(1-small));
 close((ratio-1)/small,2/((1-small)*(ratio+1)),1e-12);
 const calc=(lo,hi,m0,m1,reading,rest)=>((lo+(hi-lo)*(reading-m0)/(m1-m0))-rest)/rest*300000;
 close(calc(499.80,500.20,96,104,102,500),60,1e-8);
 close(calc(599.80,600.20,196,204,202.4,600),60,1e-8);
 close(2898000/480,6037.5,1e-10);close(2898000/720,4025,1e-10);
 const body=part('I').split('<tbody>')[1].split('</tbody>')[0];
 const rows=[...body.matchAll(/<tr>(.*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<td>(-?\d+)<\/td>/g)].map(x=>+x[1]));
 const vel=rows.map(([,x,e])=>x+e);assert.deepEqual(vel,[70,20,-30,20,70]);
 close((Math.max(...vel)-Math.min(...vel))/2*1000*(rows.at(-1)[0]-rows[0][0])*86400/(2*Math.PI),8250592249.883855,.01);
 console.log('PASS: episode 9 sound calibration, moving source, pitch inversion, spectral scale, temperature and corrected orbit.');
}

 
// Episode 10: energy-balance calculations for the synthetic observations.
{
 const h=readFileSync(new URL('../episode-10.html',import.meta.url),'utf8');
 const part=id=>h.split('<article id="'+id+'">')[1].split('</section>')[0];
 for(const [id,tokens] of Object.entries({A:['0.500','15.0','1.20'],B:['0.400','0.200'],C:['12.0','2.50','3.00','5.00'],D:['20.0','10.0','6.00','0.500','60.0','2.00','0.20'],E:['0.800','18.0'],F:['300','600'],G:['1000','800','400'],H:['1200','400','280','320','220'],I:['117.6','32.0','5.0']}))
   for(const token of tokens)assert.ok(part(id).includes(token),id+' missing '+token);
 const g=9.8,m=.5,r=.4,s=.2,lift=m*g*1.2;
 const n=(x,y)=>close(x,y,1e-9);
 n(lift,5.88);n(lift/15,.392);n(20*lift,117.6);
 n(m*g*r,1.96);n(-m*g*s,-.98);
 const heights=[r,-r,-s,s,r],work=heights.slice(1).map((y,i)=>m*g*(heights[i]-y));
 [3.92,-.98,-1.96,-.98].forEach((v,i)=>n(work[i],v));n(work.reduce((a,b)=>a+b,0),0);
 const hydraulic=12/30*g*2.5,turbine=2.5*g*2/10,pump=3*g*5/10;
 n(hydraulic,9.8);n(turbine,4.9);n(pump,14.7);n(turbine/hydraulic,.5);n(hydraulic/pump,2/3);n(pump-turbine,9.8);
 const k=w=>2*.5*m*(r*w)**2;
 const calibration=6*.5*60/2,calibrationLimit=2,temperature=.20,temperatureLimit=.02;
 n(calibration,90);n(calibration*temperature,18);
 const qlo=(calibration-calibrationLimit)*(temperature-temperatureLimit),qhi=(calibration+calibrationLimit)*(temperature+temperatureLimit);
 n(k(20),32);n(k(10),8);n(qlo,15.84);n(qhi,20.24);n(qlo+lift-.1,21.62);n(qhi+lift+.1,26.22);
 assert.ok(qlo+lift-.1<=k(20)-k(10)&&k(20)-k(10)<=qhi+lift+.1);
 const wnet=3*g*.8-lift;n(wnet,17.64);n(wnet-calibration*temperature,-.36);assert.ok(qlo<=wnet&&wnet<=qhi);
 n(600-600,0);n(-600/300,-2);n(400/1000,1-300/500);n(400/800,.5);n(1000-800,200);n(400-600,-200);
 n(400/1200,1/3);n(390/1220,.319672131147541);n(410/1180,.347457627118644);n(1200*.4,480);n(1200-480,720);n(1200-400,800);
 n((220+100)/100,3.2);n(320/(320-280),8);n(320/320-220/280,3/14);
 for(const qc of [0,50,100,200,220,700]) {
   // A 100-J work input with Qc≤700 J is consistent with nondecreasing entropy.
   const qh=qc+100;
   assert.ok(qh/320-qc/280>=-1e-12);
   assert.ok(qh/100<=8);
 }
 assert.ok(801/320-701/280<0);
 n(117.6-2-(32+5+1),77.6);
 // Geometry/encoding regression: complete closed trajectory, independent test panels,
 // physical direction and meaning of heat/work arrows.
 const fig=id=>h.match(new RegExp('<svg[^>]*aria-label="図'+id+'　[^"]*"[^>]*>[\\s\\S]*?</svg>'))?.[0];
 for(const [id,paths] of Object.entries({
   'B-1':['M230 35A90 90 0 0 1 230 215','M230 215L230 170','M230 170A45 45 0 0 1 230 80','M230 80L230 35'],
   'C-1':['M180 42H100V97','M100 153V208H180','M280 208H360V152','M360 98V42H280','M128 125L320 125'],
   'G-2':['M132 95L132 62','M132 188L132 150','M328 62L328 95','M328 150L328 188','M275 123L185 123'],
   'H-1':['M165 125L218 125','M252 125L300 125','M235 20L235 230'],
   'H-2':['M155 140L180 140','M280 140L300 140','M230 75L230 110'],
 })) {
   assert.ok(fig(id),'missing diagram '+id);
   for(const p of paths)assert.ok(fig(id).includes('d="'+p+'"'),id+' missing path '+p);
 }
 assert.ok(fig('H-2').includes('d="M155 140L180 140" class="diagram-ochre"'));
 assert.ok(fig('H-2').includes('d="M230 75L230 110" class="diagram-blue"'));
 console.log('PASS: episode 10 energy, cycle, uncertainty, efficiency and COP.');
}

// Episode 11: independent numerical regression for timing and orbital inference.
{
 const h=readFileSync(new URL('../episode-11.html',import.meta.url),'utf8');
 for(const token of ['180.0003','28800','0.322997448918','0.6171340','4.226585','0.004307','2.341776','2.40263']) assert.ok(h.includes(token),'episode 11 missing '+token);
 const c=299792458,G=6.67430e-11,Ms=1.98847e30,T=4.92549e-6,yr=31557600;
 const part=id=>h.split('<article id="'+id+'">')[1].split('</section>')[0];
 const rows=id=>[...part(id).matchAll(/<tr><td>([\d.]+)<\/td><td>([-−\d.]+)<\/td><\/tr>/g)].map(x=>[Number(x[1]),Number(x[2].replace('−','-'))]);
 const obs=rows('A');
 assert.equal(obs.length,4);
 const p0=(obs[3][1]-obs[0][1])/(obs[3][0]-obs[0][0]);
 close(p0,.0600001,1e-12);
 close(.0004/(obs[3][0]-obs[0][0]),1.333333333e-7,1e-14);
 const aResidual=obs.slice(1,3).map(([n,t])=>t-obs[0][1]-n*p0);
 close(aResidual[0],.0003,1e-10);close(aResidual[1],-.0001,1e-10);
 assert.ok(aResidual.every(x=>Math.abs(x)<=.0004));
 // Joint feasibility: pairwise slope bounds and a common intercept, not merely
 // separate residual bounds against a line with noisy endpoints.
 const bounds=[];
 for(let j=1;j<obs.length;j++)for(let i=0;i<j;i++){
   const dn=obs[j][0]-obs[i][0],dt=obs[j][1]-obs[i][1];
   bounds.push([(dt-.0004)/dn,(dt+.0004)/dn]);
 }
 const lo=Math.max(...bounds.map(x=>x[0])),hi=Math.min(...bounds.map(x=>x[1]));
 close(lo,.0600000,1e-12);close(hi,.0600001,1e-12);
 assert.ok(lo<=hi);
 const witnessP=.06000006,witnessT=.00016;
 assert.ok(obs.every(([n,t])=>Math.abs(t-witnessT-n*witnessP)<=.0002));

 const radius=12000,starMass=1.4*Ms,spin=.06;
 close(2*Math.PI*radius/spin,1256637.0614,.001);
 close(starMass/(4*Math.PI*radius**3/3)/1e17,3.845987,1e-4);
 close((G*starMass*spin**2/(4*Math.PI**2))**(1/3)/1000,256.841, .002);
 close(3*Math.PI/(G*spin**2)/1e13,3.922499555,1e-8);
 close(c*(.06002618-spin)/spin,130809.4425,.01);
 const orbit=rows('D');
 assert.deepEqual(orbit,[[0,0],[2,2],[4,0],[6,-2],[8,0]]);
 const lightTime=(Math.max(...orbit.map(x=>x[1]))-Math.min(...orbit.map(x=>x[1])))/2;
 const orbitP=(orbit.at(-1)[0]-orbit[0][0])*3600;
 close(lightTime*c,599584916,.001);
 close(lightTime*Math.sin(2*Math.PI*3600/orbitP),Math.SQRT2,1e-12);
 close(3/((1600/800)**2-1),1,1e-12);
 close(1.496e11/c,499.01189, .001);
 close(2*Math.PI*2*c/28800,130809.1366,.01);
 const massFunction=lightTime**3/(T*(orbitP/(2*Math.PI))**2);
 close(massFunction,.07730637,1e-7);
 const solveCompanion=sinI=>{let lo=0,hi=5;for(let i=0;i<70;i++){const y=(lo+hi)/2;if(y**3*sinI**3/(1.4+y)**2<massFunction)lo=y;else hi=y;}return (lo+hi)/2;};
 close(solveCompanion(1),.698179,1e-6);close(solveCompanion(.5),1.881354,1e-6);
 const P=.322997448918*86400,B=P/(2*Math.PI),e=.6171340,w=4.226585*Math.PI/180/yr;
 const M=(w*(1-e*e)*B**(5/3)/(3*T**(2/3)))**1.5;
 const K=.004307*M**(4/3)/(T**(2/3)*e*B**(1/3));
 const m2=(-M+Math.sqrt(M*M+4*K))/2,m1=M-m2;
 close(M,2.82836,1e-5);close(m1,1.43786,1e-5);close(m2,1.39050,1e-5);
 const f=2.341776**3/(T*B*B),s=(f*M*M/m2**3)**(1/3);
 close(f,.132166,1e-6);close(s,.732645,1e-5);
 // Reinsert the solved masses into both measured timing relations.
 close(3*T**(2/3)*B**(-5/3)*(m1+m2)**(2/3)/(1-e*e),w,1e-16);
 close(T**(2/3)*e*B**(1/3)*m2*(M+m2)/M**(4/3),.004307,1e-12);
 close(Math.asin(s)*180/Math.PI,47.105, .05);
 // Independently recover the mass intersection from the plotted point.
 const fig=h.match(/<svg[^>]*aria-label="図F-2[^"]*"[^>]*>[\s\S]*?<\/svg>/)[0];
 const point=fig.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="5"/);
 assert.ok(point,'mass intersection marker');
 close(1.15+(Number(point[1])-75)*.6/335,m1,1e-5);
 close(1.1+(205-Number(point[2]))*.6/150,m2,1e-5);
 const F=(1+73*e*e/24+37*e**4/96)/(1-e*e)**3.5;
 const pd=-192*Math.PI/5*(T/B)**(5/3)*m1*m2/M**(1/3)*F;
 close(pd/1e-12,-2.40263,1e-5);
 close(-2.4e-12*(10*yr)**2/(2*P),-4.28229,1e-5);
 const g=h.split('<article id="G">')[1].split('</section>')[0];
 const residuals=[...g.matchAll(/<td>−([0-9.]+)<\/td>/g)].map(m=>-Number(m[1]));
 assert.deepEqual(residuals,[-3.94,-16.45,-37.52]);
 const [r1,r2,r3]=residuals,v=(r2-2*r1)/2,u=r1-v,ten=10*yr;
 close(u*P/ten,3.050916e-5,1e-9);close(2*v*P/ten**2,-2.401517e-12,1e-15);
 close(3*u+9*v,-37.53,1e-9);close(Math.abs(3*u+9*v-r3),.01,1e-9);
 // Rounded holdout: evaluate the synthetic generating model at all 3 epochs.
 const rounded=[1,2,3].map(j=>Number((3e-5*j*ten/P-2.4e-12*(j*ten)**2/(2*P)).toFixed(2)));
 assert.deepEqual(rounded,residuals);
 assert.ok(Math.abs(3*u+9*v-r3)<=.035); // 3*.005 + 3*.005 + .005

 close(3000000/c,.01000692286,1e-10);
 const a=(G*Ms*M*B*B)**(1/3),energy=-G*Ms**2*m1*m2/(2*a);
 close(a/1e9,1.9491346367,1e-8);close(-2*energy*pd/(3*P)/1e24,-7.76859762,1e-6);
 // Independent route using SI gravitational mass, mass fraction, and
 // the orbit-averaged quadrupole luminosity rather than Pdot.
 const omega=2*Math.PI/P;
 const gravM=c**3/omega*(w*(1-e*e)/(3*omega))**1.5;
 const v2=(gravM*omega)**(2/3),gammaScale=e*v2/(omega*c*c);
 const fraction=(-1+Math.sqrt(1+4*.004307/gammaScale))/2;
 const siM1=gravM*(1-fraction)/G,siM2=gravM*fraction/G;
 const siA=(gravM/omega**2)**(1/3),siE=-G*siM1*siM2/(2*siA);
 const luminosity=32/5*G**4*siM1**2*siM2**2*(siM1+siM2)/(c**5*siA**5)*F;
 close(luminosity/1e24,7.768203612,1e-6);
 close(3*P*luminosity/(2*siE),pd,1e-24);
 // Published solar mass time and rounded SI constants differ at ~3e-5.
 assert.ok(Math.abs(G*Ms/c**3/T-1)<4e-5);

 close(-2.423+.025,-2.398,1e-10);
 close(2.398/2.40263,.998072945,1e-8);
 const sigma=Math.hypot(.001,.004);
 close(sigma,.004123105626,1e-12);
 close(sigma/2.40263,.0017161,1e-7);
 close((2.40263-2.398)/Math.hypot(sigma,.00005),1.1229,.001);
 close(4000*1e-21,4e-18,1e-29);
 close(4*Math.PI*4e-18/1064e-9/1e-11,4.7241995,1e-7);
 console.log('PASS: episode 11 endpoint error and holdout, density, projected orbit, mass constraints and plot, decay, uncertainty and interferometer.');
}


// Episode 12: check displayed data and independent numerical integrals.
{
 const html=readFileSync(new URL('../episode-12.html',import.meta.url),'utf8');
 const part=id=>html.split('<article id="'+id+'">')[1].split('</section>')[0];
 const rows=id=>[...part(id).matchAll(/<tr><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)].map(m=>[Number(m[1]),Number(m[2].replace('−','-'))]);
 const bounds=r=>[r.slice(0,-1).reduce((s,[x,w],i)=>s+(r[i+1][0]-x)*w,0),r.slice(1).reduce((s,[x,w],i)=>s+(x-r[i][0])*w,0)];
 const a=rows('A'), b=bounds(a);assert.deepEqual(b,[320,430]);close((b[0]+b[1])/2,375,1e-12);
 assert.deepEqual([b[0]-8,b[1]+8],[312,438]);assert.ok(220/109+8>10);close(220/110+8,10,1e-12);
 const r=rows('C').map(([h,w])=>[h,w*2]), A=h=>2+.6*h+.1*h*h;assert.equal(r.length,4);r.forEach(([h,w])=>close(A(h),w,1e-12));
 const coarse=bounds(r),fine=bounds(Array.from({length:7},(_,i)=>[i/2,A(i/2)]));close(coarse[0],8.3,1e-12);close(coarse[1],11,1e-12);close(fine[0],8.9375,1e-12);close(fine[1],10.2875,1e-12);
 const V=h=>2*h+.3*h*h+h*h*h/30,simpson=(f,l,u)=>(u-l)*(f(l)+4*f((l+u)/2)+f(u))/6;
 close(simpson(A,0,3),V(3),1e-12);close(V(3),9.6,1e-12);close(V(1.52)-V(1.5),.0626802666667,1e-12);
 const flow=rows('E'),q=t=>.15+.02*t;assert.equal(flow.length,3);flow.forEach(([t,v])=>close(q(t),v,1e-12));
 close(simpson(q,0,10),2.5,1e-12);close(V(1.74)-V(1),2.2305474666667,1e-12);
 const vlo=V(1.73)-V(1.01),vhi=V(1.75)-V(.99);close(vlo,2.1700872,1e-12);close(vhi,2.2910225333333,1e-12);assert.ok(2.48>vhi);
 close(2.48-vhi,.1889774666667,1e-12);close(2.52-vlo,.3499128,1e-12);close(.35/A(1.74),.10457875677,1e-10);
 const v=t=>2-t,x=t=>2*t-t*t/2;rows('F').forEach(([t,z])=>close(v(t),z,1e-12));close(x(4)-x(0),0,1e-12);close(simpson(v,0,2)-simpson(v,2,4),4,1e-12);close(x(3),1.5,1e-12);
 close((x(1.7)-x(1.5))/.2,.4,1e-12);close((x(1.7)-x(1.3))/.4,.5,1e-12);
 for(const n of [1,2,6,110]){const [l,u]=bounds(Array.from({length:n+1},(_,i)=>[3*i/n,A(3*i/n)]));close(l,9.6-4.05/n+.45/n**2,1e-10);close(u-l,8.1/n,1e-10);assert.ok(l<=9.6&&u>=9.6);}
 close(5*(20-10),50,1e-12);close(6*(20-12),48,1e-12);close(9800*simpson(h=>(3.5-h)*A(h),1,2),60678.3333333333,1e-8);close(2.5/.35,50/7,1e-12);
 const i=bounds([...a,...rows('I')].sort((a,b)=>a[0]-b[0]));assert.deepEqual(i,[352.5,407.5]);close((i[0]+i[1])/2,380,1e-12);assert.ok(i[0]-8>=340);assert.ok(b[0]-8<340);
 console.log('PASS: episode 12 observed tables, interval sums, integrals, flow balance, finite differences, optimization and new-measurement guarantee.');
}


// Episode 13: observed tables, analytic and numerical predictions, WLS.
{
 const html=readFileSync(new URL('../episode-13.html',import.meta.url),'utf8');
 const part=id=>html.split('<article id="'+id+'">')[1].split('</section>')[0];
 const rows=id=>[...part(id).matchAll(/<tr><td>([^<]+)<\/td><td>([^<]+)<\/td>(?:<td>([^<]+)<\/td>)?<\/tr>/g)].map(m=>[Number(m[1]),Number(m[2]),m[3]]);
 close((280+20)*15/3600,1.25,1e-12);close(6*15/60,1.5,1e-12);
 const B=rows('B'),a=B[0][1],b=B[1][1]-a,c=(B[2][1]-2*B[1][1]+a)/2,x=t=>a+(b-c)*t+c*t*t;
 close(c,-.2,1e-12);B.slice(0,3).forEach(([t,y])=>close(x(t),y,1e-12));B.slice(3).forEach(([t,y])=>{assert.ok(Math.abs(x(t)-y)<=.05);assert.ok(Math.abs(a+b*t-y)>.05);});
 const C=rows('C'),k=C[0][1]/C[0][0];C.forEach(([v,f])=>close(f/v,k,1e-12));close(k,.2,1e-12);
 const exact=10*Math.exp(-5*k),vals=[1,.5,.25].map(h=>{let v=10;for(let j=0;j<Math.round(5/h);j++)v-=k*h*v;close(v,10*(1-k*h)**Math.round(5/h),1e-12);return v;});
 [3.2768,3.486784401,3.584859224].forEach((v,j)=>close(vals[j],v,1e-8));assert.ok(vals[0]<vals[1]&&vals[1]<vals[2]&&vals[2]<3.67&&exact>=3.67&&exact<=3.73);
 const orbit=h=>{let x=1,y=0,u=0,w=1;for(let i=0;i<Math.round(1/h);i++){const r3=Math.hypot(x,y)**3;[x,y,u,w]=[x+h*u,y+h*w,u-h*x/r3,w-h*y/r3];}return {x,y,u,w,E:(u*u+w*w)/2-1/Math.hypot(x,y),J:x*w-y*u,err:Math.hypot(x-Math.cos(1),y-Math.sin(1))};};
 const d=orbit(.5),f=orbit(.25);close(d.x,.75,1e-12);close(d.y,1,1e-12);close(d.E,-.095,1e-12);close(d.J,1.47360679775,1e-10);close(d.err,.2628774839768,1e-10);close(f.x,.649515598395,1e-10);close(f.y,.945413069149,1e-10);close(f.err,.150769692451,1e-10);assert.ok(f.err<d.err&&Math.abs(f.E+.5)<Math.abs(d.E+.5)&&Math.abs(f.J-1)<Math.abs(d.J-1));assert.ok(Math.abs(Math.cos(1)-.54)<=.02&&Math.abs(Math.sin(1)-.84)<=.02);
 const E=rows('E'),slope=(E[3][1]-E[0][1])/4;close(slope,2,1e-12);E.slice(1,3).forEach(([t,z])=>assert.ok(Math.abs(z-(20+slope*t))<=1));close((280+20+5*slope)*15,4650,1e-12);
 const th=Math.PI/6,rad=100;close(rad*Math.cos(th),50*Math.sqrt(3),1e-12);close(rad*Math.sin(th),50,1e-12);close(rad*(Math.cos(th)**2+Math.sin(th)**2),rad,1e-12);
 for(const dr of [-.2,.2])for(const dt of [-.001,.001])assert.ok(Math.hypot((rad+dr)*Math.cos(th+dt)-rad*Math.cos(th),(rad+dr)*Math.sin(th+dt)-rad*Math.sin(th))<=.3);
 close(Math.hypot(.2,.1),Math.sqrt(.05),1e-12);
 const G=rows('G').map(([t,y,s])=>[t,y,Number(s)]);
 const fit=weighted=>{const w=G.map(p=>weighted?1/p[2]**2:1),S=w.reduce((a,b)=>a+b,0),meanT=G.reduce((a,p,i)=>a+w[i]*p[0],0)/S,meanY=G.reduce((a,p,i)=>a+w[i]*p[1],0)/S;const beta=G.reduce((a,p,i)=>a+w[i]*(p[0]-meanT)*(p[1]-meanY),0)/G.reduce((a,p,i)=>a+w[i]*(p[0]-meanT)**2,0);return [meanY-beta*meanT,beta];};
 const [aa,bb]=fit(false),[aw,bw]=fit(true);close(aa,32/35,1e-12);close(bb,169/70,1e-12);close(aw,121/145,1e-12);close(bw,352/145,1e-12);close(aa+4*bb,74/7,1e-12);close(aw+4*bw,1529/145,1e-12);
 const score=(a,b)=>G.reduce((z,[t,y,s])=>z+(y-a-b*t)**2/s**2,0);assert.ok(score(aw,bw)<score(aa,bb));assert.ok(Math.abs(aa+4*bb-10.55)<=.04&&Math.abs(aw+4*bw-10.55)<=.04);
 const V=n=>4/n+1/(10-n);close(V(20/3),.9,1e-12);close(V(7),19/21,1e-12);close(V(6),11/12,1e-12);assert.equal(Array.from({length:9},(_,i)=>i+1).sort((a,b)=>V(a)-V(b))[0],7);
 console.log('PASS: episode 13 clock sign, holdout positions, Euler and exact solution, orbit invariants, polar uncertainty, weighted fit, integer design.');
}

// Episode 14
{
 const html=readFileSync(new URL('../episode-14.html',import.meta.url),'utf8');
 const rows=id=>[...html.split('<article id="'+id+'">')[1].split('</section>')[0].matchAll(/<tr><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)].map(m=>m.slice(1).map(Number));
 const L=.5,S=1e-4,m=.125,rho=m/(L*S),c=250/(m*2),k=L/(S*20),alpha=k/(rho*c),lambda=alpha*(Math.PI/L)**2;
 close(rho,2500,1e-10);close(c,1000,1e-10);close(k,250,1e-10);close(alpha,1e-4,1e-14);
 const step=r=>[12*r,12*(1-2*r),12*r];
 assert.deepEqual(step(.25),[3,6,3]);assert.deepEqual(step(.75),[9,-6,9]);for(const r of [.25,.75])close(step(r).reduce((a,b)=>a+b,0),12,1e-12);
 const E=rows('E'),I=rows('I'),rate=(a,b)=>-Math.log(b/a)/60;
 close(12*Math.exp(-60*lambda),E[1][1],.005);close(4*Math.exp(-240*lambda),E[1][2],.005);close(E[1][1]**2/E[0][1],E[2][1],.005);
 close(rate(4,1.55)/rate(12,9.47),4,.005);
 const a=12*Math.exp(-60*lambda),b=4*Math.exp(-240*lambda);
 close(a,9.469,.0005);close(a/Math.sqrt(2)+b,8.247,.0005);close(a/Math.sqrt(2)-b,5.145,.0005);
 const coeff=n=>16/(n*Math.PI)*(Math.cos(n*Math.PI/4)-Math.cos(3*n*Math.PI/4));
 for(let n=1;n<=9;n++){let s=0;for(let j=0;j<10000;j++)s+=Math.sin(n*Math.PI*(.25+(j+.5)*.5/10000));close(coeff(n),s*8/10000,4e-7);}
 const series=(z,N,t=0)=>Array.from({length:N},(_,i)=>coeff(i+1)*Math.exp(-((i+1)**2)*lambda*t)*Math.sin((i+1)*Math.PI*z)).reduce((a,b)=>a+b,0);
 for(const [N,edge,inside] of rows('H')){close(series(.25,N),edge,.000051);close(series(.25+1/(N+1),N),inside,.000051);}
 const q1=rate(I[0][1],I[1][1]),q2=rate(I[0][2],I[1][2]),l=(q2-q1)/3,beta=q1-l;
 close(l*(L/Math.PI)**2,alpha,1e-6);close(beta,.002,.00003);close(I[1][1]**2/I[0][1],I[2][1],.005);
 const grid=(M,dt)=>{let u=Array.from({length:M+1},(_,j)=>12*Math.sin(Math.PI*j/M));u[0]=u[M]=0;const r=alpha*dt/(L/M)**2;for(let j=0;j<60/dt;j++)u=u.map((v,i)=>i===0||i===M?0:v+r*(u[i-1]-2*v+u[i+1]));close(u[M/2],12*(1-4*r*Math.sin(Math.PI/(2*M))**2)**(60/dt),1e-11);return u[M/2];};
 close(grid(10,6),9.460964717,1e-9);close(grid(20,1.5),9.467089856,1e-9);assert.ok(Math.abs(a-grid(20,1.5))<Math.abs(a-grid(10,6)));
 const bound=32*Math.exp(-100*lambda*10)/(10*Math.PI*(1-Math.exp(-20*lambda*10)));assert.ok(bound<.0361);for(let j=0;j<=100;j++)assert.ok(Math.abs(series(j/100,200,10)-series(j/100,9,10))<=bound);
 console.log('PASS: episode 14 heat balance, explicit grid, modal observations, Fourier coefficients, Gibbs samples, loss inverse and tail bound.');
}


// Episode 15: Foucault pendulum — independently reconstruct displayed observations.
{
 const html=readFileSync(new URL('../episode-15.html',import.meta.url),'utf8');
 const part=id=>html.split('<article id="'+id+'">')[1].split('</section>')[0];
 const rows=id=>[...part(id).matchAll(/<tr>(.*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<td>([^<]+)<\/td>/g)].map(x=>x[1])).filter(x=>x.length);
 const num=x=>Number(x.replace('−','-'));
 const seconds=x=>x.split(':').map(Number).reduce((v,n)=>60*v+n,0);
 const transit=rows('A').map((v,i)=>86400*i+seconds(v[1]));
 const T=(transit[2]-transit[0])/2; assert.equal(T,86164);
 const O=2*Math.PI/T, deg=360*3600/T, rad=x=>x*Math.PI/180;
 const f=O*Math.sin(rad(48.86));
 close(deg,15.041084,1e-6);
 close(.5*Math.cos(.2),.49003329,1e-8);close(-.5*Math.sin(.2),-.09933467,1e-8);
 close(-2*.2*.5,-.2,1e-12);
 const period=l=>2*Math.PI/Math.sqrt(9.81/l+f*f);
 close(period(67),16.42036,1e-4);
 close(3000*Math.sin(f*period(67)),2.705,0.002);
 close(3000*2/67*Math.sin(f*period(2)),.01395,.00002);
 const data=rows('F').map(x=>x.map(num));
 const t=data.map(v=>v[0]/3601.2);
 const angles=[data[0][1]];for(let i=1;i<data.length;i++){let a=data[i][1];a-=180*Math.round((a-angles.at(-1))/180);angles.push(a);}
 assert.equal(t.at(-1),4);close(angles.at(-1),-39.2,1e-12);
 const s=(angles.at(-1)-angles[0])/4;close(s,-11.3,1e-12);
 close(angles[3]-(angles[0]+3*s),.1,1e-10);
 const lo=-45.4/(4-2/3600),hi=-45/(4+2/3600);
 const est=-s/Math.sin(rad(48.86)),low=-hi/Math.sin(rad(48.86)),high=-lo/Math.sin(rad(48.86));
 assert.ok(low<deg&&deg<high);close(est,15.0045623,1e-6);
 const g=rows('G').map(v=>v.map(num));
 for(const i of [0,2]){const [b,p]=g[i], [bn,n]=g[i+1];close(b,-bn,1e-12);close((p+n)/2,-11.3,1e-12);close((p-n)/(2*b),20,1e-10);}
 close(-11.3+20*.075,-9.8,1e-12);
 for(const [name,lat,obs] of rows('H')){const phi=rad(num(lat)),v=num(obs),k=-Math.sin(phi);assert.ok(Math.abs(k*est-v)<.15,name);if(k){const a=(v-.15)/k,b=(v+.15)/k;assert.ok(Math.min(a,b)<low&&Math.max(a,b)>high,name);}}
 close(360/(deg*Math.sin(rad(48.86))),31.78105,1e-5);
 close(360/deg,86164/3600,1e-10);
 const gy=-deg*Math.sin(rad(48.86))/6,gz=deg*Math.cos(rad(48.86))/6,err=1e-6*600/.5*180/Math.PI;
 close(gy,-1.8879175,1e-6);close(gz,1.64925785,1e-6);close(err,.06875494,1e-7);
 assert.ok(Math.abs(-1.90-gy)<.1+err&&Math.abs(1.62-gz)<.1+err);
 const conclusion=html.split('<article id="J">')[1].split('</article>')[0].split('結論</h4>')[1];
 assert.match(conclusion,/赤道以外[\s\S]*緯度の正弦/);
 assert.doesNotMatch(conclusion,/緯度で割/);
 for (const latitude of [-90,-33.87,48.86,90]) {
   const vertical=deg*Math.cos(rad(90-latitude));
   close(vertical/Math.sin(rad(latitude)),deg,1e-10);
 }
 assert.ok(low<1296000/86165 && 1296000/86163<high);
 // Exact rotation of initially eastward vector; checks first-order approximation.
 const angle=O*600,vy=-Math.sin(rad(48.86))*Math.sin(angle),vz=Math.cos(rad(48.86))*Math.sin(angle),vx=Math.cos(angle);
 assert.ok(Math.abs(Math.atan2(vy,vx)*180/Math.PI-gy)<.001);
 assert.ok(Math.abs(Math.asin(vz)*180/Math.PI-gz)<.001);
 console.log('PASS: episode 15 transit, rotating coordinates, length and clock calibration, unwrapping, interval, reversal, holdout latitudes and gyro rotation.');
}

// Episode 16. Recompute bounds from the signal, not from rounded answer text.
{
  const html=readFileSync(new URL('../episode-16.html',import.meta.url),'utf8');
  for(const term of ['2n(n+1)','6996025','7001316','0.0128','1/64','201点','0.05ジュール'])
    assert.ok(html.includes(term),term);
  for(let n=1;n<=100;n++){
    const width=1/n-1/(n+1),peak=2*n*(n+1);
    close(width*peak/2,1,1e-12);
    assert.ok(peak/n**3<=4/n+1e-14);
    if(n>=10)for(let k=0;k<=10;k++)assert.ok(k/10<=1/(n+1)||k/10>=1/n);
  }
  assert.deepEqual([2645**2,2646**2],[6996025,7001316]);
  let a=2,b=3;
  for(let n=0;n<=24;n++){
    const mid=(a+b)/2;
    assert.ok(a*a<7&&7<b*b);
    assert.ok(Math.abs(mid-Math.sqrt(7))<=(b-a)/2);
    assert.ok(b*b-a*a<=6*2**-n);
    assert.equal((b-a)/2<=.0005,n>=10);
    assert.equal((b-a)/2<.001,n>=9);
    if(mid*mid<7)a=mid;else b=mid;
  }
  const g=x=>Math.min(2*x,3-x);
  function sums(xs){
    let lower=0,upper=0,h=0;
    for(let i=1;i<xs.length;i++){
      const l=xs[i-1],r=xs[i],w=r-l;
      lower+=w*Math.min(g(l),g(r));
      upper+=w*g(Math.min(r,Math.max(l,1)));
      h=Math.max(h,w);
    }
    assert.ok(lower<=2.5+1e-12 && upper>=2.5-1e-12 && upper-lower<=4*h+1e-12);
    return [lower,upper];
  }
  assert.deepEqual(sums([0,.5,1.5,2]),[1.5,3.25]);
  for(const n of [3,7,99,800]){
    sums(Array.from({length:n+1},(_,i)=>2*(i/n)**2));
    const [l,u]=sums(Array.from({length:n+1},(_,i)=>2*i/n));
    if(n===800)assert.ok(u-l<=.01);
  }
  for(const x of [-.5,-.1,0,.2,.5]){
    let val=1,der=0,area=0;
    for(let n=0;n<=20;n++){
      if(n){val+=x**n;der+=n*x**(n-1);}
      area+=.5**(n+1)/(n+1);
      assert.ok(Math.abs(val-1/(1-x))<=2**-n+1e-14);
      assert.ok(Math.abs(der-1/(1-x)**2)<=2*(n+2)*2**-n+1e-14);
      if(n===9)assert.ok(Math.abs(area-Math.log(2))<.001);
    }
  }
  close(Math.abs(.5-.37)-(.37-.5),.26,1e-14);
  close(8*.2**4,.0128,1e-14);
  assert.equal(6*.5**4/24,1/64);
  const bound=n=>.01+4/(2*n);
  assert.ok(bound(50)<.08-.01 && bound(199)>.02 && bound(200)<=.02);
  console.log('PASS: episode 16 pulses, nested intervals, upper/lower sums, series, calibration and sampling bounds.');
}

// Episode 17. Independent checks using the loss, finite differences and edge midpoints.
{
  const html=readFileSync(new URL('../episode-17.html',import.meta.url),'utf8');
  for (const term of ['二乗への微分 18','72.72','0.151875','10.451875','5062.5','7187.5'])
    assert.ok(html.includes(term),term);
  const near=(x,y)=>close(x,y,1e-7);
  const variance=(w,c=0)=>.5*((1-w)**2+w*w)+2*c*w*(1-w);
  near(variance(.5),.25);near(variance(.5,.2),.35);
  const h=(x,a=3,b=1)=>a*x*x+b;
  const loss=(...args)=>(h(...args)-10)**2;
  const delta=(f,x,t=1e-5)=>(f(x+t)-f(x-t))/(2*t);
  near(loss(2),9);
  near(delta(x=>loss(x),2),72);
  near(delta(a=>loss(2,a),3),24);
  near(delta(b=>loss(2,3,b),1),6);
  near(delta(x=>loss(x),2,.1),72.72);
  const H=delta(x=>h(x),2), P=variance(.5), R=4;
  const K=H*P/(R+H*H*P), m=2+K*(10-h(2));
  near(H,12);near(K,.075);near(m,1.775);
  const updated=(1-H*K)**2*P+K*K*R;
  near(updated,.025);near(updated,1/(1/P+H*H/R));
  near(m+.4,2.175);near(Math.sqrt(updated+.09+.04),.3937003937);
  near(h(m),10.451875);near(h(m)-h(2)-H*(m-2),.151875);
  for(const [x,z] of [[1.5,7.8],[2.5,19.7]])assert.ok(Math.abs(h(x)-z)<=.1);
  // Linear fields integrate exactly by the midpoint rule on each oriented edge.
  const edges=[[0,0],[2,0],[2,1],[0,1],[0,0]];
  let flux=0,circ=0;
  for(let k=1;k<edges.length;k++){
    const [x,y]=edges[k-1],[u,v]=edges[k],dx=u-x,dy=v-y;
    const east=(x+u+y+v)/2,north=y+v;
    flux+=east*dy-north*dx;
    circ+=east*dx+north*dy;
  }
  near(flux,6);near(circ,-2);near(flux+2,8);near(-flux*100*10/20000,-.3);
  let width=1;
  for(let n=1;n<=24;n++){
    width=(width-4**(-n))/2;
    assert.ok(width>0);
    near(width*2**n,.5+2**(-n-1));
    if(n===2){
      const time=width*4*10;
      near(time,6.25);
      near(time*570+(10-time)*400,5062.5);
      near(time*610+(10-time)*900,7187.5);
    }
  }
  console.log('PASS: episode 17 estimation, gradients, covariance, remainder, flux, circulation and missing intervals.');
}

// Episode 18: use SI throughout, including all signed transfers.
{
  const html=readFileSync(new URL('../episode-18.html',import.meta.url),'utf8');
  for(const term of ['負の2ピコ','2.025','0.0405','3.68','0.216','1.3\\times10^5','電荷と電位差の積の半分'])
    assert.ok(html.includes(term),term);
  const almost=(x,y)=>close(x,y,Math.abs(y)*1e-9+1e-23);
  assert.ok(Math.abs(9-8.8)<.4);
  // Check the authored SVG observation coordinates against the raw readings.
  function verifyDots(id,expected){
    const block=html.split('<article id="'+id+'">')[1].split('</article>')[0].split('<details')[1];
    const points=[...block.matchAll(/<circle class="point" cx="([0-9.]+)" cy="([0-9.]+)"/g)];
    assert.equal(points.length,expected.length);
    points.forEach((p,i)=>{close(+p[1],expected[i][0],1e-6);close(+p[2],expected[i][1],1e-6);});
  }
  verifyDots('B',[.160,.072,.041].map((v,i)=>[40+175*i,164-140*v/.160]));
  verifyDots('E',[[.9,990],[1.8,540],[.6,1450]].map(([gap,charge])=>
    [40+350*(gap/.9-.5)/1.5,164-133*(charge-90)/9/200]));
  const kappa=.05*8e-6/.2;
  almost(kappa,2e-6);
  [.160,.072,.041].forEach((angle,i)=>almost(angle*kappa/.05,[6.4e-6,2.88e-6,1.64e-6][i]));
  assert.ok(.158/4>=.039&&.162/4<=.043&&.158/2>.043);
  const q=.5*18e-9*.1;
  almost((.86e-9-q)/20,-2e-12);
  almost((9.02-8.82)/.1,2);
  almost(9-2*.5/10+.02,8.92);
  const V=9,S=.01,d=.9e-3,C=(990-90)*1e-12/V,eps=C*d/S;
  almost(C,1e-10);almost(eps,9e-12);almost(q,C*V);
  almost((eps*S/.0006+10e-12)*V,1440e-12);
  almost(1e8*(C+10e-12),.011);
  assert.ok(Math.exp(-.001)>.99&&Math.exp(-1)<.99);
  const U=q*q/(2*C), E=V/d, F=q*E/2, k=1e-5/.0001;
  almost(U,4.05e-9);almost(V*q*1e6/.20,.0405);
  almost(F,4.5e-6);almost(F/k,45e-6);
  almost(F*d,U);
  almost(eps*S*V**2/2*(1/d-1/(2*d)),U/2);
  almost(V*(-q/2)+U/2,-U/2);
  almost(q*q/(4*C),U/2);
  almost(V*q-(2*U-U),U);
  // Integrate attraction over displacement, independent of the work formula.
  let work=0;
  for(let i=0;i<30000;i++){
    const gap=d*(1+(i+.5)/30000);
    work+=.5*eps*S*(V/gap)**2*d/30000;
  }
  almost(work,U/2);
  const effective=k-2*F/d;
  almost(effective,.09);
  const fivePeriods=K=>10*Math.PI*Math.sqrt(1e-4/K);
  assert.ok(fivePeriods(k)<1.043&&Math.abs(fivePeriods(effective)-1.048)<.005);
  almost(.5*eps*E**2*S*d,U);almost(.5*eps*E**2,F/S);
  const c=30/((108-8)*1e-9),intensity=c*eps*100**2;
  almost(intensity,27);
  const absorbed=intensity*.02*.8*10;
  almost(absorbed/20,.216);almost(8-absorbed,3.68);
  assert.ok(Math.abs(absorbed-.22*20)<.02*20);
  const pressure=d=>Math.PI**2*1.054571817e-34*299792458/(240*d**4);
  close(pressure(1e-7),13,.01);
  almost(pressure(1e-8)/pressure(1e-7),1e4);
  close(1.01**-4,.961,.0005);close(.99**-4,1.041,.0005);
  console.log('PASS: episode 18 torsion, leakage, capacitance, energy, force, stiffness, heat and Casimir limits.');
}


// Guided derivations, episode 7 E/H and episode 8 G/H.
{
  close(-200+200,0,1e-12); close(200-200,0,1e-12);
  close(200+300,500,1e-12); assert.ok(200/300<200/(400-200));
  close(600/300+400/400,3,1e-12); close(1000/400,2.5,1e-12);
  const qs=[600,-300],ts=[400,200],t0=300;
  const auxiliary=qs.map((q,i)=>t0*q/ts[i]);
  close(auxiliary.reduce((a,b)=>a+b,0),0,1e-12);
  const a=2,tau=4,A=3,cL=5,cR=3,D=a*a/(2*tau);
  close((cL*A*a/2-cR*A*a/2)/(A*tau),-D*(cR-cL)/a,1e-12);
  const zeta=6*Math.PI*1e-3*0.5e-6,NA=6.007988063386661e23,kT=8.31*293/NA;
  close(kT/zeta,4.3e-13,1e-24);
  const m=4/3*Math.PI*(0.5e-6)**3*100,g=9.81,h=8e-6;
  const ratio=Math.exp(-m*g*h/kT);
  close(250*ratio,90.70,.02);
  close(Math.log(1/ratio)/h,m*g/kT,1e-8);
  console.log('PASS: guided heat sums, reversible auxiliary heat exchanges, random-walk flux and sedimentation equilibrium.');
}
