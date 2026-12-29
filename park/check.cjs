const assert=require('node:assert/strict');
const R=require('./lagoon.js');
function ride(id,controller){
 const m=new R.Program(id),b=new R.Board(m);
 for(let i=0;i<3600&&!b.reason;i++){
  b.step(...controller(b,i));
  assert(Number.isFinite(b.t+b.q+b.speed+b.gap+b.score));
  assert(b.score>=0&&b.score<=10&&b.speed>0);
  assert.deepEqual(b.local,R.face(m.section(b.x,b.t),b.q));
  assert(Math.abs(R.dot(b.n,b.dir))<1e-7);
  assert(Math.abs(m.front(m.at(b.x).at)-b.x)<1e-6);
  if(b.covered){
   const k=(b.local[2]-b.s.z+b.s.w)/(2.33*b.s.curl);
   assert(k>=0&&k<=1);
   assert(Math.abs(R.lip(b.s,k)[1]-b.local[1]-b.room)<1e-8);
  }
 }
 assert(b.reason);return b;
}
for(const [i,t] of R.types.entries()){
 const base=new R.Program(i),s=base.stations;
 assert.equal(s.length,52);
 assert(s.every((p,j)=>!j||p.fire>s[j-1].fire&&p.arrive>s[j-1].arrive));
 assert(Math.abs(base.front(t.sec)-72)<1e-5);
 assert(base.front(5)>new R.Program(i,1.1).front(5));
 assert(new R.Program(i,1,.35).at(12).height<base.at(12).height);
 const demo=ride(i,R.demo),second=ride(i,R.demo),trim=ride(i,()=>[]);
 assert.deepEqual(demo.moves,second.moves);assert.equal(demo.score,second.score);
 assert.equal(demo.reason,'Ride complete');assert(demo.score>trim.score);
 assert(Math.abs(demo.t-t.sec)<1);
 if(i===2){
  assert(demo.exit&&demo.tube>2);
  assert.equal(trim.reason,'Clipped the lip');
  assert.equal(ride(i,()=>[0,true]).exit,1);
 }else{assert.equal(demo.tube,0);assert.equal(trim.reason,'Ride complete')}
 console.log(t.name,'demo',demo.t.toFixed(2),'s, score',demo.score.toFixed(1),'turns',demo.turns,'covered',demo.tube.toFixed(2),'s, idle',trim.reason);
}
const tests=[
 [[1],'Over the lip'],[[-1],'Out on the flats'],[[0,false,true],'Caught by foam']
];
for(const [cmd,reason] of tests)assert.equal(ride(1,()=>cmd).reason,reason);
function early(cmd,steps=108){
 let b=new R.Board(new R.Program(1));for(let i=0;i<steps;i++)b.step(...cmd);return b;
}
assert(early([0,false,false,true]).speed>early([]).speed);
assert(early([0,false,true]).speed<early([]).speed);
const p=early([],94);for(let i=0;i<37;i++)p.step(1,true);
const prev=p.speed;p.step(1,false);assert(p.speed>prev+.4);
console.log('Passed wave timing, floor sensitivity, contact, clearance, demo, control and failure tests.');
