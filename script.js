"use strict";
const headers=["Date", "Location", "Measurement", "Demo flag"];
const filename='ecomonitor-sample.csv';
const $=id=>document.getElementById(id);
const count=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(n);
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:0;
const normalize=(v)=>String(v).trim().toLowerCase();
function node(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function output(metrics,bars,rows,labels,status,note){
 for(let i=0;i<3;i++){$('label-'+i).textContent=labels[i];$('metric-'+i).textContent=metrics[i];}
 $('status').textContent=status+(note?' '+note:'');
 $('bars').replaceChildren();
 const width=Math.max(1,...bars.map(r=>r[1]));
 for(const [label,n,display] of bars){
  const li=node('li');const rail=node('progress',null,'rail');rail.setAttribute('aria-hidden','true');rail.max=width;rail.value=n;
  li.append(node('span',label),rail,node('span',display));$('bars').append(li);
 }
 $('chart-empty').hidden=bars.length>0;
 const body=$('table-body');body.replaceChildren();
 for(const values of rows){const tr=node('tr');values.forEach((v,i)=>{const cell=node(i===0?'th':'td',String(v));if(!i)cell.scope='row';tr.append(cell);});body.append(tr);}
 $('table-empty').hidden=rows.length>0;
 $('export').disabled=!rows.length;
 exportable=rows;
}
function csv(rows){
 return rows.map(row=>row.map(v=>{
  let s=String(v);
  if(typeof v==='string'&&/^\s*[+@=\-]/u.test(s))s="'"+s;
  return '"'+s.replace(/"/gu,'""')+'"';
 }).join(',')).join('\r\n')+'\r\n';
}
let exportable=[];
$('export').addEventListener('click',()=>{
 if(!exportable.length)return;
 const url=URL.createObjectURL(new Blob([csv([headers,...exportable])],{type:'text/csv;charset=utf-8'}));
 const a=node('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
});

const sample=[
 ['2026-05-01','Riverside',18,38,11],['2026-05-01','Town Centre',35,65,24],
 ['2026-05-02','Riverside',23,43,15],['2026-05-02','Town Centre',37,72,29],
 ['2026-05-03','Riverside',20,49,17],['2026-05-03','Town Centre',42,80,34],
 ['2026-05-04','Riverside',30,56,19],['2026-05-04','Town Centre',50,90,38]
];
const pollutants={pm25:2,pm10:3,no2:4};
function refresh(){
 const location=$('location').value,index=pollutants[$('pollutant').value];
 const field=$('threshold'), limit=field.valueAsNumber;
 const valid=Number.isFinite(limit)&&limit>=0&&limit<=1000;
 field.setAttribute('aria-invalid',String(!valid));
 const rows=sample.filter(row=>!location||row[1]===location);
 const values=rows.map(row=>row[index]),groups=new Map();
 for(const [date,,...rest] of rows){
  const group=groups.get(date)||[];group.push(rest[index-2]);groups.set(date,group);
 }
 const bars=[...groups].map(([date,list])=>[date.slice(5),avg(list),count(avg(list))+' µg/m³']);
 const table=rows.map(row=>[row[0],row[1],row[index],!valid?'No valid threshold':row[index]>limit?'Above threshold':'At or below threshold']);
 output([count(avg(values))+' µg/m³',count(Math.max(...values))+' µg/m³',valid?count(values.filter(x=>x>limit).length):'—'],
 bars,table,['Mean','Highest reading','Above demo threshold'],
 rows.length+' sample measurements.'+(!valid?' Threshold must be 0–1000 µg/m³.':''),
 'This comparison is not an official standard and not health advice.');
}
for(const id of ['location','pollutant','threshold'])$(id).addEventListener('input',refresh);
$('reset').addEventListener('click',()=>{$('location').value='';$('pollutant').value='pm25';$('threshold').value='30';refresh();});
refresh();
