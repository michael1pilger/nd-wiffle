// v0.2: league-relative talent model. Offsets are on the PA log-odds scale.
import {clamp,battingValue,pitchingValue,overall,BASE} from './engine.mjs?v=0.4.0';
const keys=['walk','k','hit','hr'];
const n=v=>Number(v)||0;
const sum=(rs,k)=>rs.reduce((s,r)=>s+n(r[k]),0);
const logit=p=>Math.log(clamp(p,.005,.995)/(1-clamp(p,.005,.995)));
const normal=r=>Math.sqrt(-2*Math.log(Math.max(r.next(),1e-10)))*Math.cos(2*Math.PI*r.next());
export const emergencyPitch={walk:1.3,k:-1.4,hit:1.1,hr:.5};
export function targetRates(rows){
 const ab=sum(rows,'ABs'),bb=sum(rows,'BB'),pa=ab+bb,k=sum(rows,'Ks'),h=sum(rows,'Hits'),hr=sum(rows,'HRs'),d=sum(rows,'Doubles'),t=sum(rows,'Triples');
 if(pa<100||k>=ab||h>ab-k||hr>h||d+t>h-hr)return null;
 return {pa,recordedPA:sum(rows,'PAs'),ab,bb,k,h,hr,d,t,base:{walk:clamp(bb/pa,.005,.995),k:clamp(k/ab,.005,.995),hit:clamp(h/(ab-k),.005,.995),hr:clamp(hr/Math.max(1,h),.005,.995),double:clamp(d/Math.max(1,h-hr),0,.95),triple:clamp(t/Math.max(1,h-hr),0,.95)}};
}
// Pool observed and expected counts by era, using priors to shrink sparse samples.
function estimate(rows,baseByYear,pitch){
 const counts=Object.fromEntries(keys.map(k=>[k,{x:0,d:0,e:0}]));
 for(const row of rows){const base=baseByYear.get(+row.Season)||BASE,bb=n(row[pitch?'Walks':'BB']),bf=pitch?n(row.BF):n(row.ABs)+bb,ab=pitch?bf-bb:n(row.ABs),k=n(row.Ks),h=n(row.Hits),hr=n(row.HRs);
  const vals={walk:[bb,bf],k:[k,ab],hit:[h,ab-k],hr:[hr,h]};
  for(const key of keys){if(pitch&&key==='hr'&&(row.HRs==null||row.HRs===''))continue;const [x,d]=vals[key];if(d<=0||x<0||x>d)continue;const c=counts[key];c.x+=x;c.d+=d;c.e+=d*base[key];}}
 const result={};for(const key of keys){const {x,d,e}=counts[key],prior=key==='hr'?45:key==='hit'?65:55;if(!d){result[key]=0;continue;}const p=e/d;result[key]=clamp((logit((x+prior*p)/(d+prior))-logit(p))*.85,-2.3,2.3);}return result;
}
function byPlayer(rows){const m=new Map();for(const r of rows){if(!r.Player_ID)continue;if(!m.has(r.Player_ID))m.set(r.Player_ID,[]);m.get(r.Player_ID).push(r)}return m;}
function sorted(xs){return xs.filter(Number.isFinite).sort((a,b)=>a-b);}
function axis(xs){const a=sorted(xs);if(!a.length)return [-1,1];if(a.length===1)return [a[0]-.5,a[0]+.5];if(a.at(-1)-a[0]<1e-8)return [a[0]-.01,a[0]+.01];return a;}
// Empirical quantile interpolation; historical reference endpoints are at 2 and 98.
export function ratingAt(value,values){const a=axis(values),lo=a[0],hi=a.at(-1),tail=Math.max(.01,(hi-lo)*.15);if(value<lo)return clamp(2*(value-lo+tail)/tail,0,2);if(value>hi)return clamp(98+2*(value-hi)/tail,98,100);let j=a.findIndex(x=>x>=value);if(j===0)return 2;if(j<0)return 98;const left=a[j-1],right=a[j];return 2+96*(j-1+(right===left ? .5 : (value-left)/(right-left)))/(a.length-1);}
export function valueAt(percent,values){const a=axis(values),lo=a[0],hi=a.at(-1),tail=Math.max(.01,(hi-lo)*.15),q=clamp(percent,0,100);if(q<2)return lo-tail*(2-q)/2;if(q>98)return hi+tail*(q-98)/2;const j=(q-2)/96*(a.length-1),i=Math.floor(j);return a[i]+((a[Math.min(i+1,a.length-1)]-a[i])*(j-i));}
const skillValues={contact:p=>p.bat.hit,power:p=>p.bat.hr,discipline:p=>p.bat.walk,avoidK:p=>-p.bat.k,control:p=>-p.pit.walk,strikeout:p=>p.pit.k,suppression:p=>-p.pit.hit,powerSuppression:p=>-p.pit.hr};
export function buildRatingModel(br,pr){const b=byPlayer(br),p=byPlayer(pr),years=new Set(br.map(x=>+x.Season)),baseByYear=new Map([...years].map(y=>[y,targetRates(br.filter(x=>+x.Season===y&&x.Phase!=='playoffs'))?.base||BASE]));const profiles=new Map();for(const id of new Set([...b.keys(),...p.keys()])){const bs=b.get(id)||[],ps=p.get(id)||[],pa=sum(bs,'ABs')+sum(bs,'BB'),bf=sum(ps,'BF'),twoWay=bf>=10;profiles.set(id,{id,bat:estimate(bs,baseByYear,false),pit:twoWay?estimate(ps,baseByYear,true):{...emergencyPitch},twoWay,pa,bf});}
 let ref=[...profiles.values()].filter(p=>p.pa>=35||p.bf>=30);if(ref.length<4)ref=[...profiles.values()];if(!ref.length)ref=[{bat:{walk:0,k:0,hit:0,hr:0},pit:{walk:0,k:0,hit:0,hr:0},twoWay:true}];let arms=ref.filter(p=>p.twoWay&&p.bf>=30);if(!arms.length)arms=ref.filter(p=>p.twoWay);if(!arms.length)arms=ref;
 const scales={bat:axis(ref.map(battingValue)),pit:axis(arms.map(pitchingValue)),overall:axis(ref.map(overall))};for(const [k,f] of Object.entries(skillValues))scales[k]=axis((['control','strikeout','suppression','powerSuppression'].includes(k)?arms:ref).map(f));return {profiles,reference:ref,scales,baseByYear};}
