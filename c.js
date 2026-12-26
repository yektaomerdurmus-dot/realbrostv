const {chromium}=require('playwright');const fs=require('fs');fs.mkdirSync('o',{recursive:true});(async()=>{const b=await chromium.launch();const S='https://realbrostv.com/';
const cek=async(ad,url,vp,uzun,dpr,mob)=>{const c=await b.newContext({viewport:vp,deviceScaleFactor:dpr,isMobile:mob,hasTouch:mob,locale:'tr-TR',timezoneId:'Europe/Istanbul',reducedMotion:'reduce',serviceWorkers:'block'});const p=await c.newPage();await p.goto(S+url,{waitUntil:'load'});await p.waitForTimeout(3000);
if(uzun){for(let y=0;y<uzun+800;y+=500){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(350)}await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(800);
 // alt cubugu ayri al
 await p.screenshot({path:`o/${ad}_ilk.png`});
 await p.evaluate(()=>{for(const e of document.querySelectorAll('body *')){if(getComputedStyle(e).position==='fixed')e.style.visibility='hidden'}});
 const h=await p.evaluate(()=>document.documentElement.scrollHeight);await p.screenshot({path:`o/${ad}.png`,fullPage:true,clip:{x:0,y:0,width:vp.width,height:Math.min(h,uzun)}})}
else await p.screenshot({path:`o/${ad}.png`});await c.close()};
const T={width:390,height:844};
await cek('t_ana','',T,2400,3,true);await cek('t_arda','#/k/ARDA%20G%C3%9CLER',T,1700,3,true);await cek('t_nba','#/k/NBA',T,1700,3,true);await cek('t_mac','#/maclar',T,1700,3,true);await cek('t_kanal','kanal.html',T,2000,3,true);
await cek('tablet','',{width:820,height:1180},0,2,true);await cek('laptop','',{width:1440,height:900},0,2,false);
const c=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1.5,locale:'tr-TR',timezoneId:'Europe/Istanbul'});const p=await c.newPage();await p.goto(S+'tv.html');await p.waitForTimeout(4000);const k=async(...t)=>{for(const x of t){await p.keyboard.press(x);await p.waitForTimeout(400)}};
await k('ArrowRight');await p.waitForTimeout(1500);await p.screenshot({path:'o/tv_1_manset.png'});await k('Enter');await p.waitForTimeout(1500);await p.screenshot({path:'o/tv_2_haber.png'});await k('Escape','Escape');await k(...Array(7).fill('ArrowDown'));await p.waitForTimeout(800);await p.screenshot({path:'o/tv_3_maclar.png'});await k('ArrowDown');await p.waitForTimeout(3000);await p.screenshot({path:'o/tv_4_videolar.png'});await k('ArrowUp','ArrowUp','ArrowUp','ArrowUp','ArrowUp');await p.waitForTimeout(2500);await p.screenshot({path:'o/tv_5_nba.png'});
await b.close()})()
