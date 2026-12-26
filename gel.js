/* The gel machine as a technical drawing. scene(t) paints one moment, t in seconds. The player is at the bottom */
(() => {
const I="#17181a",A="#bc8000",G="#e0a52e",M="#85888f",H="#c9cbd0",P="#f4f4f5";
const cl=x=>Math.min(1,Math.max(0,x)),sm=x=>(x=cl(x),x*x*x*(x*(6*x-15)+10)),mix=(a,b,t)=>a+(b-a)*t,out=x=>1-(1-cl(x))**4;
const T=[0,3.4,7.6,11.2,15];
const tx=(x,y,t,s=22,w=500,an="start",c=I,o=1)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${an}" fill="${c}" opacity="${o}">${t}</text>`;
const L=(d,c=I,w=2,x="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
function board(dot){let o=`<g transform="translate(80 372)"><rect width="330" height="26" rx="5" fill="#fff" stroke="${I}" stroke-width="2"/><path d="M0 13h330" stroke="${H}" stroke-width="1.5"/>`;
 /* parts on the board, seen from the side */
 for(const[x,w,h]of[[18,26,12],[52,14,20],[74,14,20],[246,34,10],[288,20,24]])o+=`<rect x="${x}" y="${-h}" width="${w}" height="${h}" rx="2" fill="#fff" stroke="${I}" stroke-width="2"/>`;
 o+=`<rect x="118" y="-22" width="96" height="22" rx="3" fill="${I}"/><path d="M124 0v6M136 0v6M148 0v6M160 0v6M172 0v6M184 0v6M196 0v6M208 0v6" stroke="${M}" stroke-width="2.5"/>`;
 if(dot>0){const w=25*dot,h=8.5*dot;o+=`<path d="M${166-w} -23c0 ${-h*1.3} ${w*.5} ${-h*1.5} ${w} ${-h*1.5}s${w} ${h*.2} ${w} ${h*1.5}z" fill="${G}" stroke="${A}" stroke-width="2"/>`;}
 return o+`</g>`;}
function scale(p,pct,on){const h=52*p;let o=`<g transform="translate(610 322)"><clipPath id="tr"><path d="M8 0h214v44q0 16-16 16H24q-16 0-16-16z"/></clipPath><path d="M8 0h214v44q0 16-16 16H24q-16 0-16-16z" fill="#fff"/>`;
 if(p>0)o+=`<g clip-path="url(#tr)"><path d="M0 ${62-h}q58 ${-15*p} 115 ${-15*p}t115 ${15*p}V62H0z" fill="${G}"/><path d="M0 ${62-h}q58 ${-15*p} 115 ${-15*p}t115 ${15*p}" fill="none" stroke="${A}" stroke-width="2.5"/></g>`;
 o+=L("M8 0h214v44q0 16-16 16H24q-16 0-16-16z")+`<rect x="38" y="60" width="154" height="9" rx="2" fill="${H}" stroke="${I}" stroke-width="2"/><path d="M26 69h178l14 38q2 7-6 7H18q-8 0-6-7z" fill="#fff" stroke="${I}" stroke-width="2"/><rect x="62" y="78" width="106" height="28" rx="6" fill="${I}"/>`+tx(115,100,on?`${pct}%`:"0%",24,600,"middle","#fff");
 return o+`</g>`;}
function machine(x,f,gel,lab,phone){ /* f: 0 old machine, 1 new machine */
 const pipe=mix(86,30,f),tip=306,top=tip-34-pipe-150,rod=mix(74,128,f);
 let o=`<g transform="translate(${x} 0)">`;
 o+=`<path d="M-44 ${top-14}V-10M44 ${top-14}V-10" stroke="${H}" stroke-width="6"/><rect x="-62" y="-32" width="124" height="28" rx="6" fill="#fff" stroke="${I}" stroke-width="2"/><circle cx="-40" cy="-18" r="5" fill="#fff" stroke="${I}" stroke-width="2"/><circle cx="40" cy="-18" r="5" fill="#fff" stroke="${I}" stroke-width="2"/>`;
 o+=`<rect x="-4" y="${top+144}" width="8" height="${pipe+8}" fill="#fff" stroke="${I}" stroke-width="2"/><rect x="-1" y="${top+146}" width="2" height="${pipe+4}" fill="${G}"/>`;
 o+=`<path d="M-11 ${tip-34}h22v10l-7 5v19h-8v-19l-7-5z" fill="${H}" stroke="${I}" stroke-width="2"/>`;
 if(f>0)o+=`<g opacity="${cl(f*1.4)}"><rect x="-47" y="${top+10}" width="94" height="118" rx="15" fill="#e6e7ea" stroke="${I}" stroke-width="2"/>${[0,1,2,3,4,5].map(i=>`<path d="M-47 ${top+34+i*15}h11M36 ${top+34+i*15}h11" stroke="${M}" stroke-width="2"/>`).join("")}</g>`;
 o+=`<path d="M-34 ${top}h68v132q0 7-7 9l-15 5H-12l-15-5q-7-2-7-9z" fill="#fff" stroke="${I}" stroke-width="2"/><path d="M-44 ${top}h88" stroke="${I}" stroke-width="7" stroke-linecap="round"/>`;
 const g0=top+rod;o+=`<path d="M-29 ${g0}h58V${Math.max(g0,top+131)}q0 5-5 7l-13 4H-11l-13-4q-5-2-5-7z" fill="${G}"/>`;
 for(let i=0;i<6;i++)o+=`<path d="M22 ${top+24+i*18}h9" stroke="${M}" stroke-width="2"/>`;
 o+=`<rect x="-7" y="${top-52}" width="14" height="${rod+48}" fill="${H}" stroke="${I}" stroke-width="2"/><rect x="-29" y="${g0-14}" width="58" height="14" rx="3" fill="${I}"/><path d="M-20 ${top-52}h40" stroke="${I}" stroke-width="7" stroke-linecap="round"/>`;
 o+=gel+`</g>`;
 if(lab>0){const c=(y,x0,t,s,e=0)=>{const X=x+76;return `<g opacity="${lab}"><circle cx="${x+x0}" cy="${y}" r="3.5" fill="${I}"/><path d="M${x+x0} ${y}L${X-18} ${y+e}H${X}" fill="none" stroke="${I}" stroke-width="1.5"/>`+tx(X+10,y+e+(phone?6:-1),t,phone?20:21,600)+(phone?"":tx(X+10,y+e+20,s,17,400,"start","#55585e"))+`</g>`};
  o+=c(top+rod-7,14,"Longer piston","reaches the bottom of the tube")+c(top+34,42,"Insulation","keeps the gel cool and thick")+c(tip-34-pipe/2,4,"Shorter pipe","holds less gel",26);}
 return o;}
/* a drop swells, stretches, lets go and falls */
function drop(u,y0,y1){if(u<=0||u>=1)return"";const pear=(y,r,l)=>`<path d="M-2.5 ${y}C-2.5 ${y+l*.5} ${-r} ${y+l*.55} ${-r} ${y+l}a${r} ${r} 0 0 0 ${2*r} 0C${r} ${y+l*.55} 2.5 ${y+l*.5} 2.5 ${y}z" fill="${G}" stroke="${A}" stroke-width="1.4"/>`;
 if(u<.5){const s=out(u/.5);return pear(y0,2.5+3.5*s,2+13*s*s);}
 const v=(u-.5)/.5,y=mix(y0+15,y1,v*v),k=1+.45*v;return `<ellipse cx="0" cy="${y}" rx="${6/Math.sqrt(k)}" ry="${6.6*k}" fill="${G}" stroke="${A}" stroke-width="1.4"/>`;}
function scene(t,phone){t=Math.min(t,14.99);let s=0;while(t>=T[s+1])s++;const u=(t-T[s])/(T[s+1]-T[s]),B=246,W=725;
 let x=B,f=0,dot=0,p=0,pct=0,on=0,gel="",lab=0,cam;
 const V=phone?.98:.53,near=phone?[545,120,360,360*V]:[470,206,500,500*V],full=phone?[s==0||s==3&&u<.52?16:535,20,460,460*V]:[0,-52,1000,530],mid=phone?[430,40,400,400*V]:[250,-10,640,640*V],lerp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
cam=full;
 if(s==0){dot=sm((u-.42)/.3);gel=u>.3&&u<.6?`<path d="M-3 306L-2 ${mix(306,338,out((u-.3)/.12))}h4L3 306z" fill="${G}" opacity="${1-cl((u-.55)/.05)}"/>`:"";}
 if(s==1){dot=1;on=1;x=mix(B,W,sm(u/.26));cam=lerp(full,near,sm((u-.2)/.22));for(let k=0;k<6;k++)gel+=drop((u-.26-k*.115)/.15,306,322+58-40*p);p=cl((u-.36)/.62);p=p*.94;pct=Math.round(30*cl((u-.36)/.58));}
 if(s==2){dot=1;on=1;x=mix(W,520,sm(u/.24));p=.94*(1-sm(u/.2));pct=0;f=sm((u-.24)/.34);lab=cl((u-.56)/.12);cam=lerp(near,mid,sm(u/.28));}
 if(s==3){on=1;f=1;cam=lerp(mid,full,sm(u/.2));x=u<.52?mix(520,B,sm((u-.06)/.2)):mix(B,W,sm((u-.52)/.2));dot=sm((u-.36)/.12);gel=u>.29&&u<.45?`<path d="M-3 306L-2 ${mix(306,338,out((u-.29)/.06))}h4L3 306z" fill="${G}"/>`:u>.76?drop((u-.76)/.16,306,374):"";p=.17*sm((u-.88)/.1);pct=Math.round(5*cl((u-.88)/.1));}
 let o=`<rect x="-20" y="-70" width="1040" height="560" fill="${P}"/><path d="M40 -18h920" stroke="${I}" stroke-width="2"/><path d="M40 -25h920M40 -11h920" stroke="${H}" stroke-width="2"/>`;
 o+=`<path d="M40 436h920" stroke="${I}" stroke-width="2"/><rect x="60" y="398" width="370" height="38" rx="4" fill="#fff" stroke="${I}" stroke-width="2"/>`+board(dot)+scale(p,pct,on)+machine(x,f,gel,lab,phone);
 o+=tx(245,466,"Phone board",23,600,"middle")+tx(725,466,"Extra gel",23,600,"middle");
 return{o,s,u,cam};}

/* ---------- The player ----------
   Plays once when you reach it. The four steps and the button work at any time. With movement turned off it only shows still pictures */
const film = document.querySelector(".film"), pic = film.querySelector(".film-pic"), steps = [...film.querySelectorAll(".film-steps button")], words = film.querySelector(".film-end p"), play = film.querySelector(".film-play");
const phone = window.matchMedia("(max-width: 46rem)"), still = () => document.documentElement.dataset.motion !== "on", STILLS = [2.9, 7.5, 10.6, 14.9], END = 14.98;
const ICON = { Play: '<path d="M7 4.500v15l12-7.500z" fill="currentColor" stroke="none"/>', Pause: '<path d="M8 5v14M16 5v14"/>', "Play again": '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"/>' };
let at = 0, going = false, from = 0;
const label = (t) => { if (play.dataset.is === t) return; play.dataset.is = t; play.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[t]}</svg>${t}`; };
function paint() {
  const r = scene(at, phone.matches);
  pic.setAttribute("viewBox", r.cam.join(" ")); pic.innerHTML = r.o;
  if (words.textContent !== steps[r.s].dataset.say) words.textContent = steps[r.s].dataset.say;
  steps.forEach((b, i) => { b.style.setProperty("--p", i < r.s ? 1 : i === r.s ? (still() ? 1 : r.u) : 0); if (i === r.s) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
  label(going ? "Pause" : at >= END ? "Play again" : "Play");
}
function tick(now) { if (!going) return; at = Math.min(END, (now - from) / 1000); if (at >= END) going = false; paint(); if (going) requestAnimationFrame(tick); }
function go(t) { at = t; going = true; from = performance.now() - at * 1000; paint(); requestAnimationFrame(tick); }
play.addEventListener("click", () => { if (going) { going = false; paint(); } else go(at >= END ? 0 : at); });
steps.forEach((b, i) => b.addEventListener("click", () => { if (still()) { going = false; at = STILLS[i]; paint(); } else go(T[i] + 0.01); }));
phone.addEventListener("change", paint);
at = still() ? STILLS[1] : 0; paint();
const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen.disconnect(); if (!still() && !going && at === 0) go(0); }, { threshold: 0.6 });
seen.observe(film);
})();
