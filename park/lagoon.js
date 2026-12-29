// Game model, SI units. The public limits and the authored curves are separate.
// The module envelope is a virtual control track, never machine control data.
const Ride=(()=>{
 const dt=1/120,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
 const ease=(a,b,x)=>{let k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
 const pulse=(x,l,r,w)=>ease(l-w,l,x)*ease(r+w,r,x);
 const add=(a,b,s=1)=>[a[0]+s*b[0],a[1]+s*b[1],a[2]+s*b[2]];
 const mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>mul(a,1/Math.max(.00001,Math.sqrt(dot(a,a)))),tangent=(a,n)=>add(a,n,-dot(a,n));
 const types=[
  {name:'Malibu 1',sec:22,max:1.3,rate:[504,580,1010],slug:'52-malibu-1',style:'Open face',goal:'Find your line and hold it to the beach.',width:3.8,crest:3.3},
  {name:'Turns 1',sec:16,max:1.7,rate:[264,344,434],slug:'52-turns-1',style:'Carving',goal:'Drop low, then climb. Link two clean turns.',width:2.76,crest:4.1},
  {name:'Barrel 2',sec:14,max:1.85,rate:[222,272,364],slug:'52-barrel-2',style:'Tube riding',goal:'Stay low under the lip and ride out clean.',width:2.49,crest:4.55}
 ];
 // A fixed, synthetic reef. Depth and cross-reef range vary between stations.
 function reef(u){return 2.24-.36*Math.exp(-(((u-.61)/.16)**2))+.11*Math.sin(u*15)}
 class Program{
  constructor(id,delayScale=1,shelf=0){
   this.id=id;this.type=types[id];this.length=72;this.v=this.length/this.type.sec;
   this.c=this.type.crest;this.stations=[];let clock=0;
   for(let i=0;i<52;i++){
    let u=i/51,depth=reef(u)+shelf;
    // Travel lag uses the shallow-water speed scale for a short illustrative path.
    const lag=6/Math.sqrt(9.81*depth),bend=Math.cos(u*5*Math.PI);
    const drive=id===0?.90+.055*Math.cos(u*4):
                id===1?.88+.10*bend:.89+.10*pulse(u,.49,.70,.13);
    const mod={u,depth,lag,drive,clock};
    this.stations.push(mod);
    clock+=1+(id===0?.035:id===1?.132:.09)*bend;
   }
   const a=this.stations[0],b=this.stations[51];
   for(const m of this.stations){
    m.fire=(this.type.sec-b.lag+a.lag)*m.clock/b.clock*delayScale-a.lag;
    m.arrive=m.fire+m.lag;
    m.height=Math.min(this.type.max,this.type.max*m.drive*Math.pow(2.28/m.depth,.25));
   }
  }
  at(x){
   const k=x*51/this.length,i=clamp(Math.floor(k),0,50),v=k-i;
   const a=this.stations[i],b=this.stations[i+1],r=clamp(v);
   return {at:a.arrive+(b.arrive-a.arrive)*v,height:a.height+(b.height-a.height)*r,
    depth:a.depth+(b.depth-a.depth)*r,peel:this.length/51/(b.arrive-a.arrive)};
  }
  front(t){
   let a=0,b=51,S=this.stations;
   while(b-a>1){let i=(a+b)>>1;if(t<S[i].arrive)b=i;else a=i}
   return (a+(t-S[a].arrive)/(S[b].arrive-S[a].arrive))*this.length/51;
  }
  section(x,t){
   const s=this.at(x),u=x/this.length,gap=(s.at-t)*this.v;
   const tube=this.id===2?pulse(u,.47,.7,.105):0;
   const curl=tube*ease(6.3,2.5,gap)*ease(-5,-1,gap);
   const foam=ease(.8,-3.1,gap),shoulder=ease(4,18,gap);
   const energy=(1-.68*shoulder)*(1-.61*foam)*ease(-34,-8,gap)*ease(43,20,gap);
   const h=s.height*energy*(1-.45*ease(.99,1.13,u));
   const z=this.c*t+.13*Math.sin(.24*x)+.15*(s.depth-2.1);
   const w=this.type.width+.9*shoulder+foam*.58-.58*curl;
   return {x,gap,tube,curl,foam,shoulder,h,z,w,peel:s.peel,depth:s.depth};
  }
 }
 // Face from trough (q=0) to the lip (q=1), followed by a separate folded sheet.
 function face(s,q){
  return [s.x,s.h*(.91*q*q+.09*q)-.15,s.z-s.w*(1.42*q-.42*q*q)];
 }
 function lip(s,k){
  // k measures horizontal travel of the underside. Beyond the tube the lip retreats.
  const fall=.94*ease(.69,1,s.curl)*k**6;
  return [s.x,s.h*(1+s.curl*(.39*k-.47*k*k)-fall)-.15,s.z-s.w+s.curl*2.33*k];
 }
 function clearance(s,q){
  if(!s.curl)return Infinity;
  const p=face(s,q),k=(p[2]-s.z+s.w)/(2.33*s.curl);
  return k>1?Infinity:lip(s,k)[1]-p[1];
 }
 class Board{
  constructor(program){
   this.program=program;this.t=0;this.x=2;this.q=.79;this.vq=-.45;
   this.speed=program.v*.98;this.bank=this.crouch=this.load=this.cool=this.flash=0;
   this.moves=[];this.deep=this.tube=this.exit=this.flow=this.points=this.turns=0;
   this.min=this.max=this.q;this.note='';this.reason='';this.best=this.speed;this.read();
  }
  read(){
   const m=this.program,s=m.section(this.x,this.t);
   this.s=s;this.gap=this.x-m.front(this.t);
   this.local=face(s,this.q);
   let along=unit(add(face(m.section(this.x+.04,this.t),this.q),face(m.section(this.x-.04,this.t),this.q),-1));
   let up=unit(add(face(s,this.q+.005),face(s,this.q-.005),-1));
   this.n=unit(cross(along,up));
   this.dir=unit(add(along,up,clamp(this.vq*3.3/this.speed,-.87,.87)));
   this.relative=mul(this.dir,this.speed);
   this.room=clearance(s,this.q);this.covered=this.room<5;
  }
  award(name,value){
   this.moves.push({name,t:this.t,x:this.x});this.flash=1.12;this.note=name;
   this.points+=value/(1+.72*this.moves.slice(0,-1).filter(m=>m.name===name).length);
  }
  // Steering engages a rail. Trim follows the board's previous line on release.
  step(steer=0,tuck=false,stall=false,drive=false){
   if(this.reason)return;
   const m=this.program,v=m.v,p=this.s;
   const top=this.t<.72,turn=Math.abs(steer)>.01;
   const target=top&&!turn?-.52:turn?steer*.88:(.365-this.q)*.88;
   this.t+=dt;this.bank+=(steer-this.bank)*.069;
   this.crouch+=(Number(tuck)-this.crouch)*.095;
   this.vq+=(target-this.vq)*dt*(drive?4.2:7.1);
   const prev=this.local[1];this.q=clamp(this.q+dt*this.vq,.025,.935);
   const dy=face(p,this.q)[1]-prev;
   this.cool=Math.max(0,this.cool-dt);this.flash-=dt;
   const power=clamp(1-.033*Math.max(0,this.gap-3)-.1*p.foam,0,1);
   const trim=1.04+.09*(this.q-.35)-.13*Math.abs(this.vq)+.21*Number(drive&&!stall)-.44*Number(stall);
   const damping=1.05*(this.speed**2/v-v)/2;
   this.speed+=dt*(v*(trim*power-1)-.11*this.bank**2-damping)-.69*9.81*dy/Math.max(2,this.speed);
   if(tuck&&turn&&!this.cool)this.load=clamp(this.load+dt*2.8);
   if(!tuck&&this.load){
    if(this.load>.48&&Math.abs(this.bank)>.25&&this.q>.28&&!this.cool){
     this.speed+=this.load*.68;this.cool=.65;this.flash=.65;this.note='Pump';
    }
    this.load=0;
   }
   this.speed=clamp(this.speed,1.25,v*1.45);
   this.best=Math.max(this.best,this.speed);
   this.x+=dt*this.speed*Math.cos(.44*this.vq);
   this.read();
   this.min=Math.min(this.min,this.q);this.max=Math.max(this.max,this.q);
   if(this.q<.42&&this.max-this.q>.29&&this.vq>.14){
    this.award('Bottom turn',.86);this.turns++;this.max=this.min=this.q;
   }else if(this.q>.59&&this.q-this.min>.33&&this.vq<-.14){
    this.award('Top turn',1.06);this.turns++;this.max=this.min=this.q;
   }
   if(this.q<.04&&steer<0)this.reason='Out on the flats';
   else if(this.q>.92&&steer>0)this.reason='Over the lip';
   else if(this.gap< -1.75)this.reason='Caught by foam';
   else if(this.gap>10.5)this.reason='Lost the wave';
   else if(this.covered&&this.room<1.52-.60*this.crouch)this.reason='Clipped the lip';
   if(this.covered&&!this.reason){this.tube+=dt;this.deep+=dt}
   else if(this.deep>.38&&this.x>49&&!this.reason&&!this.exit){
    this.exit=1;this.award('Clean exit',2.15);
   }
   if(!this.reason&&this.x>=m.length)this.reason='Ride complete';
   this.flow+=dt*clamp(1-Math.abs(this.gap-2.3)/7);
   this.score=clamp(this.points+2.9*this.flow/m.type.sec+(this.reason==='Ride complete'?1.2:0)+(this.exit?Math.min(1,this.tube*.36):0),0,10);
  }
 }
 function demo(b){
  const t=b.t,id=b.program.id,late=id===2&&b.x>24;
  const a=t%3.3,steer=late?0:a>.77&&a<1.38?1:a>1.41&&a<2.04?-1:0;
  return [steer,late&&b.x<60,b.gap>3.35,b.gap<1.65];
 }
 return {types,dt,Program,Board,demo,face,lip,clearance,add,mul,unit,dot,cross,tangent,clamp,ease};
})();
if(typeof module!=='undefined')module.exports=Ride;
