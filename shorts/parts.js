// 캐릭터, 티백, 말풍선 등 모든 편이 함께 쓰는 그림 부품
const L='#2e1712';
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const st=(w=7)=>`stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const DEFS=`<defs>
<linearGradient id="mesh" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#f0d6a8"/></linearGradient>
<linearGradient id="side" x1="0" x2="1"><stop stop-color="#dcb57c"/><stop offset="1" stop-color="#b98647"/></linearGradient>
<linearGradient id="apron" x1="0" x2="1"><stop stop-color="#7c2c27"/><stop offset="1" stop-color="#5a1f1c"/></linearGradient>
<linearGradient id="night" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#2b2350"/><stop offset="1" stop-color="#6b3a4e"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffe2a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
<pattern id="dot" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="13" cy="13" r="5" fill="#fff" opacity=".28"/></pattern>
</defs>`;
// 티백: 원점은 바닥 가운데, 높이 150
function bag(x,y,s=1,rot=0,o={}){
 const face=o.face?`<g fill="${L}"><ellipse cx="-38" cy="-62" rx="6" ry="9"/><ellipse cx="0" cy="-58" rx="6" ry="9"/></g><path d="M-28-45q9 11 19 1" fill="none" ${st(5)}/><circle cx="-52" cy="-46" r="7" fill="#f59a78"/><circle cx="14" cy="-42" r="7" fill="#f59a78"/>`:'';
 const legs=o.legs?`<g fill="none" ${st(8)}><path d="M-32-4l${o.legs*-14} 34h-14M8 0l${o.legs*16} 34h-14"/><path d="M-62-52l-24 ${o.legs*14}M52-46l26 ${o.legs*-18}"/></g>`:'';
 return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${legs}
 <path d="M0-150C-6-178 26-176 32-200" fill="none" ${st(5)}/><path d="M22-226l34 6-6 32-34-6z" fill="${o.tag||'#ef8a2b'}" ${st(5)}/>
 <path d="M0-150 22 0 86-32z" fill="url(#side)" ${st()}/><path d="M12-62 78-52 86-32 22 0z" fill="#8f3c17"/><circle cx="38" cy="-40" r="9" fill="#e07a22"/><circle cx="60" cy="-38" r="8" fill="#5a1614"/><circle cx="34" cy="-19" r="8" fill="#5a1614"/>
 <path d="M0-150-88-20 22 0z" fill="url(#mesh)" ${st()}/><path d="M-70-38Q-30-${o.face?34:62} 14-${o.face?30:52}L20-3-82-21z" fill="#c9631d"/>
 <g><circle cx="-52" cy="-29" r="9" fill="#f7a23e"/><circle cx="-14" cy="-21" r="9" fill="#f7a23e"/><ellipse cx="-33" cy="-26" rx="9" ry="7" fill="#6d1d1a"/><ellipse cx="6" cy="-18" rx="8" ry="6" fill="#6d1d1a"/>${o.face?'':'<circle cx="-30" cy="-43" r="8" fill="#f7a23e"/><ellipse cx="-8" cy="-41" rx="9" ry="7" fill="#6d1d1a"/>'}</g>
 <path d="M0-150-88-20 22 0zM0-150 22 0 86-32z" fill="none" ${st()}/>${face}</g>`}
