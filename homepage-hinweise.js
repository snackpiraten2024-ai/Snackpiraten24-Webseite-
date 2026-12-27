/* Snack-Piraten: öffentliche, aus dem Geschäftskalender freigegebene Schließungshinweise. */
(() => {
  'use strict';
  const allowed=new Set(['Einige Standorte','Alle Standorte','Sterzhausen','Sterzhausen – Kiosk 1','Sterzhausen – Kiosk 2','Marburg-Wehrda','Gladenbach','Staufenberg','Bischoffen-Niederweidbach','Lixfeld']);
  const dayMs=86400000;
  const validDate=s=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
  function berlinDay() {
    const parts=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const get=t=>parts.find(p=>p.type===t).value;
    return get('year')+'-'+get('month')+'-'+get('day');
  }
  const format=s=>s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4);
  const lastDay=s=>new Date(Date.parse(s+'T00:00:00Z')-dayMs).toISOString().slice(0,10);
  let entries=[];
  function render() {
    const host=document.getElementById('sp-calendar-hinweise');
    if(!host)return;
    const today=berlinDay(), seen=new Set(), fragment=document.createDocumentFragment();
    for(const entry of entries) {
      if(!entry||!allowed.has(entry.location)||!validDate(entry.start)||!validDate(entry.endExclusive)||entry.start>=entry.endExclusive||today>=entry.endExclusive)continue;
      if(Date.parse(entry.start)-Date.parse(today)>14*dayMs)continue;
      // The manually authorised New Year notice is already visible on both pages.
      if(entry.location==='Einige Standorte'&&entry.start==='2026-12-31'&&entry.endExclusive==='2027-01-03'&&document.getElementById('sp-silvester-hinweis')&&!document.getElementById('sp-silvester-hinweis').hidden)continue;
      const key=[entry.location,entry.start,entry.endExclusive].join('|');
      if(seen.has(key))continue;
      seen.add(key);
      const aside=document.createElement('aside');
      aside.setAttribute('aria-label','Hinweis zu den Öffnungszeiten');
      aside.style.cssText='background:#8c263b;color:#fff;padding:17px 0;border-bottom:3px solid #e8ad62';
      const inner=document.createElement('div');inner.className='wrap';
      const title=document.createElement('strong');title.style.cssText='display:block;font-size:clamp(17px,2.4vw,23px);line-height:1.35';title.textContent='🚨 Aufgepasst: Standort-Hinweis';
      const p=document.createElement('p');p.style.cssText='font-size:clamp(15px,2vw,17px);line-height:1.5;margin:6px 0 0';
      const dates=entry.start===lastDay(entry.endExclusive)?'Am '+format(entry.start):'Vom '+format(entry.start)+' bis einschließlich '+format(lastDay(entry.endExclusive));
      p.textContent=dates+(entry.location==='Einige Standorte'?' bleiben einige unserer Standorte geschlossen.':entry.location==='Alle Standorte'?' bleiben alle unsere Standorte geschlossen.':' bleibt unser Standort '+entry.location+' geschlossen.')+' Vielen Dank für euer Verständnis!';
      inner.append(title,p);aside.appendChild(inner);fragment.appendChild(aside);
    }
    host.replaceChildren(fragment);
  }
  fetch('homepage-hinweise.json',{cache:'no-cache'}).then(response=>{if(!response.ok)throw Error('Hinweisdatei nicht verfügbar');return response.json();}).then(data=>{if(data&&data.version===1&&Array.isArray(data.closures)){entries=data.closures.slice(0,100);render();setInterval(render,60000);}}).catch(()=>{});
})();
