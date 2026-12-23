import assert from 'node:assert/strict';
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
 close(h,6.624e-34,1e-45);close(W,3.20e-19,4e-22);close(W/h,4.83e14,1e12);
 console.log('PASS: episode 2 astronomical and terrestrial light speed, interference, refraction, rotating mirror, electromagnetic wave, ether test and photoelectric data.');
}
