import assert from 'node:assert/strict';
const close=(actual,expected,tol)=>assert.ok(Math.abs(actual-expected)<=tol,actual+' != '+expected);
const n=1.2505,mix=1.2572,o=1.4290,x=1.7840;
close((mix-n)/n*100,.536,.001);
close((mix-n)/(o-n)*100,3.75,.01);
close((mix-n)/(x-n)*100,1.256,.002);
close(.79*(mix-n)/(x-n)*100,.992,.002);
close(28*x/n,39.9,.05);
const f=5000/(2*2.5);
const cN=2*f*(92.25-5)/500,cX=2*f*(84.70-5)/500;
close(cN,349,.001);close(cX,318.8,.001);close(cX/cN,.9135,.0001);
close(Math.log2(2.64),1.401,.001);
close(Math.log2(3.17),1.664,.002);
close(293*3.17/2,464.4,.05);
const P=100000,rN=1.150,rX=1.640;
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
