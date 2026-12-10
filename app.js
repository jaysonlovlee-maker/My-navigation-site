function hashStr(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
function hostOf(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}}
function letterOf(s){return Array.from(s)[0]||'?'}
/* ---- 站点图标：本地 assets/icons 优先，回退站点 favicon.ico，再回退字母色块 ---- */
function iconHost(u){try{return new URL(u).hostname.toLowerCase()}catch(e){return ''}}
function iconSrcs(u,nm){var h=iconHost(u),o=[];if(nm&&ICON_NAMES[nm]){if(ICON_NAMES[nm]==='__letter__')return o;o.push(ICON_BASE+ICON_NAMES[nm])}if(h&&ICONS[h])o.push(ICON_BASE+ICONS[h]);if(h&&/^https?:/i.test(u))o.push(u.split('://')[0]+'://'+h+'/favicon.ico');return o}
function mountIcon(box,url,onDone,nm){
  var srcs=iconSrcs(url,nm),i=0;
  (function next(){
    if(i>=srcs.length)return;
    var im=new Image(); im.alt=''; im.className='logoimg';
    im.onload=function(){
      if(im.naturalWidth<16&&i<srcs.length-1){i++;next();return}
      box.innerHTML=''; box.appendChild(im); if(onDone)onDone(im);
    };
    im.onerror=function(){i++;next()};
    im.src=srcs[i];
  })();
}

var total=0;
DATA.forEach(function(sec){sec.subs.forEach(function(g){total+=g.items.length})});
document.getElementById('ftTotal').textContent=total;