// Smooth, league-relative ability scale. Unlike empirical rank, a tiny difference
// near the bottom of a crowded distribution cannot collapse every freshman to zero.
// Peak generation still uses ratingAt/valueAt and the original 2/98 talent anchors.
export function displayRating(value,values,minWidth=.24){const a=axis(values),at=q=>{const i=q*(a.length-1),j=Math.floor(i);return a[j]+(a[Math.min(j+1,a.length-1)]-a[j])*(i-j);};const mid=at(.5),width=Math.max(minWidth,(at(.9)-at(.1))*.85);return Math.round(clamp(12+86*(.5+.5*Math.tanh((value-mid)/width-.22)),0,100));}
export function ratings(p,model){const s=model.scales,out={bat:displayRating(battingValue(p),s.bat,.42),pit:p.twoWay?displayRating(pitchingValue(p),s.pit,.42):Math.min(12,displayRating(pitchingValue(p),s.pit,.42)),overall:displayRating(overall(p),s.overall,.65)};for(const [k,f] of Object.entries(skillValues))out[k]=p.twoWay||!['control','strikeout','suppression','powerSuppression'].includes(k)?displayRating(f(p),s[k]):Math.min(12,displayRating(f(p),s[k]));return out;}
function cloneProfile(p){return {bat:{...p.bat},pit:{...p.pit},twoWay:p.twoWay};}
function currentFromPeak(peak,r,age){const p=cloneProfile(peak),gap=Math.max(0,3-Math.min(3,age))*(.035+r.next()*.035);p.bat.hit-=gap;p.bat.k+=gap*.65;p.bat.hr-=gap*.4;p.bat.walk-=gap*.4;if(p.twoWay){p.pit.hit+=gap;p.pit.k-=gap*.65;p.pit.walk+=gap*.6;p.pit.hr+=gap*.3;}return p;}
function personality(r){const types=['Competitive','Steady','Social','Laid-back','Ambitious'];return {personality:types[Math.floor(r.next()*types.length)],field:Math.round(35+r.next()*30),attendance:clamp(.965+normal(r)*.014,.90,.995),clutch:Math.round(clamp(50+normal(r)*12,10,90)),consistency:Math.round(clamp(50+normal(r)*12,10,90)),confidence:50,morale:50};}
function finish(p,peak,model,r,age){const current=currentFromPeak(peak,r,age),truePeak=ratings(peak,model).overall,now=ratings(current,model),error=normal(r)*5,estimate=clamp(truePeak+error,now.overall,100);return {...p,...current,...personality(r),ratings:now,peak,peakRating:truePeak,potential:{estimate:Math.round(estimate),low:Math.max(now.overall,Math.round(estimate-9)),high:Math.min(100,Math.round(estimate+9))}};}
export function historicalPlayer(meta,model,r,year,first){const raw=model.profiles.get(meta.id)||{bat:{walk:0,k:0,hit:0,hr:0},pit:emergencyPitch,twoWay:false},peak=cloneProfile(raw);for(const k of keys){peak.bat[k]+=normal(r)*.10;if(peak.twoWay)peak.pit[k]+=normal(r)*.10;}return finish({...meta,debut:first,remaining:Math.max(1,Math.min(7,(meta.classYear||year+4)-year))},peak,model,r,year-first);}
const studentTypes=[['Freshman',4,.80],['Sophomore transfer',3,.05],['Junior transfer',2,.05],['Senior transfer',1,.02],['5-year student',5,.04],["Master's student",6,.03],['Law student',7,.01]];
export function generateProspect(model,r,year,id){const twoWay=r.next()<.4,matching=model.reference.filter(p=>p.twoWay===twoWay),pool=matching.length?matching:model.reference,peak=cloneProfile(pool[Math.floor(r.next()*pool.length)]);peak.twoWay=twoWay;if(!twoWay)peak.pit={...emergencyPitch};else if(!matching.length)peak.pit={walk:0,k:0,hit:0,hr:0};for(const k of keys){peak.bat[k]+=normal(r)*.12;if(twoWay)peak.pit[k]+=normal(r)*.12;}
 // Draw peak combined value at a uniform population percentile, then move correlated skills along a common ability axis.
 const q=r.next()*100,target=valueAt(q,model.scales.overall),delta=(target-overall(peak))/(1+.45*.6+.28*.4+.25*.4+(twoWay?.8*(.7+.5*.45+.55*.45+.15*.3):0));peak.bat.hit+=delta;peak.bat.k-=.6*delta;peak.bat.hr+=.4*delta;peak.bat.walk+=.4*delta;if(twoWay){peak.pit.hit-=.7*delta;peak.pit.k+=.45*delta;peak.pit.walk-=.45*delta;peak.pit.hr-=.3*delta;}
 let v=r.next(),student=studentTypes.at(-1);for(const s of studentTypes){v-=s[2];if(v<0){student=s;break;}}const age=student[0].includes('Sophomore')?1:student[0].includes('Junior')?2:student[0].includes('Senior')?3:0;return finish({id,name:`Prospect ${id}`,debut:year,classYear:year+student[1],remaining:student[1],studentType:student[0],generated:true},peak,model,r,age);}
