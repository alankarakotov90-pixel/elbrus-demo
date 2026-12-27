const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[<>"'&]/g,a=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[a]));
const shapes={
tree:['Ёлка','<path fill="#98582c" d="M22 33h6v15h-6z"/><path fill="#157357" d="M25 2L8 24h7L4 40h42L35 24h7Z"/><path fill="#55ac74" d="M25 2L10 22h15Z"/>'],
moon:['Месяц','<path fill="#7067b4" d="M34 4A22 22 0 1 0 46 35A19 19 0 0 1 34 4"/>'],
star:['Звезда','<path fill="#ffbf3b" stroke="#96630e" stroke-width="1.5" d="M25 2l7 14 15 3-11 11 2 16-13-7-14 7 3-16L3 19l15-3Z"/>'],
tent:['Палатка','<path fill="#3486ba" d="M2 42L19 9 32 9 49 42Z"/><path fill="#70bad6" d="M2 42L19 9 36 42Z"/><path fill="#164a69" d="M10 42L19 23 28 42Z"/>'],
flag:['Флаг','<path stroke="#163c59" stroke-width="4" stroke-linecap="round" d="M11 46V5"/><path fill="#e24f40" d="M13 5L47 16 13 29Z"/>'],
apple:['Яблоко','<path fill="#2c7040" d="M24 17q-3-15 17-14-2 12-17 14"/><path stroke="#6b4a32" stroke-width="3" d="M25 18L20 4"/><path fill="#e14e40" d="M25 16C4 3-1 35 17 45Q23 47 25 44Q31 48 36 44C53 24 43 7 25 16Z"/><path stroke="#ffdad7" stroke-width="3" stroke-linecap="round" d="M12 27L15 22"/>'],
rock:['Камень','<path fill="#546779" d="M1 40L9 16 25 8 40 14 49 40Z"/><path fill="#8b9caf" d="M9 16L25 8 40 14 26 26Z"/><path fill="#374c5f" d="M26 26L40 14 49 40 22 40Z"/>'],
cone:['Шишка','<path fill="#98562d" d="M25 2Q46 20 40 38Q25 54 10 38Q4 20 25 2"/><path fill="none" stroke="#efbc7c" stroke-width="3" d="M16 15L25 21 34 15M11 24L19 29 25 25 31 29 39 24M13 34L19 38 25 34 31 38 37 34"/>'],
start:['Старт','<circle cx="25" cy="25" r="22" fill="#146248"/><circle cx="25" cy="25" r="13" fill="#fff"/><circle cx="25" cy="25" r="8" fill="#fdc551"/>']
};
function icon(k){return k==='.'?'':!shapes[k]?`<strong>${esc(k)}</strong>`:`<span role="img" aria-label="${shapes[k][0]}" class="sym"><svg aria-hidden="true" viewBox="0 0 50 50">${shapes[k][1]}</svg></span>`}
function series(s){return '<div class="symbols">'+s.split(' ').map(icon).join('')+'</div>'}
function answer(s){return s.startsWith('@')?series(s.slice(1)):/[↑→]/.test(s)?'<span class="directions">'+esc(s)+'</span>':esc(s)}
function diagram(s){
let [type,raw]=s.split(':'),[a,h]=raw.split(';'), body=type==='row'?series(a):type==='code'?'<div class="code">'+a.split(' ').map(e=>'<span>'+icon(e.split('=')[0])+' = '+esc(e.split('=')[1])+'</span>').join('')+'</div>'+series(h):
'<div class="grid">'+a.split(' / ').join(' ').split(' ').map(k=>'<div class="cell">'+icon(k)+'</div>').join('')+'</div>'+(h?'<div class="directions">'+esc(h)+'</div><small>Старт — кружок с точкой</small>':'');
return '<div class="visual">'+body+'</div>'
}
const route=[[196,463],[252,424],[310,398],[351,364],[411,336],[383,305],[339,277],[362,246],[416,227],[456,201],[430,167],[388,138],[411,92]];
function mountain(n=0,banner=false){
 const positions=route.map(p=>p.join(','));
 let forest=(start,y,amount,space,sz,clr)=>Array.from({length:amount},(_,i)=>`<g fill="${clr}" transform="translate(${start+i*space} ${y+14*Math.sin(i/2)-i/amount*26}) scale(${sz*(.7+Math.sin(i*i+1)*.31)})"><path d="M-3 5v-15h-25l15-23h-9l13-21h-6L0-85 15-54H9l13 21h-9l15 23H3V5Z"/></g>`).join('');
 let pt=route[n],pr=route[Math.max(0,n-1)],dy=n===12?-13:0;
 const scene=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${banner?'0 12 720 510':'55 2 610 518'}" preserveAspectRatio="${banner?'xMidYMax slice':'xMidYMax meet'}" role="img" aria-label="Снежные вершины Эльбруса. Пройдено этапов из двенадцати — ${n}">
 <defs><linearGradient id="snow" x2="0.22" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#c1dfed"/></linearGradient><linearGradient id="wall" x2="0.3" y2="1"><stop stop-color="#5092bb"/><stop offset="1" stop-color="#15517a"/></linearGradient></defs>
 <circle cx="552" cy="119" r="99" fill="#ffda81"/><circle cx="552" cy="119" r="84" fill="#ffd065"/>
 <path fill="#fff" opacity=".8" d="M24 155q33-42 77-28 32-64 97-11 51-9 63 39ZM510 175q13-27 56-23 32-42 79-19 65-19 83 42Z"/>
 <path d="M168 75q13-3 23 7 7-11 20-11M232 45q9-2 16 4 7-9 14-7M633 76q9-2 16 4 7-9 14-7" stroke="#27516c" stroke-width="3.6" stroke-linecap="round" fill="none"/>
 <path fill="#a2cde0" d="M0 235l54-24 34 12 28-14 64 34 35-6 97 38 256-59 83-24 37 12 57-18v300H0Z"/>
 <path fill="url(#wall)" d="M0 377L139 282 202 209 261 162 300 128 333 132 361 144 389 102 413 89 444 99 495 143 538 170 591 238 648 269 743 315V480H0Z"/>
 <path fill="url(#snow)" d="M60 342L202 209 261 162 300 128 333 132 361 144 389 102 413 89 444 99 495 143 538 170 591 238 662 279 579 253 544 216 557 251 515 219 473 202 482 238 427 199 403 182 364 206 345 229 306 224 254 276 264 240 233 252 185 300 192 273 132 321 147 292Z"/>
 <path fill="#88b8d2" d="M412 90L380 158 348 177 311 207 344 160 368 134 385 110ZM419 92L468 130 495 143 539 184 479 154 460 136 470 165 433 137ZM299 129L274 172 214 215 236 191ZM324 131L359 144 329 161Z"/>
 <path fill="#2b729c" d="M411 120L405 180 369 219 311 255 355 201 377 185ZM491 168L553 214 581 265 558 245Z"/>
 <path fill="#11496e" d="M439 214L525 286 487 236 588 312 721 353 723 448 476 357 380 336 451 301 395 317 478 254ZM268 253L211 354 65 404 107 365Z"/>
 <path d="M0 320L45 302 143 344 212 337 319 386 453 351 504 357 578 311 722 258V530H0Z" fill="#438e86"/>
 <path d="M0 341L88 338 241 392 336 409 484 373 620 315 722 301V530H0Z" fill="#21675e"/>
 ${forest(472,383,26,12,.84,'#21675e')}${forest(16,372,16,13,.63,'#21675e')}
 <path fill="#79bd8e" d="M0 409Q132 373 232 405T440 392Q553 360 720 380V530H0Z"/>
 <path fill="#43946e" d="M0 412Q133 389 300 450Q455 465 720 341V530H0Z"/>
 <path fill="#184e52" d="M0 445Q138 432 316 477Q483 486 733 397L732 540H0Z"/>
 ${forest(40,455,5,21,1.27,'#184e52')}${forest(493,452,11,26,1.28,'#184e52')}
 <path fill="#0b3946" d="M0 487Q116 466 212 489Q500 515 720 436V541H0Z"/>
 ${forest(581,500,8,22,1.9,'#0b3946')}${forest(0,511,5,28,1.55,'#0b3946')}
 <path d="M92 530L142 500 197 464" fill="none" stroke="#edba62" stroke-width="15"/>
 <polyline points="${positions.join(' ')}" fill="none" stroke="#18516b" stroke-opacity=".43" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
 <polyline points="${positions.join(' ')}" fill="none" stroke="#fff9dc" stroke-width="5" stroke-dasharray="6 10" stroke-linecap="round"/>
 <polyline points="${positions.slice(0,n+1).join(' ')}" fill="none" stroke="#ffd053" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
 ${route.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="${j%3===0?10:6}" stroke="#164f61" stroke-width="3" fill="${j<=n?'#ffc23f':'#fff'}"/>`).join('')}
 <path d="M411 94V33" stroke="#1b4255" stroke-linecap="round" stroke-width="5"/><path d="M413 33Q427 24 445 33T481 35Q457 67 429 59L413 61Z" fill="#ee6040"/>
 <g transform="translate(${pt[0]} ${pt[1]+dy})">${n&&!banner?`<animateTransform attributeName="transform" type="translate" dur=".45s" from="${pr[0]} ${pr[1]}" to="${pt[0]} ${pt[1]+dy}"/>`:''}
 <circle r="20" fill="#ffcb4b" stroke="#fff" stroke-width="5"/><path d="M0-12L4-4L13-3L6 3L8 12L0 7L-8 12L-6 3L-13-3L-4-4Z" fill="#133b51"/></g>
 <g transform="translate(390 426)"><path d="M-48 18L-12-29 13-27 53 18Z" fill="#ed813e"/><path fill="#ffd37a" d="M-48 18L-12-29 21 18Z"/><path fill="#113c4f" d="M-32 18L-12-12 5 18Z"/></g>
 </svg>`;
 return scene
}
function medal(i){return `<svg class="medal" viewBox="0 0 50 58" aria-hidden="true"><path fill="${['#55ad90','#346c97','#ec9248'][i-1]}" d="M5 0H18L27 17 35 0H47L34 25H19Z"/><circle fill="${['#ffcd61','#d4e4ef','#edb693'][i-1]}" cx="25" cy="36" r="21"/><circle cx="25" cy="36" r="16.5" stroke="#12364a" stroke-opacity=".27" stroke-width="1.5" fill="none"/><text x="25" y="43" font-size="21" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#153d55">${i}</text></svg>`}