/* ---- 最近访问：存在本地，不上传 ---- */
var RECENT_KEY='nav.recent.v1';
function readRecent(){
  try{var r=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');return r instanceof Array?r:[]}catch(e){return []}
}
function pushRecent(o){
  try{
    var r=readRecent().filter(function(x){return x.u!==o.u});
    r.unshift(o);
    localStorage.setItem(RECENT_KEY,JSON.stringify(r.slice(0,6)));
    renderRecent();
  }catch(e){}
}

function makeCard(it){
  var name=it[0], url=it[1], full=it[2]||name, d=DESC[name]||hostOf(url);
  var a=document.createElement('a');
  a.className='gcard'; a.href=url; a.target='_blank'; a.rel='noopener'; a.title=full+(d?' · '+d:'');
  var p=PALETTE[hashStr(hostOf(url))%PALETTE.length];
  a.style.setProperty('--c1',p[0]); a.style.setProperty('--c2',p[1]);
  var ico=document.createElement('span'); ico.className='ico letter';
  var gl=document.createElement('span'); gl.className='glyph'; gl.textContent=letterOf(name);
  ico.appendChild(gl);
  mountIcon(ico,url,function(){
    ico.classList.remove('letter');
    if(DARK[iconHost(url)]&&!ICON_NAMES[name])ico.classList.add('plate');
  },name);
  var nm=document.createElement('span'); nm.className='nm'; nm.textContent=name;
  var ds=document.createElement('span'); ds.className='ds'; ds.textContent=d;
  a.appendChild(ico); a.appendChild(nm); a.appendChild(ds);
  a.dataset.search=(name+' '+url+' '+full+' '+d).toLowerCase();
  a.addEventListener('click',function(){pushRecent({n:name,u:url,c1:p[0],c2:p[1]})});
  return a;
}

var app=document.getElementById('app');
var chips=document.getElementById('chips');
DATA.forEach(function(sec){
  var secEl=document.createElement('section');
  secEl.className='sec'; secEl.id='sec-'+sec.id;
  secEl.style.setProperty('--sc',sec.sc);
  var head=document.createElement('div'); head.className='sec-head';
  var bar=document.createElement('span'); bar.className='bar';
  var h2=document.createElement('h2'); h2.textContent=sec.title;
  var cnt=document.createElement('span'); cnt.className='n';
  var n=0; sec.subs.forEach(function(g){n+=g.items.length});
  cnt.textContent=n+' 个';
  var line=document.createElement('span'); line.className='line';
  head.appendChild(bar); head.appendChild(h2); head.appendChild(cnt); head.appendChild(line);
  secEl.appendChild(head);

  sec.subs.forEach(function(g){
    if(g.t){
      var st=document.createElement('div'); st.className='sub-t'; st.textContent=g.t;
      secEl.appendChild(st);
    }
    var grid=document.createElement('div'); grid.className='grid'; grid.dataset.group=g.t||'';
    g.items.forEach(function(it){grid.appendChild(makeCard(it))});
    secEl.appendChild(grid);
  });
  app.appendChild(secEl);

  var chip=document.createElement('a');
  chip.className='chip'; chip.href='#sec-'+sec.id; chip.textContent=sec.title;
  chips.appendChild(chip);
});

/* ---- 顶部组件：时钟 / 日历 / 概览 / AI / 最近 ---- */
var WEEK=['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
function dayOfYear(d){return Math.floor((d-new Date(d.getFullYear(),0,0))/86400000)}
function updateClock(){
  var d=new Date();
  var hh=('0'+d.getHours()).slice(-2), mm=('0'+d.getMinutes()).slice(-2), ss=('0'+d.getSeconds()).slice(-2);
  document.getElementById('clock').textContent=hh+':'+mm;
  document.getElementById('clockSec').textContent=ss;
  document.getElementById('clockDate').textContent=d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日 '+WEEK[d.getDay()];
}
/* ---- 天气：wttr.in 免密钥接口，失败则占位 ---- */
var WICON={
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 3v2.2M12 18.8v2.2M3 12h2.2M18.8 12h2.2M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/></svg>',
 cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7.4 15.6h9.4a3.4 3.4 0 0 0 .2-6.8 5 5 0 0 0-9.5-1.6 3.3 3.3 0 0 0-.1 8.4z"/></svg>',
 rain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7.4 14.4h9.4a3.4 3.4 0 0 0 .2-6.8 5 5 0 0 0-9.5-1.6 3.3 3.3 0 0 0-.1 8.4z"/><path d="M8.6 17.2l-1 2.4M12 17.2l-1 2.4M15.4 17.2l-1 2.4"/></svg>',
 snow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7.4 14.2h9.4a3.4 3.4 0 0 0 .2-6.8 5 5 0 0 0-9.5-1.6 3.3 3.3 0 0 0-.1 8.4z"/><path d="M8.6 17.4v2M12 17.4v2M15.4 17.4v2"/></svg>',
 thunder:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7.4 14.2h9.4a3.4 3.4 0 0 0 .2-6.8 5 5 0 0 0-9.5-1.6 3.3 3.3 0 0 0-.1 8.4z"/><path d="M12.4 16.6l-1.8 2.6h2.3l-1.8 2.6"/></svg>',
 fog:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7.4 13.6h9.4a3.4 3.4 0 0 0 .2-6.8 5 5 0 0 0-9.5-1.6 3.3 3.3 0 0 0-.1 8.4z"/><path d="M6 17.2h12M7.5 19.8h9"/></svg>'
};
var WMO2={
149:['烟霾','fog'],230:['暴风雪','snow'],
113:['晴','sun'],116:['晴间多云','cloud'],119:['多云','cloud'],122:['阴','cloud'],
143:['薄雾','fog'],248:['雾','fog'],260:['冻雾','fog'],
176:['局部有雨','rain'],263:['小毛毛雨','rain'],266:['毛毛雨','rain'],281:['冻毛毛雨','rain'],284:['强冻毛毛雨','rain'],
293:['小雨','rain'],296:['小雨','rain'],299:['中雨','rain'],302:['中到大雨','rain'],305:['大雨','rain'],308:['强降雨','rain'],
311:['小冻雨','rain'],314:['冻雨','rain'],353:['小阵雨','rain'],356:['阵雨','rain'],359:['强阵雨','rain'],
179:['局部有雪','snow'],182:['雨夹雪','snow'],185:['小冻雨','snow'],227:['吹雪','snow'],
317:['小雨夹雪','snow'],320:['雨夹雪','snow'],362:['阵雨夹雪','snow'],365:['阵雨夹雪','snow'],
323:['小雪','snow'],326:['小雪','snow'],329:['中雪','snow'],332:['大雪','snow'],335:['暴雪','snow'],338:['强降雪','snow'],
350:['冰粒','snow'],374:['冰粒','snow'],377:['冰粒','snow'],368:['小阵雪','snow'],371:['阵雪','snow'],
200:['雷阵雨','thunder'],386:['局部雷阵雨','thunder'],389:['强雷雨','thunder'],392:['局部雷雪','thunder'],395:['强雷雪','thunder']
};
function loadWeather(){
  var done=false, ctl=new AbortController();
  var to=setTimeout(function(){try{ctl.abort()}catch(e){}},4500);
  fetch('https://wttr.in/Xinxiang?format=j1',{cache:'no-store',signal:ctl.signal})
    .then(function(r){return r.json()})
    .then(function(j){
      clearTimeout(to); if(done)return; done=true;
      var c=j&&j.current_condition&&j.current_condition[0];
      if(!c)throw new Error('no data');
      var code=Number(c.weatherCode), t=Math.round(Number(c.temp_C));
      var m=WMO2[code]||['—','cloud'];
      document.getElementById('wTemp').textContent=t;
      document.getElementById('wText').textContent=m[0];
      document.getElementById('wIcon').innerHTML=WICON[m[1]]||WICON.cloud;
    })
    .catch(function(){
      clearTimeout(to); if(done)return; done=true;
      document.getElementById('wTemp').textContent='--';
      document.getElementById('wText').textContent='天气暂不可用';
    });
}
function renderCal(){
  var d=new Date();
  var doy=dayOfYear(d), yLen=dayOfYear(new Date(d.getFullYear(),11,31));
  document.getElementById('calDay').textContent=d.getDate();
  document.getElementById('calMonth').textContent=d.getFullYear()+'年'+(d.getMonth()+1)+'月';
  document.getElementById('calWeek').textContent=WEEK[d.getDay()];
  document.getElementById('dayOfYear').textContent=doy;
  var pct=Math.round(doy/yLen*100);
  document.getElementById('yearPct').textContent=pct+'%';
  document.getElementById('calBar').style.width=pct+'%';
}
function renderStats(){
  var ai=0;
  DATA.forEach(function(s){if(s.id==='ai')s.subs.forEach(function(g){ai+=g.items.length})});
  document.getElementById('statSites').textContent=total;
  document.getElementById('statSecs').textContent=DATA.length;
  document.getElementById('statAi').textContent=ai;
}
function findSite(name){
  for(var i=0;i<DATA.length;i++){
    for(var j=0;j<DATA[i].subs.length;j++){
      var items=DATA[i].subs[j].items;
      for(var k=0;k<items.length;k++){if(items[k][0]===name)return items[k]}
    }
  }
  return null;
}
function renderAI(){
  var names=['豆包','DeepSeek','Kimi','ChatGPT','Claude','Gemini'];
  var box=document.getElementById('aiList');
  names.forEach(function(n){
    var it=findSite(n); if(!it)return;
    var p=PALETTE[hashStr(hostOf(it[1]))%PALETTE.length];
    var a=document.createElement('a');
    a.className='ai-item'; a.href=it[1]; a.target='_blank'; a.rel='noopener'; a.title=DESC[n]||'';
    a.style.setProperty('--c',p[0]);
    var dot=document.createElement('span'); dot.className='d';
    var aic=document.createElement('span'); aic.className='ai-ico';
    mountIcon(aic,it[1],function(){
      a.classList.add('has-logo');
      if(DARK[iconHost(it[1])])aic.classList.add('plate');
    },n);
    var nm=document.createElement('span'); nm.className='nm2'; nm.textContent=n;
    var ar=document.createElement('span'); ar.className='ar'; ar.textContent='↗';
    a.appendChild(aic); a.appendChild(dot); a.appendChild(nm); a.appendChild(ar);
    a.addEventListener('click',function(){pushRecent({n:n,u:it[1],c1:p[0],c2:p[1]})});
    box.appendChild(a);
  });
}
function renderRecent(){
  var box=document.getElementById('recentList');
  if(!box)return;
  box.innerHTML='';
  var r=readRecent();
  var tip=document.getElementById('recentEmpty');
  if(tip)tip.style.display=r.length?'none':'block';
  r.slice(0,5).forEach(function(o){
    var a=document.createElement('a');
    a.className='rrow'; a.href=o.u; a.target='_blank'; a.rel='noopener'; a.title=o.n;
    a.style.setProperty('--c1',o.c1||'#ffb066'); a.style.setProperty('--c2',o.c2||'#7cc7ff');
    var d=document.createElement('span'); d.className='rdot'; d.textContent=letterOf(o.n);
    mountIcon(d,o.u,function(){
      d.classList.add('has-logo');
      if(DARK[iconHost(o.u)])d.classList.add('plate');
    },o.n);
    var n=document.createElement('span'); n.className='rn'; n.textContent=o.n;
    a.appendChild(d); a.appendChild(n);
    box.appendChild(a);
  });
}
renderCal(); renderStats(); renderAI(); renderRecent(); updateClock(); loadWeather();
setInterval(updateClock,1000);
setInterval(loadWeather,900000);
window.addEventListener('resize',renderCal,{passive:true});

/* ============ 搜索筛选 ============ */
var searchBox=document.getElementById('searchBox');
var q=document.getElementById('q');
var clearBtn=document.getElementById('clearBtn');
var emptyEl=document.getElementById('empty');

/* ---- 搜索引擎切换（左侧）+ 回车全网搜索 ---- */
var ENGINES={
  bing:{n:'必应',u:'https://www.bing.com/search?q='},
  baidu:{n:'百度',u:'https://www.baidu.com/s?wd='},
  google:{n:'谷歌',u:'https://www.google.com/search?q='},
  sogou:{n:'搜狗',u:'https://www.sogou.com/web?query='}
};
var engKey='bing';
var engBtn=document.getElementById('engBtn');
var engMenu=document.getElementById('engMenu');
var engName=document.getElementById('engName');
function setEng(k){
  if(!ENGINES[k])return;
  engKey=k; engName.textContent=ENGINES[k].n;
  [].forEach.call(engMenu.querySelectorAll('button'),function(b){
    b.setAttribute('aria-current',b.dataset.k===k?'true':'false');
  });
}
function menuOpen(){return engMenu.classList.contains('show')}
function toggleMenu(open){
  var show=typeof open==='boolean'?open:!menuOpen();
  if(show){
    var r=engBtn.getBoundingClientRect();
    engMenu.style.left=Math.round(r.left)+'px';
    engMenu.style.top=Math.round(r.bottom+8)+'px';
    engMenu.style.minWidth=Math.round(r.width)+'px';
  }
  engMenu.classList.toggle('show',show);
  engBtn.classList.toggle('open',show);
  engBtn.setAttribute('aria-expanded',show?'true':'false');
}
engBtn.addEventListener('click',function(e){e.stopPropagation();toggleMenu()});
engBtn.addEventListener('keydown',function(e){
  if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggleMenu()}
});
engMenu.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('button'):null;
  if(!b)return;
  setEng(b.dataset.k); toggleMenu(false); q.focus();
});
document.addEventListener('click',function(e){
  if(menuOpen()&&!engMenu.contains(e.target)&&!engBtn.contains(e.target))toggleMenu(false);
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&menuOpen())toggleMenu(false);
});
window.addEventListener('scroll',function(){if(menuOpen())toggleMenu(false)},{passive:true});
window.addEventListener('resize',function(){if(menuOpen())toggleMenu(false)});
function doSearch(){
  var kw=q.value.trim();
  if(!kw)return;
  window.open(ENGINES[engKey].u+encodeURIComponent(kw),'_blank','noopener');
}
q.addEventListener('keydown',function(e){
  if(e.key!=='Enter')return;
  e.preventDefault();
  doSearch();
});
var goBtn=document.getElementById('goBtn');
if(goBtn)goBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();doSearch()});
setEng('bing');