// Scouting-based draft utility: prioritize two usable arms early, then depth and batting.
export function draftUtility(player,team){const a=player.ratings,roster=team.players,arms=roster.filter(p=>p.twoWay&&p.ratings.pit>=30),batters=roster.map(p=>p.ratings.bat),need=arms.length===0?22:arms.length===1?15:arms.length===2?6:0;return .67*a.overall+.16*player.potential.estimate+.17*a.bat+(player.twoWay?need*(.35+.65*a.pit/100):0)+(batters.length&&Math.max(...batters)<55?.10*a.bat:0)+Math.min(7,player.remaining||1)*1.1+(player.attendance-.90)*40;}
export function chooseProspect(pool,team){let best=null,bestScore=-Infinity;for(const p of pool){const s=draftUtility(p,team);if(s>bestScore||(s===bestScore&&p.id<best.id)){best=p;bestScore=s;}}return {player:best,score:bestScore};}

export function advanceAbility(p,model,r){const q={...p,bat:{...p.bat},pit:{...p.pit},remaining:Math.max(0,p.remaining-1)};for(const k of keys){for(const side of ['bat','pit']){if(side==='pit'&&!q.twoWay)continue;const gap=p.peak[side][k]-p[side][k];q[side][k]+=gap*(.28+r.next()*.22);}}q.ratings=ratings(q,model);const peak=ratings(q.peak,model).overall;q.peakRating=peak;const estimate=clamp(peak+normal(r)*3,q.ratings.overall,100);q.potential={estimate:Math.round(estimate),low:Math.max(q.ratings.overall,Math.round(estimate-7)),high:Math.min(100,Math.round(estimate+7))};return q;}
