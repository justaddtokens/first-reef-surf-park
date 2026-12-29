// Optional visual regression smoke test. Use Playwright and a Chromium installation.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=pathToFileURL(path.join(__dirname,'..','index.html')).href;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.PARK_CHROMIUM||undefined,args:['--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:990,height:620},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url+'?inspect');
  await page.waitForFunction(()=>!!window.checkRide,null,{timeout:10000});
  for(let i=0;i<3;i++)for(let side of ['left','right']) {
   await page.locator('#'+side).click();
   const result=await page.evaluate(j=>checkRide(j,28),i);
   assert.equal(result[1],'Ride complete');assert.equal(result[4],0);
   await page.locator('#back').click();
  }
  await page.locator('#parkView').click();
  assert.deepEqual(await page.evaluate(()=>{render();return [mode,cam,gl.getError()]}),['park',3,0]);
  await page.locator('#angle').click();
  assert.equal(await page.evaluate(()=>air.tilt),Math.PI/2);
  await page.locator('#closer').click();assert.equal(await page.evaluate(()=>air.zoom),1.25);
  await page.mouse.move(420,300);await page.mouse.down();await page.mouse.move(520,230);await page.mouse.up();
  assert(await page.evaluate(()=>air.tilt<1.5&&air.yaw!==0));
  await page.locator('#fit').click();assert.equal(await page.evaluate(()=>air.zoom),1);
  await page.locator('#freeze').click();await page.locator('#slow').click();
  await page.locator('#airSeek').fill('370');
  assert.equal(await page.evaluate(()=>Math.round(b.t*1000/setPeriod(b.program))),370);
  for(let i=0;i<3;i++){
   await page.locator('#airWave button').nth(i).click();
   assert.deepEqual(await page.evaluate(()=>{render();return [wave,air.hold,air.rate,gl.getError()]}),[i,true,.5,0]);
  }
  await page.locator('#slow').click();assert.equal(await page.evaluate(()=>air.rate),.25);
  await page.locator('#airRide').click();assert.deepEqual(await page.evaluate(()=>[mode,cam,wave]),['ride',0,2]);
  await page.keyboard.press('c');
  await page.keyboard.press('v');
  assert.deepEqual(await page.evaluate(()=>{step();render();return [cam,$('beacon').hidden,gl.getError()]}),[3,false,0]);
  const prevTime=await page.evaluate(()=>b.t);
  await page.keyboard.press('v');assert.deepEqual(await page.evaluate(()=>[cam,b.t]),[1,prevTime]);
  await page.keyboard.press('Escape');
  await page.keyboard.press('c');await page.keyboard.press('c');
  await page.locator('#choice button').nth(1).click();
  await page.locator('#play').click();
  async function press(key){
   await page.evaluate(()=>start('ride'));
   await page.keyboard.down(key);
   let a=await page.evaluate(()=>{for(let i=0;i<22;i++)step();return [b.q,b.speed,b.crouch]});
   await page.keyboard.up(key);return a
  }
  assert((await press('a'))[0]>(await press('d'))[0]);
  assert((await press('w'))[1]>(await press('s'))[1]);
  assert((await press('Space'))[2]>.5);
  await page.keyboard.press('p');assert(await page.isVisible('#pauseBox'));await page.keyboard.press('p');
  await page.keyboard.press('c');assert.equal(await page.evaluate(()=>cam),1);
  await page.keyboard.press('r');assert.equal(await page.evaluate(()=>b.t),0);
  await page.keyboard.press('Escape');
  await page.locator('#inspect').click();
  await page.locator('#seek').fill('550');
  await page.locator('#cycle').click();
  assert.equal(await page.innerText('#phase'),'Hollow section');await page.locator('#close').click();
  await page.setViewportSize({width:390,height:844});
  await page.tap('#right');assert.equal(await page.evaluate(()=>left),false);
  await page.tap('#play');
  const session=await page.context().newCDPSession(page);
  const region=await page.locator('[data-key="KeyA"]').boundingBox();
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:region.x+16,y:region.y+17}]});
  assert(await page.evaluate(()=>{for(let i=0;i<20;i++)step();return b.bank>.55}));
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.equal(await page.evaluate(()=>inputs()[0]),0);
  await page.keyboard.press('Escape');
  await page.tap('#parkView');
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:128,y:410,id:1},{x:250,y:410,id:2}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:86,y:410,id:1},{x:299,y:410,id:2}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert(await page.evaluate(()=>air.zoom>1.25&&pointers.size===0));
  await page.tap('#parkView');
  for(const [width,height] of [[390,844],[375,667],[844,390],[1366,768],[320,568],[568,320],[740,560],[660,665],[600,810],[1200,720]]){
   await page.setViewportSize({width,height});
   assert(await page.evaluate(()=>['play','watch','inspect','left','right','camera','parkView'].every(id=>{
    const r=$(id).getBoundingClientRect();return r.left>=0&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth
   })),'Menu layout '+width+' x '+height);
   await page.tap('#parkView');
   await page.tap('#angle');
   assert(await page.evaluate(()=>{
    render();
    return cam===3&&mode==='park'&&air.tilt===Math.PI/2&&gl.getError()===0&&['angle','closer','fit','farther','freeze','slow','parkView','airRide','airWave','airSeek'].every(id=>{
     const r=$(id).getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
    })
   }),'Aerial layout '+width+' x '+height);
   assert(await page.evaluate(()=>{
    for(const turn of [0,-.24,.8,1.5,2.4,3.1,4.2,5.1])for(const tilt of [.56,1.02,Math.PI/2]){
     air.yaw=turn;air.tilt=tilt;
     const {view,eye,lens,aspect}=fullView(innerWidth/innerHeight);
     for(let side of [-1,1])for(let [s,q,h] of [[0,0,4],[110,110,0],[176,0,0],[233,45,1],[-17,7,6],[192,9,8]]){
      const point=add(parkPoint(s,h,side*q),eye,-1),z=Ride.dot(view.slice(6),point)*lens;
      if(Math.abs(Ride.dot(view.slice(0,3),point))>=z*aspect||Math.abs(Ride.dot(view.slice(3,6),point))>=z)return false;
     }
    }
    return true
   }),'Park coverage '+width+' x '+height);
   await page.tap('#parkView');
  }
  if(process.argv.includes('--frames')){
   await page.setViewportSize({width:1500,height:790});
   await page.locator('#left').click();
   fs.mkdirSync('work',{recursive:true});
   for(const [file,id,t,cam] of [['pocket',2,7.6,0],['takeoff',1,4.5,0],['exit',2,12.1,0],['shallow',0,11.5,1]]){
    let jpg=await page.evaluate(([id,t,cam])=>{checkRide(id,t,cam);return canvas.toDataURL('image/jpeg',.97).split(',')[1]},[id,t,cam]);
    fs.writeFileSync('work/'+file+'.jpg',Buffer.from(jpg,'base64'));
   }
  }
  await page.setViewportSize({width:760,height:480});
  await page.goto(url+'?park');
  const start=await page.evaluate(()=>b.t);
  await page.waitForFunction(t=>mode==='park'&&b.t>t+.25,start,{timeout:14000});
  await page.keyboard.press('p');
  const frozen=await page.evaluate(()=>b.t);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  assert.equal(frozen,await page.evaluate(()=>b.t));
  await page.keyboard.press('v');
  assert(await page.isVisible('#menu'));
  await page.goto(url);
  await page.click('#play');
  await page.waitForFunction(()=>b.t>.3,null,{timeout:12000});
  await page.keyboard.press('p');
  assert.equal(await page.evaluate(()=>paused),true);
  assert.deepEqual(errors,[]);
  console.log('PASS: six demo lines, four cameras, park loop, angle, orbit, pinch, timing, speed, pause, scrub, keyboard, live switching and 10 viewport layouts.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
