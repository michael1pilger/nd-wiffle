// ND Wiffle Dynasty: deterministic, isolated plate-appearance engine.
export const VERSION='0.9.0';
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function rng(seed=1){let state=(Number(seed)>>>0)||1;return {next(){state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296},get state(){return state}}}
export const shuffle=(xs,r)=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(r.next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const limits={3:30,5:48,7:54}; // integer half-out units
export const cost=inning=>inning>3?1:2;
export function canPitch(used,length,game,inning){return length===7&&game===7||used+cost(inning)<=limits[length]}
const probability=(x)=>clamp(x,.005,.995);
const logit=p=>Math.log(probability(p)/(1-probability(p)));
const logistic=x=>1/(1+Math.exp(-x));
export const BASE={walk:.208,k:.290,hit:.396,hr:.23,double:.12,triple:.02}; // conditional on preceding outcomes; defaults replaced by historical estimates
const odds=(p,b,pit)=>logistic(logit(p)+b+pit);
export function outcome(b,p,base,r,approach='balanced',field=50,pitchApproach='balanced',mental={}){const bm=clamp(((b.confidence??50)-50)*.0015+((b.morale??50)-50)*.0007+(mental.bat||0),-.12,.12),pm=clamp(((p.confidence??50)-50)*.0015+((p.morale??50)-50)*.0007+(mental.pit||0),-.12,.12);const a={...b.bat,hit:b.bat.hit+bm,k:b.bat.k-bm*.5},d={...p.pit,hit:p.pit.hit-pm,k:p.pit.k+pm*.5};const w=odds(base.walk,a.walk,d.walk);const k=odds(base.k,a.k,d.k);const h=odds(base.hit,a.hit,d.hit-(field-50)*.003);const hr=odds(base.hr,a.hr,d.hr);let walk=w,ko=k,hit=h,power=hr;if(approach==='patient'){walk=clamp(w+.04,0,.8);ko=clamp(k+.015,0,.9)}if(approach==='aggressive'){walk=clamp(w-.035,0,.8);ko=clamp(k+.045,0,.9);power=clamp(hr+.05,0,.9)}if(approach==='contact'){ko=clamp(k-.035,0,.9);power=clamp(hr-.045,0,.9)}if(pitchApproach==='attack'){walk=clamp(walk-.035,0,.9);ko=clamp(ko+.025,0,.9);hit=clamp(hit+.025,0,.98);power=clamp(power+.025,0,.9);}else if(pitchApproach==='corners'){walk=clamp(walk+.04,0,.9);ko=clamp(ko+.035,0,.9);hit=clamp(hit-.025,0,.98);power=clamp(power-.025,0,.9);}if(r.next()<walk)return 'BB';if(r.next()<ko)return 'K';if(r.next()>=hit)return 'OUT';if(r.next()<power)return 'HR';const x=r.next();return x<base.triple?'3B':x<base.triple+base.double?'2B':'1B'}
const newBat=()=>({GP:0,PA:0,AB:0,H:0,BB:0,K:0,HR:0,'1B':0,'2B':0,'3B':0,R:0,RBI:0});
const newPit=()=>({Apps:0,Starts:0,BF:0,Outs:0,H:0,BB:0,K:0,HR:0,R:0,ER:0});
export const battingValue=p=>p.bat.hit-p.bat.k*.45+p.bat.hr*.28+p.bat.walk*.25;
export const pitchingValue=p=>-p.pit.hit+p.pit.k*.5-p.pit.walk*.55-p.pit.hr*.15;
export const overall=p=>battingValue(p)+(p.twoWay?pitchingValue(p)*.8:0);
export function lineup(roster,order=[]){const rank=new Map(order.map((id,i)=>[id,i]));return [...roster].sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity)||battingValue(b)-battingValue(a)||a.id.localeCompare(b.id))}
export function choosePitcher(roster,usage,length,g,inn){return [...roster].filter(p=>canPitch(usage[p.id]||0,length,g,inn)).sort((a,b)=>pitchingValue(b)-pitchingValue(a)||a.id.localeCompare(b.id))[0]}
// Ghost runners retain the identity and responsible pitcher, but do not occupy a real fielding/batting slot.
export function advance(bases,ev,batter,r,outs){const scored=[];let next=[null,null,null],extraOut=0;const score=x=>{if(x)scored.push(x)};
 if(ev==='BB'){next=[...bases];if(bases[0]){if(bases[1]){if(bases[2])score(bases[2]);next[2]=bases[1]}next[1]=bases[0]}next[0]=batter;}
 else if(ev==='HR'){bases.forEach(score);score(batter)}
 else if(['1B','2B','3B'].includes(ev)){const n=Number(ev[0]);for(let i=2;i>=0;i--){const runner=bases[i];if(!runner)continue;let j=i+n;if(j<3&&n<3&&r.next()<(outs===2?.43:.28)&&!next[j+1])j++;if(j>=3)score(runner);else next[j]=runner}next[n-1]=batter;}
 else {next=[...bases];if(ev==='OUT'&&outs<2&&bases[0]&&r.next()<.10){next[0]=null;extraOut=1;}else if(ev==='OUT'&&outs<2&&bases[2]&&r.next()<.18){score(bases[2]);next[2]=null;}}
 return {bases:next,scored,extraOut};}
