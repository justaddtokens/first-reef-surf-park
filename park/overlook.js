// A spectator can inspect repeated sets, or keep an active ride running from above.
const pointers=new Map();
function airUI(){
 const watching=mode==='park',high=cam===3;
 $('airBar').hidden=$('airHint').hidden=$('airTools').hidden=!watching;
 $('orbit').hidden=!high;$('beacon').hidden=!high||watching;
 $('camera').hidden=high;$('inspect').hidden=watching;
 $('parkView').classList.toggle('on',high);
 $('parkView').setAttribute('aria-pressed',high);
 const label=watching?'Wave menu':high?'Rider view':'Park view';
 $('parkLabel').textContent=label;$('parkView').setAttribute('aria-label',label);
 $('parkView').title=label+' (V)';
 if(!watching)return;
 for(const [i,el] of [...$('airWave').children].entries()){
  el.classList.toggle('on',i===wave);el.setAttribute('aria-pressed',i===wave);
 }
 $('freezeIcon').setAttribute('d',air.hold?'M6 3l14 9-14 9z':'M5 4h5v16H5zm9 0h5v16h-5z');
 $('freeze').setAttribute('aria-label',air.hold?'Play waves':'Pause waves');
 $('freeze').title=$('freeze').getAttribute('aria-label')+' (P)';
 $('slow').textContent=air.rate+'\u00d7';
 $('slow').setAttribute('aria-label','Change speed, currently '+air.rate+' times');
 $('angle').textContent=air.tilt>1.565?'Angled':'Top down';
 $('airSeek').value=Math.round((b.t/setPeriod(b.program)%1)*1000);
}
function showBoard(eye,view,lens,aspect){
 const p=add(b.local,eye,-1),u=Ride.dot(p,view.slice(0,3)),v=Ride.dot(p,view.slice(3,6)),d=Ride.dot(p,view.slice(6))*lens;
 const mark=$('beacon');mark.style.left=50*(1+u/d/aspect)+'%';mark.style.top=50*(1-v/d)+'%';
}
function togglePark(){
 if(paused||inspect)return;
 if(mode==='park'){start('menu');return}
 if(mode==='menu'||mode==='end'){start('park');return}
 if(cam===3)cam=air.from;
 else{air.from=cam;cam=3;resetAir()}
 pointers.clear();dirty=true;ui();
}
function orbitControls(){
 const pane=$('orbit');
 const zoom=factor=>{air.zoom=clamp(air.zoom*factor,1,3.5);dirty=true};
 function spin(dx,dy){
  air.yaw+=dx*4.3/innerWidth;
  air.tilt=clamp(air.tilt+dy*2.1/innerHeight,.56,Math.PI/2);
  dirty=true;$('angle').textContent=air.tilt>1.565?'Angled':'Top down';
 }
 $('parkView').onclick=togglePark;
 $('airRide').onclick=()=>start('ride');
 $('fit').onclick=()=>{resetAir(air.tilt>1.565);airUI()};
 $('angle').onclick=()=>{resetAir(air.tilt<=1.565);airUI()};
 $('closer').onclick=()=>zoom(1.25);$('farther').onclick=()=>zoom(.8);
 $('freeze').onclick=()=>{air.hold=!air.hold;then=0;airUI();mix()};
 $('slow').onclick=()=>{air.rate=air.rate===1?.5:air.rate===.5?.25:1;airUI()};
 $('airSeek').oninput=e=>{
  const val=+e.target.value;air.hold=true;then=0;
  b.t=setPeriod(b.program)*Math.min(.9999,val/1000);
  dirty=true;airUI();mix();
 };
 [...$('airWave').children].forEach((el,i)=>el.onclick=()=>{
  if(wave===i)return;
  const phase=(b.t/setPeriod(b.program))%1;wave=i;
  b=new Ride.Board(new Ride.Program(i));b.t=phase*setPeriod(b.program);
  then=0;dirty=true;ui();
 });
 pane.ondblclick=()=>$('fit').click();
 pane.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-.0015*e.deltaY))},{passive:false});
 pane.onpointerdown=e=>{
  if(e.button!==0)return;
  pane.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
 };
 pane.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const x=e.clientX,y=e.clientY;
  if(pointers.size===1)spin(x-p[0],y-p[1]);
  else if(pointers.size===2){
   const other=[...pointers.values()].find(a=>a!==p);
   const prev=Math.hypot(p[0]-other[0],p[1]-other[1]);
   if(prev>5)zoom(Math.hypot(x-other[0],y-other[1])/prev);
  }
  pointers.set(e.pointerId,[x,y]);
 };
 pane.onlostpointercapture=pane.onpointerup=pane.onpointercancel=e=>pointers.delete(e.pointerId);
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||inspect||paused||cam!==3)return;
  if(e.code==='KeyT'&&!e.repeat)$('angle').click();
  if(e.code==='KeyF')$('fit').click();
  if(e.code==='Equal'||e.code==='NumpadAdd')zoom(1.13);
  if(e.code==='Minus'||e.code==='NumpadSubtract')zoom(1/1.13);
  if(mode!=='park'||e.target.tagName==='INPUT')return;
  if(e.code==='ArrowLeft')spin(-innerWidth*.017,0);
  if(e.code==='ArrowRight')spin(innerWidth*.017,0);
  if(e.code==='ArrowUp')spin(0,innerHeight*.03);
  if(e.code==='ArrowDown')spin(0,-innerHeight*.03);
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)$('freeze').click()}
 });
}
