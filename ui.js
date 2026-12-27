'use strict';
const STATIC=!!window.ELBRUS_STATIC, SERVER=window.ELBRUS_SERVER||'';
let info={}, session='', team='', bank=[], answers=[], index=0, rev=0, mode='', result=null, busy=false;
const demo=STATIC?[{title:'Знакомые знаки',prompt:'Найди предмет, который встречается дважды.',view:'row:star tree flag tree',answers:['@flag','@tree','@star','@tent'],key:1,explain:'Ёлка встречается дважды.'},{title:'Тайный рисунок',prompt:'Знаки чередуются. Что будет дальше?',view:'row:tent moon tent moon ?',answers:['@tent','@star','@tree','@moon'],key:0,explain:'После месяца снова палатка.'},{title:'Первые шаги',prompt:'Куда приведут эти команды от старта?',view:'grid:tree . star / . flag . / start . tent;↑ →',answers:['@tree','@tent','@flag','@star'],key:2,explain:'Вверх и вправо — к флагу.'}]:[];
const DEMO_NOTICE='Ответ выбран (в демо-версии проверка правильности отключена)';
// Открытая демо-копия Q01–Q12 из приватного банка: только тексты, сцены, навыки и варианты, без key и explain.
const contestDemo=[
  {"title": "Собираем рюкзак", "skill": "ATT", "prompt": "Все предметы лежат парами, кроме одного. Что осталось без пары?", "view": "row:tree star tent flag tree tent star", "answers": ["@star", "@tree", "@flag", "@tent"]},
  {"title": "Знаки на тропе", "skill": "LOG", "prompt": "Тройка знаков повторяется. Что поставить вместо вопроса?", "view": "row:star tent tree star ? tree star tent tree", "answers": ["@tent", "@tree", "@star", "@flag"]},
  {"title": "Сигнал от гида", "skill": "ATT", "prompt": "Какой сигнал точно такой же? Сравни и знаки, и порядок.", "view": "row:flag moon star tent", "answers": ["@flag star moon tent", "@tent moon star flag", "@flag moon star tree", "@flag moon star tent"]},
  {"title": "Делим припасы", "skill": "NUM", "prompt": "Разложи эти яблоки поровну в два рюкзака. Сколько будет в каждом?", "view": "row:apple apple apple apple apple apple apple apple", "answers": ["2", "4", "6", "8"]},
  {"title": "Следопыт", "skill": "MAP", "prompt": "Начни в кружке с точкой. Делай по одному шагу по стрелкам. Куда придёшь?", "view": "grid:tree . tent / . star . / start . flag;↑ → ↑ →", "answers": ["@star", "@tree", "@tent", "@flag"]},
  {"title": "Секретный шифр", "skill": "NUM", "prompt": "У каждого знака своя цифра. Прочитай нижний ряд слева направо. Какой код получится?", "view": "code:tree=2 star=5 flag=8;flag tree star", "answers": ["825", "852", "285", "528"]},
  {"title": "Следы на снегу", "skill": "ATT", "prompt": "Убери все палатки и сдвинь знаки вместе. Сколько пар одинаковых знаков теперь стоят рядом?", "view": "row:tree tent tree moon tent moon flag tent flag star", "answers": ["2", "3", "1", "4"]},
  {"title": "Весы в лагере", "skill": "NUM", "prompt": "Два одинаковых камня уравновешивают шесть шишек. Сколько шишек уравновесят один камень и две шишки?", "view": "row:rock rock = cone cone cone cone cone cone", "answers": ["2", "3", "4", "5"]},
  {"title": "Три проводника", "skill": "LOG", "prompt": "У троих разные знаки. Амина взяла флаг, а Миша не брал звезду. Что досталось Мурату?", "view": "row:flag tent star", "answers": ["@star", "@flag", "@tent", "Нельзя узнать"]},
  {"title": "Робот на снегу", "skill": "MAP", "prompt": "Робот два раза прошёл по стрелкам в скобках. Потом шагнул вниз. Где он оказался?", "view": "grid:tree star moon / . . flag / start . .;2 × ( ↑ → ) ↓", "answers": ["@tree", "@moon", "@flag", "@star"]},
  {"title": "Потерянный знак", "skill": "LOG", "prompt": "Заполни поле. В каждой строке и каждом столбце должны быть ёлка, палатка и звезда. Что на месте вопроса?", "view": "grid:tree . star / . ? tree / . tree .;", "answers": ["@tree", "@star", "@tent", "Нельзя узнать"]},
  {"title": "Штурм вершины", "skill": "MAP", "prompt": "Дойди от старта до флага через звезду. На камни наступать нельзя. Какой путь подходит?", "view": "grid:. . . flag / . rock . . / . star . . / start . rock .;", "answers": ["↑ ↑ ↑ → → →", "→ ↑ ↑ → ↑ →", "→ → ↑ → ↑ ↑", "↑ → → ↑ → ↑"]}
];
function contestDemoStart(){bank=contestDemo;mode='contestdemo';answers=bank.map(()=>null);index=0;question()}
async function api(path,body,priv=false){
 const headers={};if(body!==undefined)headers['Content-Type']='application/json';
 if(priv)headers.Authorization='Bearer '+session;
 const r=await fetch('/api/'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),credentials:'same-origin',cache:'no-store'});
 let data;try{data=await r.json()}catch{throw Error('Сервис недоступен. Попробуйте позже.')}
 if(!r.ok)throw Error(data.detail||'Не удалось выполнить запрос.');return data
}
function scrollTop(){try{window.scrollTo({top:0,behavior:'smooth'})}catch{window.scrollTo(0,0)}}
function page(html){$('app').innerHTML=html;scrollTop();$('app').focus({preventScroll:true})}
function on(id,fn){if($(id))$(id).onclick=fn}
function error(e){if($('error'))$('error').textContent=e.message||String(e);else popup('<p>'+esc(e.message||e)+'</p>')}
function popup(html){$('inside').innerHTML=html;if(!$('pop').open)$('pop').showModal()}
$('ok').onclick=()=>$('pop').close();$('brand').onclick=home;
function nav(playing=false){
 $('nav').innerHTML=playing?'<button id="leave">На главную</button>':'<button id="rules">Правила</button><button id="gifts">Призы</button>';
 on('leave',()=>{if(confirm('Вернуться на главную? Сохранённые ответы останутся на сервере.'))home()});
 on('rules',rules);on('gifts',()=>$('prizes').scrollIntoView());
}
function rules(){popup(STATIC?'<h2>Правила</h2><p>Классы соревнуются за три бесплатные программы. Зачётная игра открывается на сайте организатора.</p>':'<h2>Правила конкурса</h2><p class="legal">'+esc(info.rules||'Правила появятся после настройки.')+'</p>')}
function home(){
 session='';result=null;nav();
 const live=STATIC?(SERVER?'<a class="btn" href="'+esc(SERVER)+'">Играть за класс</a>':'<button class="btn" id="join">Как участвовать</button>'):info.ready?'<button id="join" class="btn">Играть за класс</button>':'<button id="join" class="btn alt">Войти за результатом</button>';
 page('<section class="hero"><div class="copy"><div class="over">Карачаево-Черкесия · 1–4-е классы</div><h1>Покори Эльбрус</h1><p class="lead">Выиграйте целый день в «Эльбрусе» для всего класса!</p><p>12 задач, путь до вершины и три приза. Каждому, кто завершит зачётную игру, — диплом и 5 Эльбов.</p><div class="ctas">'+live+'<button class="btn alt" id="practice">Попробовать 3 задания</button>'+(STATIC?'<button class="btn alt" id="contestdemo">Проверить 12 конкурсных вопросов (демо)</button>':'')+'</div><p class="small"><button class="link" id="codehelp">Где взять личный код?</button></p></div><div class="land">'+mountain(0,true)+'</div></section>'+
 '<div class="rib"><b>'+(STATIC?'Открытая тренировка':info.ready?'Приём открыт':'Зачётная игра закрыта')+'</b><span>'+esc(STATIC?'Для регистрации перейдите на сайт организатора.':info.window||'')+'</span></div>'+
 '<section class="block" id="prizes"><div class="over">Для всего класса</div><h2>Три бесплатные программы</h2><div class="trio">'+
 [['День на вершине','10:00–17:00','Программирование, рисование, рукоделие, английский, квест, обед и кино.'],['Карта класса','10:00–13:00','Программирование маршрута, рисованная карта и командный квест.'],['Тайный флаг','90 минут','Шифр, командный квест и закладка с символом класса.']].map(([n,t,d],i)=>'<article class="prize"><div class="place">'+medal(i+1)+(i+1)+'-е место</div><h3>'+n+'</h3><b>'+t+'</b><p>'+d+'</p></article>').join('')+
 '</div><p class="small">Усть-Джегута, ул. Курортная, 198. Проезд организуют и оплачивают семьи. Даты и условия — в положении.</p></section>'+
 '<section class="how"><h2>Как участвовать</h2><div><details open><summary>1. Получите код</summary><p>Взрослый от класса связывается с центром. Карточка выдаётся каждому ученику.</p></details><details><summary>2. Решите 12 задач</summary><p>Родитель регистрирует код и может прочитать условие. Ребёнок выбирает ответ самостоятельно.</p></details><details><summary>3. Получите результат</summary><p>Все завершившие игру получают диплом и карту решений. Классы проходят отбор по доле верных ответов.</p></details></div></section>');
 on('join',STATIC?help:join);on('practice',practice);on('contestdemo',contestDemoStart);on('codehelp',help)
}
function help(){
 if(STATIC){popup('<h2>Получить код</h2><p>Представитель класса связывается с центром «Эльбрус». '+(SERVER?'<a href="'+esc(SERVER)+'">Перейти на сайт организатора</a>':'Усть-Джегута, ул. Курортная, 198.')+'</p>');return}
 if(!info.ready){popup('<p>Приём новых участников закрыт. '+esc(info.phone||'')+'</p>');return}
 nav();page('<section class="panel narrow"><h2>Запросить код</h2><p>Форму заполняет взрослый. Мариям проверит класс и объяснит порядок выдачи карточки. Заявка ещё не создаёт попытку.</p><form id="request">'+
 ['locality','school','letter','phone'].map((k,i)=>'<label class="field" for="'+k+'">'+['Населённый пункт','Школа','Буква класса или «без буквы»','Телефон взрослого'][i]+'</label><input id="'+k+'" '+(k==='phone'?'type="tel"':'')+' required maxlength="'+(k==='phone'?24:110)+'">').join('')+
 '<label class="field" for="grade">Класс</label><select id="grade"><option>1</option><option>2</option><option>3</option><option>4</option></select><details><summary>Согласие на обработку для заявки</summary><p class="legal">'+esc(info.codeConsent)+'</p></details><label class="tick"><input id="cons" type="checkbox" required>Даю согласие на обработку данных для ответа на заявку.</label><p class="alert" id="error" role="alert"></p><button class="btn">Запросить код</button></form></section>');
 $('request').onsubmit=async e=>{e.preventDefault();try{let r=await api('code-request',{locality:$('locality').value,school:$('school').value,letter:$('letter').value,grade:+$('grade').value,phone:$('phone').value,consent:$('cons').checked,version:info.version});page('<section class="panel narrow"><h2>Заявка № '+r.number+' принята</h2><p>Мариям свяжется по указанному вопросу.</p><button class="btn" id="back">На главную</button></section>');on('back',home)}catch(x){error(x)}}
}
function join(){
 nav();page('<section class="panel narrow"><div class="over">Для взрослого</div><h2>Регистрация за класс</h2><p>Введите код с карточки и свой номер. Имя ребёнка не требуется.</p><form id="signup"><label class="field" for="code">Личный код ребёнка</label><input id="code" required maxlength="24" autocomplete="off" placeholder="ABCD-2345-WXYZ"><label class="field" for="phone">Телефон родителя</label><input id="phone" type="tel" required maxlength="24" autocomplete="tel" placeholder="+7 9__ ___ __ __"><button type="button" class="link" id="help">Где взять код?</button><p><button type="button" class="link" id="read">Правила конкурса</button> · <button type="button" class="link" id="policy">Политика данных</button></p><label class="tick"><input id="adult" type="checkbox" required>Я законный представитель и принимаю правила.</label><details><summary>Согласие на обработку данных</summary><p class="legal">'+esc(info.consent)+'</p></details><label class="tick"><input id="agree" type="checkbox" required>Даю согласие на обработку данных для участия.</label><p class="alert" role="alert" id="error"></p><button id="enter" class="btn">Зарегистрироваться и войти</button></form></section>');
 on('help',help);on('read',rules);on('policy',()=>popup('<p class="legal">'+esc(info.policy)+'</p>'));
 $('signup').onsubmit=async e=>{e.preventDefault();$('enter').disabled=true;try{
 const r=await api('join',{code:$('code').value,phone:$('phone').value,adult:$('adult').checked,agree:$('agree').checked,purpose:false,promo:false,topic:0,version:info.version});
 session=r.session;team=r.team;
 if(r.finished){await showResult();return}
 bank=r.questions;mode='contest';
 const draft=await api('draft',undefined,true);answers=draft.answers;rev=draft.rev;
 const ref=new URLSearchParams(location.search).get('i');if(ref){try{await api('ref',{token:ref},true)}catch{}}
 index=Math.max(0,answers.indexOf(null));question()
 }catch(x){error(x);if($('enter'))$('enter').disabled=false}}
}
async function practice(){
 try{bank=STATIC?demo:await api('practice');mode='practice';answers=bank.map(()=>null);index=0;question()}catch(x){error(x)}
}
function drawScene(s){
 let html=diagram(s);
 if(s.startsWith('grid:')){let n=s.split(':')[1].split(';')[0].split(' / ')[0].split(' ').length;html=html.replace('class="grid"','class="grid" style="grid-template-columns:repeat('+n+',minmax(0,1fr))'+(n===4?';width:min(200px,100%);grid-template-rows:repeat(4,minmax(0,1fr))':'')+'"');
  if(n===4)html=html.replace('<div class="cell"><span role="img" aria-label="Старт" class="sym">','<div class="cell" style="overflow:visible"><span role="img" aria-label="Старт" class="sym" style="transform:translateY(-3px)">')}
 return html
}
function question(){
 nav(true);let q=bank[index],n=bank.length,done=answers.filter(x=>x!==null).length;
 page('<section class="play"><aside class="climb"><div class="top"><div class="over">'+(mode==='contestdemo'?'Демо: 12 вопросов':mode==='contest'?esc(team):'Игра')+'</div><div class="height">'+[2000,2300,2600,2900,3200,3500,3800,4100,4400,4700,5000,5350,5642][Math.min(12,mode==='practice'?done*4:done)].toLocaleString('ru-RU')+' м</div></div>'+mountain(Math.min(12,mode==='practice'?done*4:done),false)+'</aside><article class="panel quiz"><div class="rowend scoretop">Задание '+(index+1)+' из '+n+'</div><div class="progress">'+answers.map((a,i)=>'<span class="'+(i===index?'here':a!==null?'on':'')+'"></span>').join('')+'</div><h2>'+esc(q.title)+'</h2><p class="question">'+esc(q.prompt)+'</p>'+drawScene(q.view)+'<div class="choices">'+q.answers.map((v,i)=>'<button class="opt" data-i="'+i+'" aria-pressed="'+(answers[index]===i)+'">'+answer(v)+'</button>').join('')+'</div><p class="alert" id="error" role="alert"></p><div class="nextline"><button class="link" id="prev" '+(index===0?'disabled':'')+'>Назад</button><button class="btn" id="next" '+(answers[index]===null?'disabled':'')+'>Дальше</button></div></article></section>');
 if(mode==='contestdemo'&&answers[index]!==null)$('error').textContent=DEMO_NOTICE;
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{if(busy)return;let old=answers[index];answers[index]=+b.dataset.i;
 if(mode==='contest'){busy=true;try{let r=await api('draft',{answers,rev},true);rev=r.rev}catch(x){answers[index]=old;error(x)}finally{busy=false}}
 if(! $('next'))return;document.querySelectorAll('[data-i]').forEach(v=>v.setAttribute('aria-pressed',String(+v.dataset.i===answers[index])));$('next').disabled=answers[index]===null;
 if(mode==='contestdemo')$('error').textContent=DEMO_NOTICE
 });
 on('prev',()=>{if(!busy&&index>0){index--;question()}});on('next',()=>{if(busy)return;if(answers.every(x=>x!==null))review();else{index=(index+1)%n;if(answers[index]!==null)index=answers.indexOf(null);question()}})
}
function review(){
 nav(true);page('<section class="panel narrow"><h2>'+(mode==='contestdemo'?'Демо-проверка: 12 вопросов':'Проверь ответы')+'</h2><p>'+(mode==='contestdemo'?'В демо-версии правильность не проверяется, баллы и места не начисляются.':'После отправки зачётные ответы изменить нельзя.')+'</p><div class="book">'+answers.map((a,i)=>'<button data-q="'+i+'"><small>№ '+(i+1)+'</small>'+answer(bank[i].answers[a])+'</button>').join('')+'</div><p id="error" class="alert">'+(mode==='contestdemo'?DEMO_NOTICE:'')+'</p><button id="send" class="btn">'+(mode==='contestdemo'?'Завершить демо-проверку':'Отправить результат')+'</button></section>');
 document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{index=+b.dataset.q;question()});
 on('send',async()=>{if(busy)return;busy=true;$('send').disabled=true;try{
 if(mode==='contestdemo'){page('<section class="panel narrow"><div class="over">Демо-версия</div><h2>Демо-проверка завершена</h2><p>Вы прошли все 12 конкурсных вопросов. Проверка правильности отключена: баллы, диплом и участие в рейтинге в демо не начисляются.</p><button class="btn" id="back">На главную</button></section>');on('back',home)}
 else if(mode==='contest'){await api('finish',{session,answers});await showResult()}else{
 let n=bank.filter((q,i)=>q.key===answers[i]).length;
 page('<section class="panel narrow"><h2>Тренировка завершена</h2><p>Верных ответов '+n+' из '+bank.length+'</p>'+bank.map((q,i)=>'<div class="review"><h3>'+esc(q.title)+'</h3><p>'+esc(q.explain)+'</p></div>').join('')+'<button class="btn" id="back">'+(mode==='extra'?'К результату':'На главную')+'</button></section>');on('back',()=>mode==='extra'?showResult().catch(error):home())
 }}catch(x){error(x);if($('send'))$('send').disabled=false}finally{busy=false}})
}
async function showResult(){
 result=await api('result',undefined,true);nav();
 const names={ATT:'Внимание',LOG:'Логика',NUM:'Счёт и коды',MAP:'Маршруты'};
 const tips={ATT:'Выложите пять предметов и поменяйте два местами.',LOG:'Продолжите узор из трёх фигур.',NUM:'Зашифруйте число значками и расшифруйте его.',MAP:'Проведите игрушку по клеткам по командам.'};
 let url=location.origin+location.pathname+'?i='+encodeURIComponent(result.invite);
 page('<section class="panel narrow"><div class="over">5 642 м · '+esc(result.team)+'</div><h2>Ты на вершине!</h2><div class="big">'+result.score+' из 12</div><p>Диплом и подарок доступны при любом результате.</p>'+
 '<h3>Карта решений</h3>'+Object.keys(names).map(k=>'<div class="review"><b>'+names[k]+' — '+result.skills[k]+' из 3</b><p>'+tips[k]+'</p></div>').join('')+
 '<p class="small">Карта описывает решения этих задач. Она не определяет интеллект или профессию.</p><div class="ctas"><button class="btn" id="gift">Получить подарок</button><button class="btn alt" id="diploma">Скачать диплом</button></div>'+
 '<div class="review"><b>Прогресс класса</b><p>'+result.finished+' из '+result.size+' завершили игру. Для зачёта нужно '+result.threshold+'.</p><p>Тайник № 13: '+(result.unlocked?'открыт':'приглашены '+result.refCount+' из 2 новых семей')+'.</p><button id="share" class="btn alt">Пригласить одноклассников</button><button id="teamgame" class="link">Награды класса</button><button id="bonus" class="link" '+(result.unlocked?'':'disabled')+'>Открыть тайник</button></div>'+
 '<h3>Для родителей</h3><button class="btn" id="book">Записаться на бесплатный разбор</button><button class="link" id="lead">Подобрать занятия</button><button class="link" id="family">Игра для семьи</button><p id="error" class="alert" role="alert"></p><button class="link" id="back">На главную</button></section>');
 on('gift',()=>popup('<h2>Талон на 5 Эльбов</h2><p>Покажите администратору этот талон для получения наклейки.</p><p class="big">'+esc(result.gift)+'</p><p>'+(result.giftUsed?'Уже выдан':'Один талон на участника')+'</p>'));
 on('diploma',diploma);on('teamgame',teamGame);on('share',()=>share(url));on('bonus',()=>extra('bonus'));on('family',()=>extra('family-game'));on('book',booking);on('lead',lead);on('back',home)
}
function share(url){
 popup('<h2>Пригласить одноклассников</h2><p>Передайте ссылку взрослому. Когда две новые семьи вашего класса завершат игру, откроется тайник.</p><textarea id="sharetext" readonly rows="5">Наш класс играет в «Покори Эльбрус»! Можно выиграть бесплатный день с мастерскими. '+esc(url)+'</textarea><p><button id="copy" class="btn">Скопировать</button> <a class="btn alt" href="https://wa.me/?text='+encodeURIComponent('Наш класс играет в «Покори Эльбрус»! '+url)+'" target="_blank" rel="noopener noreferrer">WhatsApp</a></p><p id="copymsg"></p>');
 on('copy',async()=>{try{await navigator.clipboard.writeText($('sharetext').value);$('copymsg').textContent='Скопировано'}catch{$('sharetext').select();$('copymsg').textContent='Скопируйте выделенный текст.'}})
}
async function extra(path){
 try{bank=await api(path,undefined,true);mode='extra';answers=bank.map(()=>null);index=0;question()}catch(x){error(x)}
}
async function booking(){
 try{
 let slots=await api('slots',undefined,true);
 nav();page('<section class="panel narrow"><h2>Бесплатный разбор с педагогом</h2><p>15 минут в центре. Разберём похожую задачу и предложим игру для дома.</p>'+
 (result.booking&&result.booking.status==='active'?'<p>Вы записаны на '+esc(result.booking.at)+' (МСК).</p><button class="btn" id="cancel">Отменить запись</button>':
 slots.length?'<form id="bookform"><label class="field" for="slot">Свободное время, МСК</label><select id="slot">'+slots.map(s=>'<option value="'+s.id+'">'+esc(s.at)+'</option>').join('')+'</select><label class="tick"><input id="agreebook" type="checkbox" required>Даю согласие на обработку номера и выбранного времени для записи.</label><details><summary>Условия обработки</summary><p class="legal">'+esc(info.bookingConsent)+'</p></details><button class="btn">Записаться</button></form>':'<p>Свободных мест пока нет. Свяжитесь с центром по номеру '+esc(info.phone)+'.</p>')+
 '<p class="alert" id="error"></p><button class="link" id="back">К результату</button></section>');
 on('back',()=>showResult().catch(error));
 on('cancel',async()=>{try{await api('cancel-booking',{},true);await showResult()}catch(x){error(x)}});
 if($('bookform'))$('bookform').onsubmit=async e=>{e.preventDefault();try{await api('booking',{slot:+$('slot').value,consent:$('agreebook').checked,version:info.version},true);await showResult()}catch(x){error(x)}}
 }catch(x){error(x)}
}
function lead(){
 nav();page('<section class="panel narrow"><h2>Подобрать занятия</h2><p>По вашему желанию Мариям один раз позвонит и расскажет о занятиях. Чтобы подтвердить запрос, позвоните в центр со своего номера и назовите квитанцию '+esc(result.receipt)+'.</p><p>'+esc(info.phone)+'</p><form id="leadform"><label class="field" for="topic">Что интересно?</label><select id="topic">'+info.topics.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('')+'</select>'+
 '<details><summary>Согласие на обработку данных</summary><p class="legal">'+esc(info.promoData)+'</p></details><label class="tick"><input id="conslead" type="checkbox" required>Разрешаю использовать номер и тему для подбора занятий.</label>'+
 '<details><summary>Согласие на рекламный звонок</summary><p class="legal">'+esc(info.promoCall)+'</p></details><label class="tick"><input id="ad" type="checkbox" required>Хочу один рекламный звонок в течение 14 дней.</label><p class="alert" id="error"></p><button class="btn">Отправить запрос</button></form><button class="link" id="back">К результату</button></section>');
 on('back',()=>showResult().catch(error));
 $('leadform').onsubmit=async e=>{e.preventDefault();try{await api('lead',{topic:+$('topic').value,consent:$('conslead').checked,advert:$('ad').checked,version:info.version},true);popup('<h2>Запрос принят</h2><p>Позвоните в центр и подтвердите запрос по квитанции.</p>');await showResult()}catch(x){error(x)}}
}
function diploma(){
 let c=document.createElement('canvas');c.width=1080;c.height=1350;let x=c.getContext('2d');
 x.fillStyle='#e3f3fb';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#226c54';x.lineWidth=12;x.strokeRect(35,35,1010,1280);
 x.textAlign='center';x.fillStyle='#154e6f';x.font='bold 76px Arial';x.fillText('Диплом',540,210);x.font='bold 49px Arial';x.fillText('Покоритель Эльбруса',540,320);
 x.font='36px Arial';x.fillText('5 642 м · 12 привалов',540,430);x.fillText('Образовательный центр «Эльбрус»',540,1100);
 let im=new Image();im.onload=()=>{x.drawImage(im,115,480,850,560);let a=document.createElement('a');a.download='Elbrus-diploma.png';a.href=c.toDataURL();a.click()};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mountain(12,true).replace('<svg ','<svg width="850" height="560" '));
}
async function init(){
 if(!STATIC){try{info=await api('info')}catch{info={ready:false,window:'Сервис регистрации временно недоступен.'}}}
 $('foot').textContent='Образовательный центр «Эльбрус» · Усть-Джегута, ул. Курортная, 198';home()
}
init();

