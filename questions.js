'use strict';
// Four behavioral preferences plus one independent support preference.
// null = skipped. A skip leaves both possibilities open.
const questions=[
 {prompt:'周五晚上突然有空了，你最想做什么？',
  choices:['回家躺沙发','自己去逛逛','单约一个好友','群里问谁还想聚'],
  reasons:['回家休息','独自逛逛','单约好友','找人聚聚'],
  reads:['空下来的时间，你想留给自己。','你喜欢自己做主，想逛多久就逛多久。','你想和一个聊得来的人单独待一会儿。','你想找几个人一起热闹一下。'],
  axis:0,bits:[0,0,1,1]},
 {prompt:'明天去外地玩，你会提前准备到哪一步？',
  choices:['把路线排好','只圈几个必去点','睡醒再决定','到时跟着走'],
  reasons:['排好路线','圈几个必去点','睡醒再决定','到时跟着走'],
  reads:['出发前有个清楚的安排，你更踏实。','你喜欢先定个大方向，细节可以再商量。','你想看当天的心情，再决定去哪儿。','行程有变化，你也愿意跟着调整。'],
  axis:3,bits:[0,0,1,1]},
 {prompt:'假如你开一家小店，你会先想到什么？',
  choices:['店名取什么好','让猫当店长吧','一个月租金多少','每天得起多早'],
  reasons:['先想店名','让猫当店长','先算租金','考虑几点起床'],
  reads:['你喜欢先想象这家店会是什么样子。','你喜欢开玩笑，也愿意想点新花样。','你会先估算一件事做起来要花多少钱。','你会考虑自己每天能不能按时起床开店。'],
  axis:1,bits:[1,1,0,0]},
 {prompt:'好友发来“好想辞职”，你最可能先回哪句？',
  choices:['一起捋捋原因？','帮你看看岗位？','受委屈了？我在','走，陪你吃点甜的'],
  reasons:['一起捋原因','帮忙看岗位','先问感受','吃点甜的'],
  reads:['遇到难题，你倾向于先弄清楚原因。','你习惯先看有哪些实际可行的办法。','你会先问对方是不是受了委屈。','你会先想办法让对方心情好一点。'],
  axis:2,bits:[0,0,1,1]},
 {prompt:'你累了一整天，最想听到哪句话？',
  choices:['去歇吧，剩下我来','不急，我等你','去试吧，我支持你','想说就说，我在听']}
];
const support=[
 {title:'有人替你分担',ask:'这件事你能从头到尾负责吗？办好了跟我说一声就行。',line:'我来搭把手，你先好好歇会儿。',note:'忙了一整天，有人主动接手一件事，会让你松一口气。'},
 {title:'有人愿意等你',ask:'我今天有点累，想睡一觉再决定。明天答复你行吗？',line:'不用赶，按自己的节奏来。',note:'有人愿意等，你就能慢慢想清楚自己想怎么做。'},
 {title:'有人相信你',ask:'我还没把握，但挺想试试。你能给我打打气吗？',line:'想试就去试，我支持你。',note:'你还没把握的时候，希望有人鼓励你试一试。'},
 {title:'有人认真听你说',ask:'我想把这件事从头说一遍。你先听我说完，咱们再想办法，好吗？',line:'你慢慢讲，我听着呢。',note:'你想先把心里的话说完，等心情平静了再讨论怎么办。'}
];
const wishes=[
 {title:'一键静音耳机',line:'今天可以晚点回消息。'},
 {title:'暂停时间的怀表',line:'慢一点也没关系。'},
 {title:'好运翻倍星',line:'祝你想试的那件事，开个好头。'},
 {title:'隔空拥抱枕',line:'想被抱抱的时候，就说出来吧。'},
 {title:'靠窗的专属座位',line:'给自己留一点安静的时间。'},
 {title:'双人音乐会门票',line:'愿你和喜欢的人一起听歌。'}
];
const axisLabels=[['享受独处','喜欢有人陪'],['先看现实条件','喜欢想象'],['先想办法','先顾感受'],['喜欢提前安排','愿意随时调整']];
function score(a){
 const bits=[null,null,null,null];
 questions.slice(0,4).forEach((q,i)=>{if(a[i]!==null)bits[q.axis]=q.bits[a[i]]});
 const ids=Array.from({length:16},(_,id)=>id).filter(id=>bits.every((b,i)=>b===null||b===((id>>(3-i))&1)));
 return {id:ids.length===1?ids[0]:null,ids,bits,answers:a,need:support[a[4]]||null,missing:bits.filter(b=>b===null).length};
}
function good(a){return Array.isArray(a)&&a.length<=5&&a.every(n=>n===null||(Number.isInteger(n)&&n>=0&&n<4))}
function getState(){
 const s=saved('starry-soul-v3');
 const before=previous(saved('starry-soul-v2'),saved('starry-soul-v1'));
 return {answers:good(s?.answers)&&s.answers.length<5?s.answers:[],last:good(s?.last)&&s.last.length===5?s.last:null,old:before.last,remainder:good(s?.remainder)&&s.remainder.length===5?s.remainder:undefined};
}
