'use strict';
const select = s=>document.querySelector(s);
const main = select('#main'), modal=select('#modal'), wrap=select('#wrap');
const key='starry-soul-v3';
function saved(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
let state=getState(),active=null;
let busy=false,advancing,page='home',posterFile=null,posterUrl=null;
function persist(){try{localStorage.setItem(key,JSON.stringify({answers:state.answers,last:state.last,remainder:state.remainder}))}catch{}}
function icon(id,css=''){return '<svg class="icon '+css+'" aria-hidden="true"><use href="#'+id+'"/></svg>'}
const goldStar=icon('star');
const rim='<svg viewBox="0 0 74 40" class="flare" aria-hidden="true"><path fill="currentColor" d="M55 2q1 15 12 18-11 2-12 18-1-16-12-18Q54 17 55 2M26 7q.7 7 6 8-5.4 1-6 8-.6-7-6-8 5.4-1 6-8M37 24q.4 4 3.6 5-3.2.4-3.6 5-.4-4.6-3.6-5 3.2-1 3.6-5M3 19h14l-2 1H3z"/></svg>';
const stroke='<svg viewBox="0 0 400 22" aria-hidden="true" class="swash"><path d="M3 17 Q79 3 182 6 C286 7 361 18 397 8 Q354 23 246 12 Q99 2 3 17" fill="currentColor"/><path d="M12 18Q71 12 127 12M281 9q36 0 51 1" fill="none" stroke="currentColor" stroke-width=".9"/><path fill="currentColor" d="M340 0q1 8 9 10-8 1-9 11-1-10-9-11 8-2 9-10Z"/></svg>';
select('#glints').innerHTML=Array.from({length:34},(_,i)=>'<i style="left:'+(i*79%101)+'%;top:'+(i*43%101)+'%;animation-delay:-'+(i*7%53)/10+'s;font-size:'+(4+i%8)+'px">'+goldStar+'</i>').join('');
const images={};
function loadImg(tag,file){
 const img=new Image();img.src=file;images[tag]=img;
}
function change(target,html){
 clearTimeout(advancing);busy=false;
 page=target;document.body.dataset.page=page;
 main.innerHTML=html;
 window.scrollTo(0,0);
 main.querySelector('h1')?.focus({preventScroll:true});
}
function home(){
 const inTrip=state.answers.length>0;
 const extra=inTrip?'<button class="link" data-act="restart">重新开始</button>':(state.last||state.old)?'<button class="link" data-act="result">'+icon('paw')+'查看上次结果</button>':'';
 change('home','<section class="home"><div class="intro"><h1 class="home-title" tabindex="-1"><span class="title-top">'+rim+'测测你的'+rim.replace('class="flare"','class="flare flip"')+'</span><span class="big-title">灵魂动物</span>'+stroke+'</h1>'+
 '<p class="invite">5 个日常小问题，看看你像谁</p>'+
 '<div class="start-wrap"><button type="button" class="gold start" data-act="start">'+goldStar+(inTrip?'继续测试':'开始测试')+goldStar+'</button>'+
 '<div class="meta"><span>'+icon('save')+(inTrip?'已答 '+state.answers.length+' / 5 题':'看图点选')+'</span><b></b><span>'+icon('time')+'约 30 秒</span><b></b><span>'+icon('paw')+'16 种动物</span></div>'+extra+'</div></div>'+
 '<p class="fine">趣味测试 · 仅供娱乐</p></section>');
}
function begin(){delete state.remainder;state.answers=[];persist();step()}
function picture(n){
 const x=(n%4+.009)/3.018*100,y=(Math.floor(n/4)+.009)/2.018*100;
 return '<span aria-hidden="true" class="art" style="--x:'+x+'%;--y:'+y+'%"></span>';
}
function panel(i,n){
 if(i===4)return picture(8+n);
 return '<span aria-hidden="true" class="art moment" style="--x:'+((n+.01)/3.02*100)+'%;--y:'+((i+.01)/3.02*100)+'%"></span>';
}
function step(){
 const i=state.answers.length,q=questions[i];
 const stars=questions.map((_,k)=>'<i class="'+(k<i?(state.answers[k]===null?'passed':'collected'):k===i?'current':'')+'">'+icon(k<i&&state.answers[k]!==null?'paw':'star')+'</i>').join('');
 const html='<div class="progress"><div class="stars" aria-hidden="true">'+stars+'</div><span>'+(i===4?'最后一题':'第 <strong>'+(i+1)+'</strong> 题，共 5 题')+'</span></div>'+
 '<div class="question"><h1 tabindex="-1">'+q.prompt.replace('，','，<br class="phone-break">')+'</h1><div class="answers">'+q.choices.map((label,j)=>'<button class="choice" type="button" data-act="pick" data-num="'+j+'">'+panel(i,j)+'<span class="caption">'+label+'</span></button>').join('')+'</div></div>'+
 '<div class="q-foot"><button class="link" data-act="'+(i?'prev':'home')+'">'+(i?'上一题':'返回首页')+'</button><button class="link pass" data-act="skip">都不像，跳过</button></div>';
 change('trip','<section class="trip"><div id="task" class="final-choice">'+html+'</div></section>');
}
function pick(btn){
 if(busy||page!=='trip')return;
 busy=true;btn.classList.add('picked');
 const opt=btn.dataset.act==='skip'?null:Number(btn.dataset.num);
 advancing=setTimeout(()=>{
   state.answers.push(opt);
   while(state.remainder && state.answers.length<5 && state.remainder[state.answers.length]!=null){state.answers.push(state.remainder[state.answers.length])}
   if(state.answers.length===questions.length){
     delete state.remainder;const answers=state.answers.slice();state.answers=[];
     if(answers.slice(0,4).some(v=>v!==null))state.last=answers;
     persist();result(score(answers));
   }else{persist();step()}
 },175);
}
function portrait(id){
 const offset=n=>(n+.00625)/3.0125*100+'%';
 return '<div class="portrait" role="img" aria-label="'+profiles[id].name+'" style="--x:'+offset(id%4)+';--y:'+offset(Math.floor(id/4))+'"></div>';
}
function animalTitle(id,tag='h1'){
 const p=profiles[id];
 return '<div class="portrait-outer">'+portrait(id)+goldStar+'</div><'+tag+' tabindex="-1">'+p.name+'</'+tag+'><p class="line">'+p.line.replace('，','，<br class="phone-break">')+'</p><div class="tags">'+p.tags.map(t=>'<span class="tag">'+t+'</span>').join('')+'</div>';
}
function savedMatch(){
 if(state.last)return score(state.last);
 if(state.old)return {...legacyResult(state.old),old:true,missing:0};
 return null;
}
function reasons(m){
 if(m.answers){
  return '<div class="reasons">'+questions.slice(0,4).map((q,i)=>{
    const n=m.answers[i];
    if(n===null)return '';
    return '<div class="explain"><b>'+q.reasons[n]+'</b><span>'+q.reads[n]+'</span></div>';
  }).join('')+'</div>';
 }
 if(m.example)return '';
 return '<p>'+m.bits.map((v,i)=>axisLabels[i][v]).join('、')+'。</p>';
}
function why(m){
 if(m.example)return '';
 const note=m.old?'这是你上次的匹配结果。沿用当时的选择，小礼物只是一句祝福。':m.missing?'只看你答过的题。跳过的题不算分，第五题单独解读。':'前四题用来匹配动物，第五题只看你希望别人怎么帮你。';
 return '<details class="basis"><summary>'+(m.missing?'哪些选择让我像它？':'为什么是这只动物？')+'</summary>'+reasons(m)+'<p class="rule">'+note+'</p></details>';
}
function supportText(m){
 if(m.old)return '<details class="souvenir"><summary>上次的小礼物 · '+m.wish.title+'</summary><p>'+m.wish.line+'</p></details>';
 if(!m.need)return '';
 return '<section class="need"><h2>'+icon('heart')+'累的时候，你希望'+m.need.title+'</h2><p>你选了“'+questions[4].choices[m.answers[4]]+'”。'+m.need.note+'</p></section>';
}
function care(m,p){
 if(!m.need||!m.answers)return '';
 const line=p.closings[m.answers[4]];
 return '<section class="need close"><h2>'+icon('heart')+'你希望'+m.need.title+'</h2><blockquote>“'+line+'”</blockquote></section>'+
 '<details class="ask"><summary>需要帮忙时，怎么开口？</summary><p>“'+m.need.ask+'”</p></details>';
}
function profileText(p,guide=false){
 const heading=guide?'h4':'h2';
 const parts=[['moon',p.front,p.story],['spark',p.turn,p.inside],['star',p.extraTitle,p.extra],['pen','下次可以试试',p.tip]];
 return parts.map(([symbol,headingText,body])=>'<'+heading+'>'+(guide?'':icon(symbol))+headingText+'</'+heading+'><p>'+body+'</p>').join('');
}
function reading(p,m){
 return profileText(p)+care(m,p)+(m.old?supportText(m):'')+why(m);
}

function partial(m){
 const few=m.missing!==4;
 const title=few?'有 '+m.ids.length+' 种动物和你相似':'还没有足够的线索';
 const intro=few?'点开看看，哪一只更像你？':'你跳过了前四题。这次先不猜，可以回去选一道最像你的。';
 const grid=few?'<div class="matches">'+m.ids.map(id=>'<button class="thumb" data-act="matched" data-num="'+id+'">'+portrait(id)+'<b>'+profiles[id].name+'</b><span>'+profiles[id].tags.slice(0,2).join(' · ')+'</span></button>').join('')+'</div>':'';
 const revise='<button class="soft" data-act="fill">补答跳过的题</button>';
 change('result','<section class="result"><div class="partial"><h1 tabindex="-1">'+title+'</h1><p>'+intro+'</p>'+grid+reasons(m)+supportText(m)+'<div class="actions">'+revise+'<button class="soft" data-act="restart">重新开始</button></div></div></section>');
}
function result(m=savedMatch(),chosen){
 if(!m)return home();
 active=m;
 if(m.id===null){
   if(!m.ids.includes(chosen))return partial(m);
   active={...m,id:chosen};
 }
 const p=profiles[active.id];
 const label=m.example?'灵魂动物 · 结果示例':m.missing?'和你相似的动物之一':m.old?'你上次测出的灵魂动物':'你的灵魂动物是';
 const extra=m.missing?'<button class="link" data-act="compare">查看其他相似动物</button>':'';
 const again=m.example?'我也测测':m.old?'试试新题':'再测一次';
 change('result','<section class="result"><div class="report"><div class="summary"><div class="eyebrow">'+goldStar+label+goldStar+'</div>'+animalTitle(active.id)+
 '<div class="actions"><button class="gold" data-act="poster">'+icon('save')+'保存海报</button><button class="soft" data-act="restart">'+again+'</button></div>'+extra+'</div><article class="detail">'+
 reading(p,active)+'</article></div>'+
 '<p class="fine">趣味测试，仅供娱乐 · 答案只保存在此浏览器</p></section>');
}
function fill(){
 const a=active.answers;
 state.answers=a.slice(0,a.indexOf(null));state.remainder=a.slice();persist();step();
}
function show(title,html,small=false){
 modal.classList.toggle('small',small);
 wrap.innerHTML='<div class="dialog-top"><h2 id="modal-name">'+title+'</h2><button class="disc" data-act="close" aria-label="关闭">'+icon('close')+'</button></div>'+html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 wrap.querySelector('button')?.focus({preventScroll:true});
}
function gallery(){
 show('动物图鉴','<div class="gallery">'+profiles.map((p,i)=>'<button class="thumb" data-act="animal" data-num="'+i+'" aria-label="认识'+p.name+'">'+portrait(i)+'<span>'+p.name+'</span></button>').join('')+'</div>');
}
function animal(id){
 const p=profiles[id];
 show('动物图鉴','<article class="animal-info">'+animalTitle(id,'h3')+'<div class="guide-text">'+profileText(p,true)+'</div><button class="soft" data-act="gallery">'+icon('book')+'查看全部动物</button></article>');
}
function buttonAct(e){
 const b=e.target.closest('[data-act]');if(!b)return;
 const act=b.dataset.act;
 if(busy)return;
 switch(act){
  case 'home':clearExample();home();break;
  case 'start':step();break;
  case 'restart':clearExample();begin();break;
  case 'pick':case 'skip':pick(b);break;
  case 'compare':result({...active,id:null});break;
  case 'matched':result(active,Number(b.dataset.num));break;
  case 'fill':fill();break;
  case 'prev':if(state.answers.length)state.answers.pop();persist();step();break;
  case 'result':result();break;
  case 'gallery':gallery();break;
  case 'animal':animal(+b.dataset.num);break;
  case 'close':modal.close();break;
  case 'poster':openPoster();break;
  case 'share':sharePoster();break;
 }
}
document.addEventListener('click',buttonAct);
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||modal.open||page!=='trip')return;
 const k=e.key.toLowerCase();
 const pos='abcd'.includes(k)?'abcd'.indexOf(k):Number(k)-1;const button=main.querySelectorAll('.choice')[pos];if(button){e.preventDefault();button.click()}
});
loadImg('animals','animals.webp');loadImg('cards','choices.webp');loadImg('night','starlight.webp');
loadImg('moments','everyday.webp');
function clearExample(){
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
}
function landing(){
 const id=location.hash==='#owl'?0:location.hash==='#rabbit'?7:null;
 if(id===null){home();return}
 const earlier=savedMatch();
 if(earlier?.id===id){result(earlier);return}
 const n=id===0?0:3;
 result({id,example:true,missing:0,answers:[null,null,null,null,n],need:support[n]});
}
window.addEventListener('hashchange',()=>{if(modal.open)modal.close();landing()});
landing();
/* Draw an image in the browser so the recipient can keep it without a server upload. */
async function drawCard(id,wish){
 await Promise.all([images.animals.decode(),images.night.decode(),document.fonts.ready]);
 const p=profiles[id], c=document.createElement('canvas');
 c.width=1080;c.height=1440;const ctx=c.getContext('2d');
 const gold='#ffdf9e', ivory='#fff9eb', blue='#dce7ff';
 const serif='Starlit,"Songti SC","Noto Serif CJK SC",serif',sans='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
 const text=(s,x,y,size,color=ivory,font=serif,bold=true)=>{
   ctx.fillStyle=color;ctx.font=(bold?'700 ':'400 ')+size+'px '+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y,920);
 };
 const star=(x,y,r)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(r,r*1.3);ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(0,-1);
   for(let a=0;a<4;a++){ctx.quadraticCurveTo(.09,-.09,1,0);ctx.rotate(Math.PI/2)}
   ctx.fill();ctx.restore();
 };
 function ring(r,w,alpha=1){
   ctx.beginPath();ctx.arc(540,493,r,0,Math.PI*2);ctx.lineWidth=w;ctx.strokeStyle='rgba(255,221,157,'+alpha+')';ctx.stroke()
 }
 const sky=images.night;
 ctx.drawImage(sky,0,0,sky.naturalWidth*.465,sky.naturalHeight*.93,0,0,1080,1440);
 const g=ctx.createLinearGradient(0,0,0,1440);g.addColorStop(0,'rgba(16,27,77,.25)');g.addColorStop(.6,'rgba(11,24,65,.47)');g.addColorStop(1,'rgba(10,19,55,.85)');ctx.fillStyle=g;ctx.fillRect(0,0,1080,1440);
 ctx.strokeStyle='#efd6a491';ctx.lineWidth=2;ctx.strokeRect(37,37,1006,1366);
 for(const [x,y,r] of [[37,37,13],[1043,37,13],[37,1403,13],[1043,1403,13],[250,132,13],[830,132,13],[119,465,13],[923,376,9],[892,688,16],[153,860,15],[194,812,6],[958,938,6],[164,590,7]])star(x,y,r);
 text('我 的 灵 魂 动 物',540,130,40,gold);
 const a=images.animals,n=a.naturalWidth/4,m=a.naturalHeight/4;
 ctx.save();ctx.beginPath();ctx.arc(540,493,270,0,Math.PI*2);ctx.clip();
 ctx.drawImage(a,(id%4)*n+2,Math.floor(id/4)*m+2,n-4,m-4,270,223,540,540);ctx.restore();
 ring(270,3);ring(286,2,.83);ring(298,1,.48);star(748,295,28);star(328,683,19);
 text(p.name,540,897,94);
 p.tags.forEach((t,i)=>text(t,540+226*(i-1),1017,34,blue,sans,false));star(426,1018,7);star(653,1018,7);
 const cut=p.line.indexOf('，')+1;
 if(cut>0){
   text(p.line.slice(0,cut),540,1114,46,gold);
   text(p.line.slice(cut),540,1188,46,gold);
 }else{text(p.line,540,1150,43,gold)}
 ctx.lineWidth=2;ctx.strokeStyle='#ffdfa09c';ctx.beginPath();ctx.moveTo(250,1257);ctx.lineTo(499,1257);ctx.moveTo(581,1257);ctx.lineTo(830,1257);ctx.stroke();star(540,1257,15);
 if(wish&&wish.line.length>24){
   let choices=Array.from(wish.line.matchAll(/[。，？！]/g),m=>m.index+1).filter(n=>n>4&&n<wish.line.length-4);
   const split=choices.sort((a,b)=>Math.abs(a-wish.line.length/2)-Math.abs(b-wish.line.length/2))[0]||Math.floor(wish.line.length/2);
   text(wish.line.slice(0,split),540,1303,33,blue,sans,false);
   text(wish.line.slice(split),540,1351,33,blue,sans,false);
 }else{text(wish?wish.line:'星 野 物 语   ·   灵 魂 动 物',540,1327,34,blue,sans,false)}
 return c;
}
async function openPoster(){
 const id=active.id;const wish=active.need?{line:profiles[id].closings[active.answers[4]]}:active.wish||null;
 const title='我的灵魂动物 · '+profiles[id].name;
 const filename=profiles[id].name+'-灵魂动物.png';
 show('保存海报','<p class="fine" style="padding:40px">正在生成海报…</p>',true);
 try{
   const c=await drawCard(id,wish);
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
   if(!modal.open || !wrap.querySelector('.fine'))return;
   if(!blob)throw Error('PNG unavailable');
   if(posterUrl)URL.revokeObjectURL(posterUrl);
   posterUrl=URL.createObjectURL(blob);const src=posterUrl;
   posterFile=blob&&typeof File!=='undefined'?new File([blob],filename,{type:'image/png'}):null;
   let share=false;
   try{share=posterFile && navigator.canShare?.({files:[posterFile]})}catch{}
   show('保存海报','<div class="poster"><img alt="'+title+'" src="'+src+'"><p class="fine">手机上可长按海报保存到相册</p><div class="actions"><a class="gold" href="'+src+'" download="'+filename+'">'+icon('save')+'下载图片</a>'+(share?'<button class="soft" data-act="share">分享海报</button>':'')+'</div></div>',true);
 }catch{if(modal.open)show('生成海报','<div class="poster">插画还没加载完成，请检查网络后再试。<div class="actions"><button class="gold" data-act="poster">重新生成</button></div></div>',true)}
}
async function sharePoster(){
 try{await navigator.share({files:[posterFile]})}
 catch(e){if(e.name!=='AbortError')wrap.querySelector('.fine').textContent='当前浏览器无法分享，可长按海报或下载图片。'}
}