async function teamGame(){
 try{
 const r=await api('team-games',undefined,true);
 popup('<h2>Награды класса</h2><p>'+(r.diploma?'Открыт диплом «Базовый лагерь». Команда '+esc(team):'Диплом откроется после 25% финишей.')+'</p>'+
 '<p>'+(r.quest?'Записка проводника открыта. Решите вместе четыре загадки.':'Записка проводника откроется после 75% финишей.')+'</p>'+
 (r.quest?'<ol><li>Сколько варежек в двух парах?</li><li>Шесть яблок поровну в три рюкзака. Сколько в одном?</li><li>Сколько разных знаков в ряду «флаг, ёлка, флаг, звезда»?</li><li>Три шага вправо и два влево. На сколько клеток ты правее старта?</li></ol><label>Слово <input id="word"></label><button id="verify" class="btn">Проверить</button><p id="wordmsg"></p>':'')+
 '<p>'+(r.family?'Открыта игра «Дети против взрослых».':'Семейная игра откроется после всех финишей.')+'</p>');
 on('verify',()=>{$('wordmsg').textContent=$('word').value.trim().toUpperCase()==='ФЛАГ'?'Верно! Числа 4, 2, 3, 1 дают буквы Ф, Л, А, Г.':'Подсказка — возьмите буквы по номерам ответов из строк МРСФ, ЕЛОД, ПКAИ, ГБНЯ.'})
 }catch(x){error(x)}
}