export function* gameSteps(away,home,{r,base=BASE,length=3,game=1,usage={},approach={},keepLog=false,controlTeam=null,controlPlayer=null,pauseAfter=false,seriesScore=null,regulation=3,exhibition=false,postseason=false}={}){
 const teams=[away,home],orders=teams.map(t=>lineup(t.players,t.battingOrder)),score=[0,0],idx=[0,0],bat={},pit={},log=[],allowed=[{H:0,BB:0},{H:0,BB:0}],pitchers=[new Set(),new Set()];
 for(const order of orders)for(const p of order){bat[p.id]=newBat();bat[p.id].GP=1;pit[p.id]=newPit()}
 let inning=1,done=false,reason='regulation',pa=0;const started=[false,false],activePitchers=[null,null];
 if(orders.some(o=>o.length<3))throw Error('Use playSeries for forfeits');
 while(!done){for(let side=0;side<2&&!done;side++){
   if(inning>=regulation&&side===1&&score[1]>score[0]){done=true;break}
   const def=1-side,order=orders[side],field=orders[def].slice(0,9).reduce((s,p)=>s+(p.field||50),0)/Math.min(9,orders[def].length);
   let outs=0,bases=[null,null,null];if(inning>regulation){const previous=order[(idx[side]+order.length-1)%order.length];bases[1]={id:previous.id,pitcher:null,automatic:true}}
   while(outs<3&&!done){
    const eligible=orders[def].filter(p=>exhibition?(p.id!==teams[def].pitchingOrder?.[0]||(usage[p.id]||0)<30):canPitch(usage[p.id]||0,length,game,inning));
    const preference=teams[def].pitchingOrder||[];
    let p=(teams[def].id===controlTeam?eligible.find(q=>q.id===activePitchers[def]):null)||preference.map(id=>eligible.find(q=>q.id===id)).find(Boolean)||choosePitcher(orders[def],usage,length,game,inning);if(!p){if(postseason)throw Error('All postseason pitchers exhausted; no result recorded.');reason='pitching eligibility exhausted';score[def]=0;score[side]=Math.max(5,score[side]);done=true;break}
    const b=order[idx[side]++%order.length];let tactic=approach[b.id]||'balanced',pitchTactic='balanced';
    if((controlTeam&&(teams[side].id===controlTeam||teams[def].id===controlTeam))||controlPlayer===b.id||controlPlayer===p.id){
      const defense=teams[def].id===controlTeam||controlPlayer===p.id;const canChangePitcher=teams[def].id===controlTeam;
      const choice=yield {game,length,inning,side,outs,score:[...score],seriesScore,away:away.id,home:home.id,batter:b.id,batterName:b.name,pitcher:p.id,pitcherName:p.name,defense,canChangePitcher,batterStats:{...bat[b.id]},pitcherStats:{...pit[p.id]},bases:bases.map(x=>x?{...x,name:order.find(q=>q.id===x.id)?.name||x.id,ghost:!!x.ghost||x.id===b.id}:null),eligible:canChangePitcher?eligible.map(q=>({id:q.id,name:q.name,used:usage[q.id]||0,remaining:length===7&&game===7?null:Math.max(0,limits[length]-(usage[q.id]||0))})):[],log:log.slice(-8)};
      if(canChangePitcher&&choice?.pitcher){const replacement=eligible.find(q=>q.id===choice.pitcher);if(!replacement)throw Error('Pitcher not eligible');p=replacement;}
      if(!defense&&['balanced','patient','aggressive','contact'].includes(choice?.approach))tactic=choice.approach;if(defense&&['balanced','attack','corners'].includes(choice?.pitchApproach))pitchTactic=choice.pitchApproach;
    }
    activePitchers[def]=p.id;
    for(const runner of bases)if(runner?.id===b.id)runner.ghost=true;
    const ps=pit[p.id],bs=bat[b.id];if(!pitchers[def].has(p.id)){pitchers[def].add(p.id);ps.Apps=1;if(!started[def]){ps.Starts=1;started[def]=true}}
    const close=inning>=regulation&&Math.abs(score[0]-score[1])<=2;const boost=(t,q)=>((t.managerSkills?.tactics??50)-50)*.0008+(close?((t.managerSkills?.clutchLeadership??50)-50)*.001+((q.clutch??50)-50)*.0007:0);const ev=outcome(b,p,base,r,tactic,field,pitchTactic,{bat:boost(teams[side],b),pit:boost(teams[def],p)});pa++;bs.PA++;ps.BF++;if(ev==='BB'){bs.BB++;ps.BB++;allowed[def].BB++}else{bs.AB++;if(ev==='K'){bs.K++;ps.K++}else if(ev!=='OUT'){bs.H++;bs[ev]++;ps.H++;allowed[def].H++;if(ev==='HR')ps.HR++}}
    const priorScore=score[side];const step=advance(bases,ev,{id:b.id,pitcher:p.id},r,outs);bases=step.bases;
    let recorded=(ev==='OUT'||ev==='K')?1+step.extraOut:0;recorded=Math.min(3-outs,recorded);outs+=recorded;ps.Outs+=recorded;usage[p.id]=(usage[p.id]||0)+recorded*(exhibition?2:cost(inning));
    for(const runner of step.scored){score[side]++;if(bat[runner.id])bat[runner.id].R++;bs.RBI++;if(runner.pitcher&&pit[runner.pitcher]){pit[runner.pitcher].R++;pit[runner.pitcher].ER++}else ps.R++;
      // Walk-off and mercy rules stop play immediately, except all HR runners score on a walk-off HR.
      if(!exhibition&&Math.abs(score[0]-score[1])>=10){reason='mercy';done=true;break}if(side===1&&inning>=regulation&&score[1]>score[0]){reason='walk-off';done=true;if(ev!=='HR')break}}
    if(keepLog)log.push({inning,side,batter:b.id,pitcher:p.id,event:ev,outs,score:[...score],runs:score[side]-priorScore});
    if(pauseAfter&&controlPlayer&&(controlPlayer===b.id||controlPlayer===p.id)){
      // Stop before any AI plate appearance or inning/game transition can obscure the result.
      yield {kind:'result',game,length,inning,side,outs,score:[...score],seriesScore,away:away.id,home:home.id,batter:b.id,batterName:b.name,pitcher:p.id,pitcherName:p.name,defense:controlPlayer===p.id,event:ev,runs:score[side]-priorScore,recorded,reason:done?reason:null,batterStats:{...bs},pitcherStats:{...ps},bases:bases.map(x=>x?{...x,name:order.find(q=>q.id===x.id)?.name||x.id}:null),log:log.slice(-8)};
    }
    if(pa>10000)throw Error('Simulation runaway; check rates');
   }
 }if(done)break;if(inning>=regulation&&score[0]!==score[1])break;inning++;}
 const feats=[];for(let d=0;d<2;d++){if(reason!=='pitching eligibility exhausted'&&pitchers[d].size===1&&allowed[d].H===0){const id=[...pitchers[d]][0];if(pit[id].Outs>=9)feats.push({player:id,kind:allowed[d].BB===0?'PG':'NH'})}}
 return {away:away.id,home:home.id,score,innings:inning,reason,bat,pit,feats,log};
}
export function playGame(away,home,options={}){const gen=gameSteps(away,home,{...options,controlTeam:null,controlPlayer:null});return gen.next().value;}
export function* seriesSteps(away,home,{r,base=BASE,length=3,playoff=false,attendance=true,keepLog=false,controlTeam=null,controlPlayer=null,pauseAfter=false}={}){
 const available=t=>{const draw=()=>t.players.filter(p=>!attendance||r.next()<Math.min(1,(p.attendance??(p.userControlled ? .995 : .98))+(playoff ? .035 : 0)+((t.managerSkills?.chemistry??50)-50)*.0004));let players=draw();/* Small historical rosters coordinate availability before forfeiting. */for(let i=0;attendance&&t.players.length<=5&&players.length<3&&i<3;i++)players=draw();if(playoff&&players.length<Math.min(6,t.players.length)){const absent=t.players.filter(p=>!players.includes(p)).sort((a,b)=>(b.attendance??.9)-(a.attendance??.9));players.push(...absent.slice(0,Math.min(6,t.players.length)-players.length));}return {...t,players};};
 const a=available(away),b=available(home),usage={},games=[],wins=[0,0],needed=Math.floor(length/2)+1;
 if(playoff&&(a.players.length<3||b.players.length<3))throw Error('Postseason requires at least three roster players per team; no forfeit recorded.');
 for(let g=1;g<=length;g++){let result;if(a.players.length<3||b.players.length<3){const w=a.players.length<3&&b.players.length<3?(g===1?0:g===2?1:r.next()<.5?0:1):a.players.length<3?1:0;result={away:a.id,home:b.id,score:w===0?[5,0]:[0,5],reason:'forfeit',bat:{},pit:{},feats:[],innings:0,log:[]}}else result=yield* gameSteps(g%2?a:b,g%2?b:a,{r,base,length,game:g,usage,keepLog,controlTeam,controlPlayer,pauseAfter,postseason:playoff,seriesScore:g%2?[...wins]:[wins[1],wins[0]]});
 games.push(result);const w=result.score[0]>result.score[1]?result.away:result.home;wins[w===a.id?0:1]++;if(playoff&&Math.max(...wins)>=needed)break}
 return {away:a.id,home:b.id,length,playoff,wins,games,usage,attendance:{[a.id]:a.players.map(p=>p.id),[b.id]:b.players.map(p=>p.id)}};
}
export function playSeries(away,home,options={}){return seriesSteps(away,home,{...options,controlTeam:null,controlPlayer:null}).next().value;}
export function standings(teams,series){const rows=Object.fromEntries(teams.map(t=>[t.id,{id:t.id,W:0,L:0,RF:0,RA:0}]));for(const s of series.filter(s=>!s.playoff))for(const g of s.games){const a=rows[g.away],b=rows[g.home];if(!a||!b)continue;a.RF+=g.score[0];a.RA+=g.score[1];b.RF+=g.score[1];b.RA+=g.score[0];if(g.score[0]>g.score[1]){a.W++;b.L++}else{b.W++;a.L++}}return Object.values(rows).sort((a,b)=>b.W/(b.W+b.L||1)-a.W/(a.W+a.L||1)||(b.RF-b.RA)-(a.RF-a.RA)||a.id.localeCompare(b.id))}
export function totals(series,type){const out={};for(const s of series)for(const g of s.games)for(const [id,line] of Object.entries(g[type]||{})){const row=out[id]??={};for(const [k,v] of Object.entries(line))row[k]=(row[k]||0)+v}return out}
// Draft assets are indexed by original round and franchise, not the receiving team.
export function effectiveRound(originalRound,origin,tagged){return originalRound+(tagged.includes(origin)?1:0)}
export function draftOrder(stand,playoffs,expansion=[]){
 const rank=new Map(stand.map((x,i)=>[x.id,i])), eliminated=new Map();
 const stage=s=>{const name=String(s.round||'').toLowerCase();return /world|^ws$/.test(name)?4:/semi/.test(name)?3:/quarter|first/.test(name)?2:/play.in|wild/.test(name)?1:s.length===7?4:s.length===5?3:2};
 let champion=null;for(const s of playoffs){const w=s.wins[0]>s.wins[1]?s.away:s.home,l=w===s.away?s.home:s.away;eliminated.set(l,{stage:stage(s),by:w});if(stage(s)===4)champion=w}
 const ids=stand.map(x=>x.id).filter(x=>!expansion.includes(x));const finish=id=>id===champion?5:eliminated.get(id)?.stage||0;
 const higher=(a,b,depth=0)=>{if(depth>8)return 0;const d=finish(b)-finish(a);if(d)return d;const aa=eliminated.get(a)?.by,bb=eliminated.get(b)?.by;if(aa&&bb&&aa!==bb){const v=higher(aa,bb,depth+1);if(v)return v}return (rank.get(a)??999)-(rank.get(b)??999)};
 return [...expansion,...ids.sort((a,b)=>-higher(a,b))];
}
