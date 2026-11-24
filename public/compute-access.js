"use strict";
const form=document.getElementById("energy");
const out=document.getElementById("result");
form.addEventListener("submit",event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 const fields=["count","watts","other","hours","pue","rate"];
 const [count,watts,other,hours,pue,rate]=fields.map(k=>form.elements.namedItem(k).valueAsNumber);
 if(![count,watts,other,hours,pue,rate].every(Number.isFinite)||!Number.isInteger(count)||count<0||watts<0||other<0||hours<0||pue<1||rate<0){out.textContent="Enter valid non-negative inputs and PUE at least 1.";return;}
 const kw=(count*watts/1000+other)*pue,kwh=kw*hours,cost=kwh*rate;
 if(![kw,kwh,cost].every(Number.isFinite)){out.textContent="Calculation exceeds supported range.";return;}
 const n=new Intl.NumberFormat("en-US",{maximumFractionDigits:2});
 const usd=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"});
 out.textContent=n.format(kw)+" kW; "+n.format(kwh)+" kWh; "+usd.format(cost)+" estimated electricity cost.";
});