var cards=app.querySelectorAll('.gcard');
var grids=app.querySelectorAll('.grid');
var secs=app.querySelectorAll('.sec');

function applyFilter(){
  var kw=q.value.trim().toLowerCase();
  searchBox.classList.toggle('has', kw.length>0);
  var visible=0;
  cards.forEach(function(c){
    var hit=!kw || c.dataset.search.indexOf(kw)>-1;
    c.classList.toggle('hide',!hit);
    if(hit)visible++;
  });
  grids.forEach(function(g){
    var any=[].some.call(g.children,function(c){return !c.classList.contains('hide')});
    g.classList.toggle('hide',!any);
    var st=g.previousElementSibling;
    if(st&&st.classList.contains('sub-t'))st.classList.toggle('hide',!any);
  });
  secs.forEach(function(s){
    var any=[].some.call(s.querySelectorAll('.gcard'),function(c){return !c.classList.contains('hide')});
    s.classList.toggle('hide',!any);
  });
  emptyEl.classList.toggle('show',visible===0);
}
/* 图标卡片为固定尺寸，不做末行补位 */
q.addEventListener('input',applyFilter);
clearBtn.addEventListener('click',function(){q.value='';applyFilter();q.focus()});
document.addEventListener('keydown',function(e){
  if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus()}
  if(e.key==='Escape'&&document.activeElement===q){q.value='';applyFilter()}
});

/* ============ 回到顶部 ============ */
var toTop=document.getElementById('toTop');
window.addEventListener('scroll',function(){
  toTop.classList.toggle('show',window.scrollY>600);
},{passive:true});
toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
