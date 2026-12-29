// Leave session URLs blank until a venue approves the mapping.
const venue={name:'',sessions:{},locations:'https://wavegarden.com/projects/'};
const $=id=>document.getElementById(id);
const {add,unit,mul,cross,clamp,ease,lip,face,types,dt}=Ride;
const canvas=$('scene'),gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
let drawSky,park,water,rider,drops,aerialSea,b,mode='menu',left=true,cam=0,wave=1,paused=false,inspect=false,dirty=true;
let then=0,debt=0,held=new Set(),contacts=new Map(),sound=false,context,gain,filter;
let labID=0,labProgram;
const test=new URLSearchParams(location.search).has('inspect'),names=['Chase','Shore','Drone','Park'];
const footer=document.querySelector('footer'),buttons=[...document.querySelectorAll('[data-key]')];
function setupScene(){
 if(!gl)throw Error('This ride needs WebGL 2. Open it in Chrome or Edge with graphics acceleration enabled.');
 let seed=7361;
 const noise=new Uint8Array(256*256*2);
 for(let i=0;i<noise.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed>>>24}
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,256,256,0,gl.RG,gl.UNSIGNED_BYTE,noise);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);
 drawSky=createSky();park=makePark();water=makeWater();rider=riderMesh();drops=program(railSpray,sprayFragment);
}
function viewFor(b){
 if(cam===3)return fullView(canvas.width/canvas.height);
 const pos=b.local,tight=ease(.05,.9,b.s.curl),menu=mode==='menu'||mode==='end',narrow=innerWidth/innerHeight<.87;
 let eye=add(pos,[-5.39,1.82,3.07]),target=add(pos,[.91,.69,.14]),fov=43;
 if(cam===0){
  const rearCurl=b.program.section(b.x-3.5,b.t).curl;
  const blend=Math.max(tight,ease(.08,.68,rearCurl));
  eye=add(eye,add(add(pos,[-3.36,.81,.36]),eye,-1),blend);
  target=add(target,[.4,-.09,.19],blend);fov+=blend*6;
  if(menu){
   eye=add(pos,[-4.5,1.53,4.2]);target=add(pos,[.31,.63,.05]);fov=34;
   if(wave===2&&tight>.1){eye=add(pos,[-3.1,.88,.73]);target=add(pos,[.56,.63,0]);fov=42}
  }
 }else if(cam===1){
  eye=add(pos,[4.15,1.64,9.61]);target=add(pos,[narrow?.1:.72,.72,0]);fov=22;
 }else{
  eye=add(pos,[-14,25,13]);target=add(pos,[4,0,-2]);fov=63;
 }
 let forward=unit(add(target,eye,-1)),right=unit(cross(forward,[0,1,0])),up=unit(cross(right,forward));
 const aspect=canvas.width/canvas.height;
 const lens=Math.tan(fov*Math.PI/360)*Math.max(1,Math.pow(1/aspect,.64));
 const flip=left?1:-1;
 if(!menu&&narrow){target=add(pos,[.13,.60,.02]);forward=unit(add(target,eye,-1));right=unit(cross(forward,[0,1,0]));up=unit(cross(right,forward))}
 const offset=menu&&!narrow?(left?-.285:.145):0;
 // Shift the framing toward the menu while keeping the rider clear of the text.
 const d=Math.hypot(...add(target,eye,-1));
 target=add(target,right,d*offset*lens*aspect);
 if(menu&&narrow)target=add(target,up,-d*.35*lens);
 forward=unit(add(target,eye,-1));right=unit(cross(forward,[0,1,0]));up=unit(cross(right,forward));
 return {eye,view:[...mul(right,flip),...up,...forward],lens,aspect};
}
function render(){
 const scale=Math.min(devicePixelRatio,Math.sqrt(1800000/(innerWidth*innerHeight)));
 const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale);
 if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
 const {eye,view,lens,aspect}=viewFor(b);
 function set({prog,loc:l}){
  gl.useProgram(prog);
  gl.uniform3fv(l.eye,eye);gl.uniformMatrix3fv(l.view,false,view);
  gl.uniform1f(l.lens,lens);gl.uniform1f(l.aspect,aspect);gl.uniform1f(l.screen,h);gl.uniform1f(l.time,b.t);
  gl.uniform3fv(l.rider,b.local);gl.uniform3fv(l.rail,b.dir);
 }
 gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
 drawSky(set);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
 park(b,set,cam===3);
 if(cam===3){
  if(!aerialSea)aerialSea=makeAerialSea();
  aerialSea(b,set);
  if(mode!=='park'){rider(b,eye,view,lens,aspect,false);showBoard(eye,view,lens,aspect)}
  dirty=false;return;
 }
 water.draw(b,set);rider(b,eye,view,lens,aspect,false);
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 water.mist(set);set(drops);
 gl.uniform3fv(drops.loc.dir,b.dir);gl.uniform3fv(drops.loc.n,b.n);
 gl.uniform1f(drops.loc.bank,b.bank);gl.uniform1f(drops.loc.speed,b.speed);
 gl.uniform2f(drops.loc.res,w,h);gl.drawArrays(gl.POINTS,0,2750);
 dirty=false;
}
function enable(){
 if(!window.AudioContext)return;
 context=new AudioContext();let src=context.createBufferSource();
 let buf=context.createBuffer(2,context.sampleRate*4,context.sampleRate);
 for(let c=0;c<2;c++){let d=buf.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 src.buffer=buf;src.loop=true;filter=context.createBiquadFilter();filter.type='lowpass';
 gain=context.createGain();gain.gain.value=0;src.connect(filter).connect(gain).connect(context.destination);src.start();
}
function mix(){
 if(!gain)return;
 const st=context.currentTime,active=sound&&!paused&&!inspect&&!document.hidden&&!(mode==='park'&&air.hold);
 gain.gain.setTargetAtTime(active?.102+.054*Math.abs(b.bank)+.019*Math.cos(2*b.t)+.057*b.s.curl:0,st,.07);
 filter.frequency.setTargetAtTime(b.covered?425:840+Math.abs(b.bank)*1230+b.speed*99,st,.08);
}
function trace(canvas,program,t,big){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,s=program.section(program.front(t)+1.5,t);
 c.clearRect(0,0,W,H);c.save();
 if(big){
  c.font='bold 23px Arial';c.fillStyle='#b2ccd2';c.fillText('GENERATOR SEQUENCE',24,38);
  c.fillText('REEF CROSS SECTION',788,38);
  c.font='23px Arial';c.fillStyle='#fff';
  c.fillText('Deep end',24,81);c.fillText('Shore',601,81);
  let S=program.stations;
  for(let i=0;i<S.length;i++){
   const m=S[i],k=12.6*i,x=24+k,stroke=Math.exp(-(((t-m.fire)/.89)**2));
   c.fillStyle=stroke>.54?'#dfff65':t>m.fire?'#2599a3':'#315260';
   c.fillRect(x,105,9,31+stroke*65*m.drive);
  }
  c.fillStyle='#a8f5ee';c.fillText('Break position along the reef',24,269);
  c.beginPath();c.moveTo(24,410);
  for(let m of S)c.lineTo(24+m.u*652,333+120*(m.depth-2));
  c.lineTo(676,410);c.fillStyle='#285666';c.fill();
  const x=24+clamp(program.front(t)/program.length)*652;
  c.fillStyle='#dfff65';c.fillRect(x,283,4,126);
  c.fillText(Math.round(program.front(t))+' m',clamp(x-15,24,610),448);
  c.translate(740,78);c.scale(1.42,1.65);
 }
 const map=p=>[212+p[2]*51-s.z*51+s.w*32,140-51*p[1]];
 const grad=c.createLinearGradient(0,50,0,190);grad.addColorStop(0,'#50f1d0aa');grad.addColorStop(1,'#2087ab23');
 c.beginPath();c.moveTo(0,148);const crest=map(face(s,1));
 c.bezierCurveTo(crest[0]-60,147,crest[0]-73,crest[1],...crest);
 for(let i=0;i<=25;i++){let p=map(lip(s,i/25));c.lineTo(p[0],p[1]-(13-i*.44)*s.curl)}
 for(let i=25;i>=0;i--)c.lineTo(...map(lip(s,i/25)));
 for(let i=25;i>=0;i--)c.lineTo(...map(face(s,i/25)));
 c.lineTo(460,148);c.strokeStyle='#7cffe2';c.lineWidth=3;c.stroke();
 c.lineTo(460,190);c.lineTo(0,190);c.fillStyle=grad;c.fill();
 const p=map(face(s,.35));c.beginPath();c.arc(...p,6,0,7);c.fillStyle='#e2ff62';c.fill();
 c.restore();
 if(big){c.font='22px Arial';c.fillStyle='#c8e7ea';c.fillText('Reference line  •  '+s.h.toFixed(2)+' m face',788,448)}
 return s;
}
function reference(id,t){
 let model=new Ride.Board(new Ride.Program(id));
 for(let i=0;i<Math.round(t/dt)&&!model.reason;i++)model.step(...Ride.demo(model));
 return model;
}
function showLab(){
 const p=labProgram,v=p.type,t=+$('seek').value*.001*v.sec;
 const s=trace($('graph'),p,t,true);
 $('labName').textContent=v.name;
 $('explain').textContent=[
 'The slower shoulder leaves room to trim. Watch the section soften as the wave reaches the Bay.',
 'The programmed push and changing reef depth produce a series of steeper pockets. Drop into the trough, load the rail and climb back up.',
 'The face steepens after the opening turns. Watch the sheet fold above the reference line, then peel away for the finish.'
 ][labID];
 $('phase').textContent=s.curl>.52?'Hollow section':t/v.sec>.86?'Exit section':t<2?'Takeoff':'Open face';
 $('clock').textContent=t.toFixed(1)+' s / '+v.sec+' s';
 $('details').textContent='The yellow bars show the virtual paddles firing. The vertical line follows the break. The dot marks a sample board position. At this point the break moves along the crest at '+s.peel.toFixed(1)+' m/s.';
}
function clear(){held.clear();contacts.clear()}
function lab(open){
 inspect=open;clear();$('lab').hidden=!open;then=0;
 if(open){
  labID=wave;labProgram=b.program;$('seek').value=Math.round(b.t*1000/types[wave].sec);
  showLab();$('close').focus();
 }else $('inspect').focus();
 mix();
}
function ui(){
 if(mode==='park'||$('parkView').dataset.mode!==mode+cam){
  $('parkView').dataset.mode=mode+cam;airUI();
 }
 const menu=mode==='menu',ride=mode==='watch'||mode==='ride';
 $('menu').hidden=$('study').hidden=!menu;$('end').hidden=mode!=='end';
 $('timeline').hidden=$('status').hidden=footer.hidden=$('pause').hidden=!ride;
 $('pauseBox').hidden=!paused;$('veil').hidden=ride||mode==='park';$('camlabel').textContent=names[cam];
 $('left').classList.toggle('on',left);$('right').classList.toggle('on',!left);
 $('left').setAttribute('aria-pressed',left);$('right').setAttribute('aria-pressed',!left);
 if(menu){
  let v=types[wave];
  for(let [i,el] of [...$('choice').children].entries()){el.classList.toggle('on',wave===i);el.setAttribute('aria-pressed',wave===i)}
  $('name').textContent=v.name;$('goal').textContent=v.goal;$('height').textContent=v.max+' m';
  $('length').textContent=v.sec+' s';$('style').textContent=v.style;
  trace($('cut'),b.program,b.t,false);$('sect').textContent=['Trim line','Turn pocket','Tube section'][wave];
 }
 if(ride){
  $('kind').textContent=(mode==='watch'?'Demo':'Live')+' / '+(left?'Left':'Right')+' reef';
  $('line').textContent=types[wave].name+'   ·   '+b.t.toFixed(1)+' s';
  $('number').textContent=(b.score||0).toFixed(1)+' / 10';
  $('bar').style.width=clamp(b.x/72)*100+'%';
  $('tip').textContent=b.flash>0?b.note:b.gap<.5?'Drive away from the foam':b.gap>6?'Stall to find the pocket':wave===2&&b.x>19&&b.x<56&&!b.exit?b.covered?'Hold your tuck':'Tuck for the barrel':b.q<.37?'Climb the face':b.q>.61?'Drop into the turn':'Hold your line';
 }
 mix();
}
function start(which){
 pointers.clear();
 if(which==='park'){
  if(cam!==3)air.from=cam;
  cam=3;resetAir();air.hold=false;air.rate=1;
 }else if(cam===3)cam=air.from;
 mode=which;clear();paused=false;debt=0;then=0;
 b=mode==='menu'?reference(wave,[14.73,11.35,7.49][wave]):new Ride.Board(new Ride.Program(wave));
 if(mode==='park')b.t=setPeriod(b.program)*.63;
 dirty=true;ui();
}
function end(){
 if(cam===3){cam=air.from;dirty=true}
 const demo=mode==='watch';mode='end';clear();
 $('finish').textContent=(demo?'Demo • ':'')+types[wave].name+'   /   '+(left?'Left':'Right')+' reef';
 $('heading').textContent=b.reason;$('score').textContent=b.score.toFixed(1);
 $('turns').textContent=b.turns;$('cover').textContent=b.tube.toFixed(1)+' s';
 const help={'Out on the flats':'Ease off Drop earlier and climb back up.','Over the lip':'Release Climb before the crest.','Caught by foam':'Use Drive to stay on the open face.','Lost the wave':'Ease off Drive and stall back into the pocket.','Clipped the lip':'Tuck before the lip folds and keep a lower line.'};
 $('recap').textContent=(b.exit?'Clean barrel exit. ':'')+b.t.toFixed(1)+' s on the wave. '+(help[b.reason]||(b.turns<2?'Try linking a low turn to a high turn.':'Peak board speed '+b.best.toFixed(1)+' m/s.'));
 const target=venue.sessions[types[wave].slug],url=target||venue.locations;
 $('visit').hidden=!url;
 if(url){$('visit').href=url;$('visit').textContent=target?'Explore sessions at '+venue.name+' ↗':'Explore real surf parks ↗'}
 ui();
}
function pause(toggle=true){
 if(!['watch','ride'].includes(mode)||inspect)return;
 paused=toggle?!paused:true;then=0;clear();ui();
}
function down(key){return held.has(key)||[...contacts.values()].includes(key)}
function inputs(){return [Number(down('KeyA'))-Number(down('KeyD')),down('Space'),down('KeyS'),down('KeyW')]}
function step(){
 const a=mode==='watch'?Ride.demo(b):inputs();b.step(...a);
 if(b.reason)end();
}
function tick(t){
 if(mode==='park'&&!air.hold&&!document.hidden&&!inspect){
  if(then)b.t+=Math.min(.2,(t-then)*.001)*air.rate;
  $('airSeek').value=Math.round((b.t/setPeriod(b.program)%1)*1000);
  dirty=true;
 }
 if(!paused&&!inspect&&(mode==='ride'||mode==='watch')){
  if(then)debt+=Math.min((t-then)*.001,.2);
  while(debt>=dt&&!b.reason){step();debt-=dt}
  let a=mode==='watch'?Ride.demo(b):inputs();
  const press=[a[0]>0,a[0]<0,a[3],a[2],a[1]];
  buttons.forEach((el,i)=>el.classList.toggle('on',press[i]));
  ui();dirty=true;
 }
 then=t;if(dirty)render();
 if(!test)requestAnimationFrame(tick);
}
function events(){
 orbitControls();
 [...$('choice').children].forEach((el,i)=>el.onclick=()=>{wave=i;start('menu')});
 $('left').onclick=$('right').onclick=e=>{left=e.currentTarget.id==='left';dirty=true;ui()};
 $('home').onclick=$('leave').onclick=$('back').onclick=$('quit').onclick=()=>start('menu');
 $('play').onclick=$('again').onclick=$('retry').onclick=()=>start('ride');
 $('watch').onclick=()=>start('watch');$('pause').onclick=$('resume').onclick=()=>pause();
 $('camera').onclick=()=>{
  if(mode==='park')return $('angle').click();
  cam=cam===3?air.from:(cam+1)%3;dirty=true;ui();
 };
 $('inspect').onclick=$('open').onclick=()=>lab(true);$('close').onclick=()=>lab(false);
 $('seek').oninput=showLab;$('cycle').onclick=()=>{labID=(labID+1)%3;labProgram=new Ride.Program(labID);showLab()};
 $('preview').onclick=()=>{wave=labID;lab(false);start('watch')};
 $('sound').onclick=()=>{
  try{if(!context)enable();if(context)context.resume();sound=!!context&&!sound}catch{sound=false}
  $('sp').setAttribute('d',sound?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 9l6 6m0-6-6 6');mix();
 };
 const map={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS'};
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(inspect){if(e.code==='Escape')lab(false);return}
  const code=map[e.code]||e.code;
  const active=mode==='ride'||mode==='watch';
  if(active&&buttons.some(b=>b.dataset.key===code))e.preventDefault();
  if(e.repeat)return;
  if(code==='Escape'){start('menu');return}
  if(code==='KeyV')togglePark();
  if(code==='KeyP'){if(mode==='park')$('freeze').click();else pause()}
  if(code==='KeyC')$('camera').click();
  if(code==='KeyM')$('sound').click();
  if(code==='KeyR'||code==='Enter'&&!active&&e.target.tagName!=='BUTTON'){e.preventDefault();start('ride')}
  if(active&&!paused)held.add(code);
 });
 addEventListener('keyup',e=>held.delete(map[e.code]||e.code));
 for(const el of buttons){
  el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);contacts.set(e.pointerId,el.dataset.key)};
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>contacts.delete(e.pointerId);
 }
 addEventListener('blur',()=>{clear();pause(false)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(false);mix()});
 addEventListener('resize',()=>dirty=true);
}
try{
 setupScene();events();start(new URLSearchParams(location.search).has('park')?'park':'menu');render();$('load').hidden=true;
 if(test)window.checkRide=(id,at,view=0)=>{
   wave=id;start(at<0?'menu':'watch');cam=view;ui();
   if(at>=0){b=reference(id,at);if(b.reason)end();else ui()}
   render();return [b.t,b.reason,b.q,b.room,gl.getError()];
 };
 else requestAnimationFrame(tick);
}catch(e){$('load').textContent=e.message;console.error(e.stack)}