const arm=(d,c='#f3a33f')=>`<path d="${d}" fill="none" stroke="${L}" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>`;
const skin='#ffd9b8';
const hand=(x,y,r=0,fist)=>`<g transform="translate(${x} ${y}) rotate(${r})">${fist?`<rect x="-36" y="-34" width="72" height="66" rx="28" fill="${skin}" ${st()}/><path d="M-12-30v22M10-30v22" ${st(5)}/>`:`<path d="M-30 22C-44-6-36-30-28-44c8-10 18-2 16 8 0-16 20-20 20 0 4-12 22-10 20 6l-2 10c8-12 24-6 18 8-8 22-20 34-34 38z" fill="${skin}" ${st()}/>`}</g>`;
function person(x,y,s,o){
 const e=o.eyes||'open',m=o.mouth||'smile';
 const eye=ex=>e==='happy'?`<path d="M${ex-20}-556q20-28 40 0" fill="none" ${st(9)}/>`:`<g><ellipse cx="${ex}" cy="-560" rx="17" ry="24" fill="${L}"/><circle cx="${ex+6}" cy="-569" r="7" fill="#fff"/><circle cx="${ex-5}" cy="-549" r="4" fill="#fff"/></g>`;
 const mouths={smile:`<path d="M-24-508q26 26 52 0" fill="none" ${st(7)}/>`,open:`<path d="M-28-514h60q-4 46-30 46t-30-46z" fill="#8c2420" ${st(7)}/><path d="M-14-480q16-14 32 0-8 12-16 12t-16-12z" fill="#f27e73"/>`,wry:`<path d="M-24-500q14-16 26-2t26-6" fill="none" ${st(7)}/>`,grin:`<path d="M-34-516q36 14 72 0-4 42-36 42t-36-42z" fill="#fff" ${st(7)}/>`};
 const brow=o.brow==='sad'?`<path d="M-72-608l36-14M42-622l36 14" ${st(8)}/>`:o.brow==='firm'?`<path d="M-74-618l38 14M42-604l38-14" ${st(8)}/>`:`<path d="M-72-612q18-14 36-4M40-616q18-10 36 4" fill="none" ${st(8)}/>`;
 return `<g transform="translate(${x} ${y}) scale(${s})">
 ${o.legs===false?'':`<ellipse cx="0" cy="6" rx="170" ry="24" fill="#000" opacity=".18"/><path d="M-78-190h70l-6 180h-58zM8-190h70l-6 180h-58z" fill="#3d4a6b" ${st()}/><path d="M-96 4q-4-38 40-34 42 0 42 34zM14 4q0-34 42-34 44-4 40 34z" fill="#fff" ${st()}/>`}
 ${o.back||''}
 <path d="M-34-470h68v60h-68z" fill="${skin}" ${st()}/>
 <path d="M-104-396q8-36 60-40h88q52 4 60 40l16 236h-240z" fill="#f3a33f" ${st()}/>
 <path d="M-62-436v64h124v-64" fill="none" stroke="${L}" stroke-width="26"/><path d="M-62-436v64h124v-64" fill="none" stroke="#7c2c27" stroke-width="13"/>
 <path d="M-74-372h148l36 262q-110 28-220 0z" fill="url(#apron)" ${st()}/><path d="M-54-252h108v62q-54 26-108 0z" fill="#8f3a33" ${st(6)}/>
 <g transform="translate(-4 -280) scale(.42)"><path d="M0-150-88-20 22 0 86-32zM0-150 22 0" fill="#ffe7bd" ${st(12)}/></g>
 <circle cx="-138" cy="-550" r="24" fill="${skin}" ${st()}/><circle cx="142" cy="-550" r="24" fill="${skin}" ${st()}/>
 <path d="M-140-580C-146-470-84-440 2-440S150-470 144-580C140-690-136-690-140-580z" fill="${skin}" ${st()}/>
 <path d="M-142-572c-6-70 30-100 62-104 60-20 120-16 168 6 40 10 62 50 56 98-14-24-30-44-40-60-30 14-70 16-96 2-34 18-70 14-92 4-22 12-44 30-58 54z" fill="#4a2a1f" ${st()}/>
 <path d="M-150-634c-50-60 0-130 62-128 30-50 150-54 184-4 68-6 106 74 56 132-90-36-210-36-302 0z" fill="#fff" ${st()}/><path d="M-154-630q156-62 308 0l-4 34q-150-56-300 0z" fill="#ffe7bd" ${st()}/><path d="M-70-740q-24 24-22 54M20-764q-8 30 0 60M100-734q18 22 16 46" fill="none" stroke="#d9cdb8" stroke-width="6" stroke-linecap="round"/>
 ${eye(-54)}${eye(60)}${brow}<ellipse cx="-92" cy="-516" rx="24" ry="14" fill="#f8a58a"/><ellipse cx="98" cy="-516" rx="24" ry="14" fill="#f8a58a"/>${mouths[m]}
 ${o.sweat?`<path d="M172-650q26 36 0 50-26-14 0-50z" fill="#8fd3f0" ${st(5)}/>`:''}
 ${o.arms||''}</g>`}
const cap=(t,sub='')=>`<text x="540" y="330" text-anchor="middle" font-size="${t.length>13?82:t.length>9?92:150}" fill="#fff" stroke="${L}" stroke-width="26" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
function bubble(cx,cy,w,h,lines,tx,ty,fs=58){const y0=cy-(lines.length-1)*fs*.66+fs*.35;
 return `<path d="M${tx} ${ty}L${cx+(tx-cx)*.35-38} ${cy+h/2-26}h76z" fill="#fff" ${st(9)}/><rect x="${cx-w/2}" y="${cy-h/2}" width="${w}" height="${h}" rx="${Math.min(h/2,90)}" fill="#fff" ${st(9)}/><path d="M${tx+(cx-tx)*.06} ${ty+(cy+h/2-ty)*.12}L${cx+(tx-cx)*.35-28} ${cy+h/2-12}h56z" fill="#fff"/>`+lines.map((l,i)=>`<text x="${cx}" y="${y0+i*fs*1.32}" text-anchor="middle" font-size="${fs}" fill="${L}">${l}</text>`).join('')}
const rays=(cx,cy,c)=>Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,b=a+.13;return `<path d="M${cx} ${cy}L${cx+2200*Math.cos(a)} ${cy+2200*Math.sin(a)}L${cx+2200*Math.cos(b)} ${cy+2200*Math.sin(b)}z" fill="${c}"/>`}).join('');
module.exports={L,R,st,DEFS,bag,arm,hand,person,cap,bubble,rays};
