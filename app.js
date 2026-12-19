const catalog=[
{id:"combat",name:"Combat",icon:"✦",mods:[
["Target HUD","Панель информации о выбранной цели.","◉",true,[["Показывать здоровье","check",true],["Показывать броню","check",true],["Размер панели","range",80,140,100,"%"]]],
["Hit Estimate","Оценка урона; зависит от доступных данных.","⌁",false,[["Точность отображения","select",["Компактно","Подробно"],"Подробно"]]],
["Combat Stats","Информационная статистика текущей сессии.","⌖",false,[["Показывать счётчики","check",true]]],
["Nearby Entities","Список ближайших сущностей без автоатаки.","◎",false,[["Радиус обзора","range",4,32,12,"блоков"],["Показывать здоровье","check",true]]]
]},
{id:"movement",name:"Movement",icon:"➤",mods:[
["Sprint Status","Статус спринта и движения.","➤",false,[["Показывать статус","check",true]]],
["Movement HUD","Информация о перемещении.","⌁",false,[["Единицы скорости","select",["Блоки/с","Координаты"],"Блоки/с"]]],
["Coordinates","Координаты игрока.","⌖",true,[["Формат","select",["XYZ","XYZ + округление"],"XYZ"],["Показывать измерение","check",true]]],
["Direction","Направление взгляда.","◈",false,[["Стиль","select",["Компактный","Полный"],"Компактный"]]],
["Waypoint Distance","Расстояние до активной точки.","⌖",false,[["Единицы","select",["Блоки","Метры"],"Блоки"]]]
]},
{id:"visuals",name:"Visuals",icon:"◉",mods:[
["Armor HUD","Информация о надетой броне.","⬡",true,[["Показывать прочность","check",true],["Порог предупреждения","range",5,90,25,"%"]]],
["Held Item HUD","Информация о выбранном предмете.","◇",true,[["Показывать количество","check",true]]],
["Durability HUD","Прочность экипировки.","▱",true,[["Показывать только повреждённое","check",false]]],
["Effect Timers","Активные эффекты и оставшееся время.","◷",true,[["Показывать иконки","check",true]]],
["Entity Counter","Количество ближайших сущностей.","☷",false,[["Радиус","range",4,32,16,"блоков"]]],
["Biome Info","Информация о текущем биоме, если API поддерживает.","⌂",false,[["Показывать название","check",true]]]
]},
{id:"player",name:"Player",icon:"♙",mods:[
["Health Monitor","Мониторинг здоровья игрока.","♡",true,[["Порог предупреждения","range",1,20,8,"HP"]]],
["Hunger Monitor","Мониторинг голода.","♨",true,[["Порог предупреждения","range",1,20,6,"ед." ]]],
["Equipment Summary","Сводка экипировки.","⬡",false,[["Показывать слоты","check",true]]],
["Inventory Summary","Краткая сводка инвентаря.","▦",false,[["Показывать пустые слоты","check",false]]],
["Selected Slot","Информация о выбранном слоте.","▣",false,[["Показывать номер","check",true]]],
["Active Effects","Список активных эффектов.","◷",true,[["Сортировка","select",["По времени","По названию"],"По времени"]]]
]},
{id:"world",name:"World",icon:"⌂",mods:[
["Waypoints","Сохранённые точки HOME / A / B / C.","⌖",true,[["Формат координат","select",["XYZ","Округлённый"],"XYZ"]]],
["Dimension Info","Текущее измерение и время мира.","◐",true,[["Показывать время","check",true]]],
["World Diagnostics","Доступная информация о мире.","⌘",false,[["Подробный режим","check",false]]],
["Nearby Summary","Сводка объектов вокруг игрока.","◎",false,[["Радиус","range",4,32,12,"блоков"]]]
]},
{id:"display",name:"Display",icon:"▤",mods:[
["Array List","Список включённых модулей WECIDE.","☷",true,[["Показывать категорию","check",false],["Выравнивание","select",["Справа","Слева"],"Справа"]]],
["Notifications","Уведомления об изменениях модулей.","♢",true,[["Длительность","range",1,8,3,"сек." ]]],
["HUD Layout","Макет информационных панелей.","▦",true,[["Масштаб","range",70,130,100,"%"],["Положение","select",["Слева","По центру","Справа"],"Справа"]]],
["Refresh Interval","Интервал обновления данных.","◷",true,[["Интервал","range",1,5,1,"сек."]]],
["Accent Color","Цвет интерфейса.","◈",true,[["Цвет","select",["Фиолетовый","Синий","Розовый","Зелёный"],"Фиолетовый"]]]
]},
{id:"settings",name:"Settings",icon:"⚙",mods:[
["Profiles","Локальные профили настроек.","♙",true,[["Профиль","select",["Default","PvE","Minimal"],"Default"]]],
["Language","Язык интерфейса.","文",true,[["Язык","select",["Русский","English"],"Русский"]]],
["ClickGUI","Параметры окна клиента.","▦",true,[["Анимация открытия","check",true],["Компактный режим","check",false]]],
["Module Search","Быстрый поиск по каталогу.","⌕",true,[["Искать по описанию","check",true]]],
["Reset Settings","Сброс локальных параметров.","↺",false,[["Подтверждать сброс","check",true]]]
]}
];
const storeKey="wecide-ui-v1";let state={};try{state=JSON.parse(localStorage.getItem(storeKey)||"{}")}catch{}let active="combat",selected=null,filter="all",accent=0;
const $=id=>document.getElementById(id);const allMods=()=>catalog.flatMap(c=>c.mods.map(m=>({cat:c,...m})));const key=(m)=>m.cat.id+":"+m[0];const enabled=m=>state[key(m)]?.enabled??m[3];
function save(){localStorage.setItem(storeKey,JSON.stringify(state))}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1900)}
function renderCats(){$("categories").innerHTML=catalog.map(c=>'<button class="cat '+(active===c.id?"active":"")+'" data-cat="'+c.id+'"><span class="cat-icon">'+c.icon+'</span>'+c.name+'<span class="cat-num">'+c.mods.length+'</span></button>').join("");document.querySelectorAll(".cat").forEach(b=>b.onclick=()=>{active=b.dataset.cat;selected=null;render()})}
function renderModules(){const c=catalog.find(x=>x.id===active);const q=$("search").value.trim().toLowerCase();const ms=c.mods.filter(m=>(m[0]+" "+m[1]).toLowerCase().includes(q)&&(filter==="all"||(filter==="on"?enabled({cat:c,...m}):!enabled({cat:c,...m}))));$("modules").innerHTML=ms.map(m=>{const o={cat:c,...m},on=enabled(o);return '<article class="module '+(on?"enabled ":"")+(selected===key(o)?"selected":"")+'" data-key="'+key(o)+'"><div class="mod-symbol">'+m[2]+'</div><div class="mod-info"><b>'+m[0]+'</b><small>'+m[1]+'</small></div><button class="module-settings" type="button" aria-label="Настройки '+m[0]+'" title="Настройки">⚙</button><span class="toggle"></span></article>'}).join("");$("empty").hidden=ms.length>0;$("moduleCount").textContent=ms.length+" MODULES";document.querySelectorAll(".module").forEach(el=>{const m=allMods().find(x=>key(x)===el.dataset.key);el.onclick=e=>{if(e.target.closest(".module-settings"))return;state[key(m)]={...(state[key(m)]||{}),enabled:!enabled(m)};save();renderModules();if(selected===key(m))renderSettings(m);toast(m[0]+" "+(state[key(m)].enabled?"включён":"выключен"))};el.querySelector(".module-settings").onclick=e=>{e.stopPropagation();selected=key(m);renderModules();renderSettings(m)}})}
function renderSettings(m){$("settingsTitle").textContent=m?m[0]:"Выбери модуль";$("settingsIcon").textContent=m?m[2]:"✦";$("settingsDesc").textContent=m?m[1]:"Нажми на карточку модуля, чтобы увидеть его параметры.";if(!m){$("settingsBody").innerHTML='<div class="hint">Дважды нажми на карточку модуля, чтобы открыть его параметры.</div>';return}const saved=state[key(m)]||{};$("settingsBody").innerHTML='<label class="checkline"><input id="moduleEnabled" type="checkbox" '+(enabled(m)?"checked":"")+'> Включить модуль</label>'+m[4].map((s,i)=>{const v=saved[i]??(s[1]==="range"?s[4]:s[1]==="check"?s[2]:s[3]);if(s[1]==="check")return '<label class="checkline"><input type="checkbox" data-setting="'+i+'" '+(v?"checked":"")+'> '+s[0]+'</label>';if(s[1]==="range")return '<label class="setting"><span class="setting-top">'+s[0]+' <output id="out'+i+'">'+v+' '+(s[5]||"")+'</output></span><input type="range" data-setting="'+i+'" min="'+s[2]+'" max="'+s[3]+'" value="'+v+'"></label>';return '<label class="setting"><span class="setting-top">'+s[0]+'</span><select data-setting="'+i+'">'+s[2].map(x=>'<option '+(x===v?"selected":"")+'>'+x+'</option>').join("")+'</select></label>'}).join("");$("moduleEnabled").onchange=e=>{state[key(m)]={...(state[key(m)]||{}),enabled:e.target.checked};save();renderModules();toast(m[0]+" "+(e.target.checked?"включён":"выключен"))};$("settingsBody").querySelectorAll("[data-setting]").forEach(el=>el.oninput=()=>{const i=+el.dataset.setting;state[key(m)]={...(state[key(m)]||{}),[i]:el.type==="checkbox"?el.checked:el.type==="range"?+el.value:el.value};save();const out=$("out"+i);if(out)out.textContent=el.value+" "+(m[4][i][5]||m[4][i][4]||"")})}
function render(){const c=catalog.find(x=>x.id===active);$("crumbName").textContent=c.name;$("pageTitle").innerHTML=c.name+' <span>modules</span>';$("sectionTitle").textContent=c.name;renderCats();renderModules();const m=allMods().find(x=>key(x)===selected);renderSettings(m)}
$("search").oninput=renderModules;document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderModules()});$("resetBtn").onclick=()=>{if(confirm("Сбросить все локальные настройки WECIDE?")){state={};save();selected=null;render();toast("Настройки сброшены")}};$("closeSettings").onclick=()=>{selected=null;renderSettings(null);renderModules()};$("themeBtn").onclick=()=>{accent=(accent+1)%4;const colors=["#a56bff","#55a7ff","#ed70c5","#67c99a"];document.documentElement.style.setProperty("--accent",colors[accent]);toast("Акцент интерфейса изменён")};$("helpBtn").onclick=()=>alert("WECIDE UI Preview\nЭто интерфейс и локальные настройки. Игровые данные подключаются только через поддерживаемые Minecraft Bedrock API; здесь нет подключения к процессу игры.");$("profileBtn").onclick=()=>toast("Локальный профиль Player");document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("search").focus()}});render();
