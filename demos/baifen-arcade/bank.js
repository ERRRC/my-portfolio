(function(root){
 'use strict';
 const skills={
  addsub:{route:'quick',name:'凑整加减',at:1,rule:'先凑整，再补回差额；注意减号。'},
  distribute:{route:'quick',name:'提取公因数',at:2,rule:'ab + ac = a(b + c)，先合并再乘。'},
  nearHundred:{route:'quick',name:'整百附近乘法',at:3,rule:'接近整百数时，拆成整百数加减小数值。'},
  division:{route:'quick',name:'整除与约分',at:2,rule:'先约去共同因数，或把除数拆成容易计算的因数。'},
  series:{route:'quick',name:'等差数列求和',at:3,rule:'和 = (首项 + 末项) × 项数 ÷ 2。'},
  cube:{route:'quick',name:'常用立方',at:4,rule:'a³ = a × a × a，先算平方再乘一次。'},
  decimalProduct:{route:'quick',name:'小数乘法',at:4,rule:'先按整数相乘，再按小数位数还原。'},
  whole:{route:'ratio',name:'由部分求整体',at:1,rule:'整体 = 部分 ÷ 比重。'},
  reverseRatio:{route:'ratio',name:'已知一方求另一方',at:2,rule:'先求每份的量，再乘所求一方的份数。'},
  threeAllocation:{route:'ratio',name:'三方比例分配',at:3,rule:'总量除以三方总份数，再乘所求一方份数。'},
  discount:{route:'ratio',name:'折扣还原',at:3,rule:'原价 = 折后价 ÷ 折扣率；八折就是 80%。'},
  margin:{route:'ratio',name:'成本利润率',at:4,rule:'利润率 = (售价 − 成本) ÷ 成本，分母不是售价。'},
  shareChange:{route:'ratio',name:'百分点变化',at:4,rule:'百分点变化 = 新比重 − 原比重，与相对增长率不同。'},
  current:{route:'growth',name:'基期求现期',at:1,rule:'现期 = 基期 × (1 + 增长率)。'},
  decrease:{route:'growth',name:'求减少量',at:2,rule:'减少量 = 基期 × 降幅；本题给出的是基期。'},
  recovery:{route:'growth',name:'下降后的恢复增幅',at:3,rule:'恢复增幅 = 降幅 ÷ (1 − 降幅)，下降与回升的基数不同。'},
  contribution:{route:'growth',name:'增长贡献率',at:3,rule:'贡献率 = 某部分的增长量 ÷ 总增长量 × 100%。'},
  baseShare:{route:'growth',name:'基期比重',at:4,rule:'基期比重 = 现期比重 × (1 + 整体增幅) ÷ (1 + 部分增幅)。'},
  total:{route:'average',name:'平均数求总量',at:1,rule:'总量 = 平均数 × 数量。'},
  missing:{route:'average',name:'缺失数值',at:1,rule:'先由平均数还原总量，再减去其余数值之和。'},
  addedMean:{route:'average',name:'加入一人的新均值',at:2,rule:'新总量 = 原人数 × 原均值 + 新值，新人数也要加 1。'},
  efficiencyRatio:{route:'average',name:'效率与时间反比',at:3,rule:'同一项工作，效率比与所需时间比互为反比。'},
  remainingWork:{route:'average',name:'先独做再合作',at:4,rule:'先算剩余工作比例，再除以两人的合作效率。'},
  timeWeightedSpeed:{route:'average',name:'分段时间均速',at:4,rule:'平均速度 = 两段总路程 ÷ 两段总时间。'}
 };
 const fmt=n=>String(Number(n.toFixed(4)));
 function generate(skill,advanced,random,stage){
  const breadth=[.4,.6,.8,1][Math.max(1,Math.min(4,Math.floor(stage)))-1];
  const p=a=>a[Math.min(a.length-1,Math.floor(random()*Math.max(1,Math.ceil(a.length*breadth))))];
  const n=(lo,hi)=>lo+Math.floor(random()*(Math.max(0,Math.floor((hi-lo)*breadth))+1));
  const k=n(2,advanced?60:25),rates=advanced?[5,10,12.5,15,20,25,30,35,37.5,40,50,60,62.5,75]:[10,20,25,50,12.5,5,15,30,40];
  let answer,unit='',prompt,hint,inputs={},wrong=[];
  if(skill==='square'){const a=n(advanced?21:11,advanced?69:39);inputs={a};answer=a*a;prompt=a+'² = ?';hint=a+' × '+a+' = '+answer;}
  if(skill==='product'){const a=n(2,advanced?20:10)*10,b=n(1,advanced?9:5);inputs={a,b};answer=a*a-b*b;prompt=(a+b)+' × '+(a-b)+' = ?';hint=a+'² − '+b+'² = '+answer;}
  if(skill==='multiply'){const a=k*p([2,4,8,10]),b=p(advanced?[25,125,75,250,625]:[25,125,50,75]);inputs={a,b};answer=a*b;prompt=a+' × '+b+' = ?';const [num,den]={25:[100,4],125:[1000,8],75:[300,4],250:[1000,4],625:[10000,16],50:[100,2]}[b];hint=a+' × '+num+' ÷ '+den+' = '+answer;}
  if(skill==='addsub'){const a=n(12,advanced?250:90)*10+n(1,9),b=n(5,advanced?90:40)*10-n(1,9),c=n(1,Math.floor((a+b)/20))*10;inputs={a,b,c};answer=a+b-c;prompt=a+' + '+b+' − '+c+' = ?';hint='先算 '+a+' + '+b+' = '+(a+b)+'，再减 '+c+' = '+answer;}
  if(skill==='distribute'){const a=n(3,advanced?45:20),b=n(2,advanced?24:10),c=n(2,advanced?24:10);inputs={a,b,c};answer=a*(b+c);prompt=a+'×'+b+' + '+a+'×'+c+' = ?';hint=a+' × ('+b+' + '+c+') = '+answer;}
  if(skill==='nearHundred'){const center=p(advanced?[100,200,300,500]:[100,200]),a=center+n(1,advanced?15:6),b=center-n(1,advanced?15:6);inputs={a,b,center};answer=a*b;prompt=a+' × '+b+' = ?';hint='('+center+' + '+(a-center)+') × ('+center+' − '+(center-b)+') = '+answer;}
  if(skill==='division'){const divisor=p(advanced?[25,125,75,15,16,24,32]:[25,5,8,12,15]),quotient=n(8,advanced?160:60),dividend=divisor*quotient;inputs={dividend,divisor};answer=quotient;prompt=dividend+' ÷ '+divisor+' = ?';hint=divisor+' × '+quotient+' = '+dividend+'，所以商为 '+quotient;}
  if(skill==='series'){const first=n(1,advanced?60:25),step=n(1,advanced?9:4),count=n(4,advanced?30:12),last=first+step*(count-1);inputs={first,step,count,last};answer=(first+last)*count/2;prompt='等差数列：首项 '+first+'、末项 '+last+'、共 '+count+' 项｜和？';hint='('+first+' + '+last+') × '+count+' ÷ 2 = '+answer;}
  if(skill==='cube'){const a=n(advanced?6:2,advanced?20:12);inputs={a};answer=a**3;prompt=a+'³ = ?';hint=a+'² × '+a+' = '+answer;}
  if(skill==='decimalProduct'){const a=n(12,advanced?95:39)/10,b=p([.5,1.5,2.5,1.2,1.25,3.5,7.5,12.5]);inputs={a,b};answer=a*b;prompt=a+' × '+b+' = ?';hint=fmt(a*10)+' × '+fmt(b*100)+' ÷ 1000 = '+fmt(answer);}
  if(['part','share','whole'].includes(skill)){const whole=k*p([40,80,120,200]),rate=p(rates),part=whole*rate/100;inputs={whole,rate,part};
   if(skill==='part'){answer=part;prompt=whole+' 的 '+rate+'% 是多少？';hint=whole+' × '+rate+'% = '+fmt(part);}
   if(skill==='share'){answer=rate;unit='%';prompt=fmt(part)+' 占 '+whole+' 的多少？';hint=fmt(part)+' ÷ '+whole+' × 100% = '+rate+'%';}
   if(skill==='whole'){answer=whole;prompt=fmt(part)+' 占总量 '+rate+'%｜总量？';hint=fmt(part)+' ÷ '+rate+'% = '+whole;}
  }
  if(['allocation','reverseRatio','threeAllocation'].includes(skill)){const a=n(2,advanced?9:5),b=a+n(1,advanced?7:4),c=n(2,advanced?12:6),per=k*5,total=(a+b+(skill==='threeAllocation'?c:0))*per;inputs=skill==="allocation"?{a,b,total}:skill==="reverseRatio"?{a,b,known:a*per}:{a,b,c,total};
   if(skill==='allocation'){answer=a*per;prompt='甲∶乙='+a+'∶'+b+'，共 '+total+'｜甲？';hint=total+' ÷ '+(a+b)+' × '+a+' = '+answer;}
   if(skill==='reverseRatio'){answer=b*per;prompt='甲∶乙='+a+'∶'+b+'，甲 '+a*per+'｜乙？';hint=a*per+' ÷ '+a+' × '+b+' = '+answer;}
   if(skill==='threeAllocation'){answer=c*per;prompt='甲乙丙='+a+'∶'+b+'∶'+c+'，共 '+total+'｜丙？';hint=total+' ÷ '+(a+b+c)+' × '+c+' = '+answer;}
  }
  if(skill==='multiple'){const times=n(advanced?21:25,advanced?170:80)/20;inputs={times};answer=(times-1)*100;unit='%';prompt='甲是乙的 '+times+' 倍｜甲比乙多？';hint='('+times+' − 1) × 100% = '+fmt(answer)+'%';}
  if(skill==='discount'){const original=k*20,rate=p([80,75,60,50,85,90,65,70]),paid=original*rate/100;inputs={paid,rate};answer=original;prompt=rate/10+' 折后 '+fmt(paid)+' 元｜原价？';hint=fmt(paid)+' ÷ '+rate+'% = '+original+' 元';unit='元';}
  if(skill==='margin'){const cost=k*40,rate=p(rates),sale=cost*(1+rate/100);inputs={cost,sale};answer=rate;unit='%';prompt='成本 '+cost+'，售价 '+fmt(sale)+'｜成本利润率？';hint='('+fmt(sale)+' − '+cost+') ÷ '+cost+' × 100% = '+rate+'%';}
  if(skill==='shareChange'){const before=n(10,50)/2,after=before+n(1,advanced?60:30)/2;inputs={before,after};answer=after-before;unit='个百分点';prompt='比重 '+before+'% → '+after+'%｜提高？';hint=after+' − '+before+' = '+fmt(answer)+' 个百分点';}
  if(['base','delta','rate','fall','current','decrease'].includes(skill)){const base=k*p([40,80,100,200]),rate=p(rates),current=base*(1+(['fall','decrease'].includes(skill)?-rate:rate)/100);inputs={base,rate,current};
   if(skill==='base'||skill==='fall'){answer=base;prompt='现期 '+fmt(current)+'，'+(skill==='fall'?'下降':'增长')+rate+'%｜基期？';hint=fmt(current)+' ÷ '+fmt(current/base)+' = '+base;}
   if(skill==='delta'){answer=current-base;prompt='现期 '+fmt(current)+'，增长 '+rate+'%｜增量？';hint=fmt(current)+' ÷ '+fmt(1+rate/100)+' × '+rate+'% = '+fmt(answer);wrong=[current*rate/100];}
   if(skill==='rate'){answer=rate;unit='%';prompt='从 '+base+' 增至 '+fmt(current)+'｜增幅？';hint='('+fmt(current)+' − '+base+') ÷ '+base+' × 100% = '+rate+'%';}
   if(skill==='current'){answer=current;prompt='基期 '+base+'，增长 '+rate+'%｜现期？';hint=base+' × '+fmt(1+rate/100)+' = '+fmt(answer);}
   if(skill==='decrease'){answer=base-current;prompt='基期 '+base+'，下降 '+rate+'%｜减少量？';hint=base+' × '+rate+'% = '+fmt(answer);}
  }
  if(skill==='successive'){const a=n(1,advanced?15:8)*5,b=n(1,advanced?12:6)*5;inputs={a,b};answer=a+b+a*b/100;unit='%';prompt='先增长 '+a+'%，再增长 '+b+'%｜总增幅？';hint=a+' + '+b+' + '+a+'×'+b+'÷100 = '+fmt(answer)+'%';wrong=[a+b];}
  if(skill==='recovery'){const original=k*120,rate=p([20,50,60,75,80]),current=original*(1-rate/100);inputs={original,current,rate};answer=rate/(100-rate)*100;unit='%';prompt='从 '+original+' 降至 '+fmt(current)+'｜恢复原值需增长？';hint='('+original+' − '+fmt(current)+') ÷ '+fmt(current)+' × 100% = '+fmt(answer)+'%';}
  if(skill==='contribution'){const totalDelta=k*40,rate=p([10,20,25,30,40,50,60,75]),partDelta=totalDelta*rate/100;inputs={totalDelta,partDelta};answer=rate;unit='%';prompt='总增量 '+totalDelta+'，甲增量 '+fmt(partDelta)+'｜贡献率？';hint=fmt(partDelta)+' ÷ '+totalDelta+' × 100% = '+rate+'%';}
  if(skill==='baseShare'){const [partRate,totalRate]=p([[20,25],[50,25],[25,50],[10,25],[40,25],[20,50]]),baseShare=n(1,advanced?7:5)*6,currentShare=baseShare*(100+partRate)/(100+totalRate);inputs={currentShare:Number(fmt(currentShare)),partRate,totalRate};answer=baseShare;unit='%';prompt='现比重 '+fmt(currentShare)+'%；部分增'+partRate+'%、整体增'+totalRate+'%｜基期比重？';hint=fmt(currentShare)+'% × '+fmt(1+totalRate/100)+' ÷ '+fmt(1+partRate/100)+' = '+baseShare+'%';}
  if(['mean','total','missing'].includes(skill)){const count=n(3,advanced?35:15),mean=n(12,advanced?150:60),total=count*mean,missing=mean+n(1,advanced?25:10);inputs=skill==="mean"?{n:count,total}:skill==="total"?{n:count,mean}:{n:count,total,mean,known:total-missing};
   if(skill==='mean'){answer=mean;prompt=count+' 人合计 '+total+'｜人均多少？';hint=total+' ÷ '+count+' = '+mean;}
   if(skill==='total'){answer=total;prompt=count+' 人，人均 '+mean+'｜合计多少？';hint=count+' × '+mean+' = '+total;}
   if(skill==='missing'){answer=missing;prompt=count+' 个数平均 '+mean+'，其余合计 '+inputs.known+'｜剩下的数？';hint=count+' × '+mean+' − '+inputs.known+' = '+missing;}
  }
  if(skill==='weighted'){const a=n(2,advanced?12:6),b=n(1,advanced?10:5),x=n(30,advanced?120:70),y=x+(a+b)*n(1,advanced?6:3);inputs={a,b,x,y};answer=(a*x+b*y)/(a+b);prompt=a+' 人均 '+x+'，'+b+' 人均 '+y+'｜总平均？';hint='('+a+'×'+x+' + '+b+'×'+y+') ÷ '+(a+b)+' = '+fmt(answer);wrong=[(x+y)/2];}
  if(skill==='work'||skill==='remainingWork'){const [u,v]=p([[2,2],[3,6],[4,12],[6,12],[5,20],[6,9],[8,24],[10,15]]),scale=n(1,advanced?20:10),a=u*scale,b=v*scale,days=Number(fmt(a*p([.25,.5,.75,.2,.4,.6,.8])));inputs=skill==="work"?{a,b}:{a,b,days};unit='天';
   if(skill==='work'){answer=a*b/(a+b);prompt='甲单独 '+a+' 天、乙 '+b+' 天｜合作？';hint=a+'×'+b+' ÷ ('+a+' + '+b+') = '+fmt(answer)+' 天';}
   else{answer=(1-days/a)/(1/a+1/b);prompt='甲独做需'+a+'天、乙'+b+'天；甲先做'+days+'天｜再合作几天？';hint='(1 − '+days+'/'+a+') ÷ (1/'+a+' + 1/'+b+') ≈ '+fmt(answer)+' 天';}
  }
  if(skill==='speed'){const [u,v]=p([[3,6],[4,6],[6,9],[6,12],[4,12],[3,15],[5,20]]),scale=n(5,advanced?18:12),a=u*scale,b=v*scale;inputs={a,b};answer=2*a*b/(a+b);prompt='等距离两段，时速 '+a+'、'+b+'｜均速？';hint='2 × '+a+' × '+b+' ÷ ('+a+' + '+b+') = '+fmt(answer)+' km/h';}
  if(skill==='addedMean'){const count=n(3,advanced?18:9),mean=n(20,advanced?90:50),extra=mean+(count+1)*n(1,advanced?5:3);inputs={count,mean,extra};answer=(count*mean+extra)/(count+1);prompt=count+' 人均 '+mean+'，加入数值 '+extra+' 的 1 人｜新均值？';hint='('+count+'×'+mean+' + '+extra+') ÷ '+(count+1)+' = '+fmt(answer);}
  if(skill==='efficiencyRatio'){const a=n(2,advanced?9:5),b=a+n(1,advanced?6:3),timeA=b*k;inputs={a,b,timeA};answer=timeA*a/b;unit='天';prompt='甲乙效率比 '+a+'∶'+b+'，甲需 '+timeA+' 天｜乙需？';hint=timeA+' × '+a+' ÷ '+b+' = '+fmt(answer)+' 天';}
  if(skill==='timeWeightedSpeed'){const t1=n(1,advanced?6:3),t2=n(1,advanced?6:3),v1=n(3,advanced?10:6)*10,v2=v1+(t1+t2)*n(2,advanced?8:5);inputs={t1,t2,v1,v2};answer=(t1*v1+t2*v2)/(t1+t2);unit='km/h';prompt=v1+'km/h 行驶'+t1+'h，'+v2+'km/h 行驶'+t2+'h｜均速？';hint='('+v1+'×'+t1+' + '+v2+'×'+t2+') ÷ '+(t1+t2)+' = '+fmt(answer)+' km/h';}
  if(answer===undefined)throw Error('Unknown skill: '+skill);
  return {answer,unit,prompt,hint,inputs,wrong};
 }
 const api={skills,generate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MathBank=api;
})(typeof globalThis!=='undefined'?globalThis:this);
