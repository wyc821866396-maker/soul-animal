const legacyKeys=[[0,1],[3,0],[1,1],[2,0],[0,0],[3,1],[1,0],[2,1],[0,1],[3,0],[1,0],[2,0],[0,0],[3,1],[1,1],[2,1],[0,1],[3,0],[1,0],[2,0]];
function validClassic(a){return Array.isArray(a)&&a.length<=20&&a.every(x=>x===0||x===1)}
function validQuick(a){return Array.isArray(a)&&a.length<=5&&a.every((x,i)=>Number.isInteger(x)&&x>=0&&x<(i===4?4:2))}
function legacyResult(record){
  if(record.classic){
    const a=record.classic, votes=[[],[],[],[]];
    a.forEach((choice,i)=>{const [k,first]=legacyKeys[i];votes[k].push(choice===0?first:1-first)});
    const bits=votes.map(arr=>{const sum=arr.reduce((b,v)=>b+v,0);return sum*2===arr.length?arr[0]:Number(sum*2>arr.length)});
    return {id:bits.reduce((id,b)=>id*2+b,0), wish:wishes[4+a[4]], classic:a.length,bits};
  }
  const a=record, bits=[a[0],1-a[2],a[3],a[1]];
  return {id:bits.reduce((id,b)=>id*2+b,0),wish:wishes[a[4]],bits,classic:0};
}
function previous(raw,old){
  const empty={answers:[],last:null,carried:0};
  if(raw && validQuick(raw.answers) && raw.answers.length<5 && (!raw.last || (validQuick(raw.last)&&raw.last.length===5)||(validClassic(raw.last.classic)&&raw.last.classic.length>=5))){
    return {...empty,answers:raw.answers,last:raw.last||null,carried:Number.isInteger(raw.carried)&&raw.carried>=0&&raw.carried<=4?raw.carried:0};
  }
  if(!old)return empty;
  if(validClassic(old.last)&&old.last.length===20)empty.last={classic:old.last};
  if(validClassic(old.answers)){
    if(old.answers.length>=5)return {...empty,last:{classic:old.answers},reveal:true};
    // The older prompts asked about inviting a friend, packing, a mystery and a lost ticket.
    empty.answers=old.answers.map((v,i)=>i===0?1-v:v);
    empty.carried=empty.answers.length;
  }
  return empty;
}
