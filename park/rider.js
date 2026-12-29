// Dynamic WebGL mesh. Positions are metres in the same frame as the water.
function riderMesh(){
 const {add,mul,unit,cross,tangent,dot}=Ride;
 const {prog,loc}=program(`#version 300 es
 precision highp float;
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 albedo;
 uniform vec3 eye;uniform mat3 view;uniform float lens,aspect;
 out vec3 rgb;out float dist;
 void main(){
   vec3 delta=position-eye;vec3 p=transpose(view)*delta;dist=length(delta);
   gl_Position=vec4(p.x/aspect/lens,p.y/lens,dist/(dist+2.)*2.*p.z-p.z,p.z);
   vec3 N=normalize(normal),v=-normalize(delta),light=normalize(vec3(-.6,.83,-.53));
   float rim=pow(1.-max(0.,dot(v,N)),3.);
   rgb=albedo*(.65+.46*max(0.,dot(N,light))+.16*N.y)+.048*vec3(.35,.88,1.)+.13*rim*vec3(.66,.9,1.);
   rgb+=.32*pow(max(0.,dot(normalize(light+v),N)),38.);
 }`,`#version 300 es
 precision highp float;
 in vec3 rgb;in float dist;out vec4 color;
 void main(){gl_FragDepth=dist/(dist+2.);color=vec4(rgb,1.);}`);
 const vao=gl.createVertexArray(),buffer=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.FLOAT,false,36,12*j)}
 gl.bindVertexArray(null);
 const white=[.96,.98,.93],teal=[.04,.78,.71],black=[.014,.035,.064],navy=[.055,.105,.14],orange=[1,.30,.091],gold=[1,.74,.24],skin=[.68,.39,.24],hair=[.112,.064,.04];
 const mesh=new Float32Array(340000);let k;
 function push(v,c){mesh.set(v[0],k);mesh.set(v[1],k+3);mesh.set(c,k+6);k+=9}
 function join(ring,next,c){
   for(let j=0;j<ring.length;j++){
     const l=(j+1)%ring.length,a=ring[j],b=ring[l],d=next[j],e=next[l];
     push(a,c);push(b,c);push(d,c);push(d,c);push(b,c);push(e,c);
   }
 }
 function tube(p,q,r,s,c,ref=[1,0,0],width=1){
   const axis=unit(add(q,p,-1)),side=unit(cross(axis,Math.abs(dot(axis,ref))>.96?[0,1,0]:ref)),u=cross(side,axis);
   let prev=null;
   for(const [t,m,d] of [[0,.04,-.91],[.12,.87,-.38],[.35,1,0],[.72,.98,.08],[.93,.77,.41],[1,.03,.95]]){
     const center=add(mul(p,1-t),q,t),ring=[];
     for(let j=0;j<11;j++){
       const a=j*2*Math.PI/11,b=add(mul(u,Math.cos(a)),side,Math.sin(a)*width);
       ring.push([add(center,b,m*((1-t)*r+t*s)),unit(add(b,axis,d))]);
     }
     if(prev)join(prev,ring,c);prev=ring;
   }
 }
 return (b,eye,view,lens,aspect,pov)=>{
   k=0;
   const T=b.t,lean=-b.bank,c=b.crouch;
   const X=unit(add(b.relative,b.dir,5)),Y=unit(add(b.n,cross(X,b.n),.26*lean)),Z=cross(X,Y);
   const origin=add(b.local,b.n,.008);
   const pt=(x,y,z)=>add(add(add(origin,X,x),Y,y),Z,z);
   let prev;
   for(let i=0;i<=44;i++){
     const x=i/22-1,ring=[],r=.259*Math.pow(Math.max(.001,1-x*x),.63)*(1-.14*x);
     for(let j=0;j<24;j++){
       const a=j*2*Math.PI/24,sy=Math.sin(a),sz=Math.cos(a);
       const p=pt(x*1.01,.032*sy+.15*Math.max(x,0)**3+.06*x**4,sz*r);
       ring.push([p,unit(add(mul(Y,sy),Z,.33*sz))]);
     }
     if(prev)join(prev,ring,i<3||i>39?teal:i===38?orange:white);
     prev=ring;
   }
   tube(pt(-.83,.059,0),pt(-.26,.037,0),.039,.04,navy,Y,4.45);
   tube(pt(-.23,.033,0),pt(.73,.1,0),.007,.007,teal);
   if(!pov){
     const U=unit(add(add(mul(Y,.36),[0,1,0],.78),Z,lean*.25));
     const side=unit(cross(X,U)),front=cross(U,side);
     const bend=.07*Math.sin(4*T)+.13*Math.abs(lean)+.28*c;
     const hip=add(add(pt(-.115,0,-.03),U,.75-bend),side,-.055);
     const body=(x,y,z)=>add(add(add(hip,front,x),U,y),side,z);
     const neck=body(.17+.21*c,.493-.262*c,.12+.06*c);
     const head=add(add(neck,U,.154),front,.054);
     // Feet are angled across the board. Separate knee and ankle joints
     // absorb the drop while the rider compresses and loads the inside rail.
     for(const sign of [-1,1]){
       const foot=pt(.34*sign,.059,0),ankle=add(foot,U,.065);
       const knee=add(add(add(mul(ankle,.51),hip,.49),front,sign*.15+.055),side,.174+bend*.6);
       tube(add(foot,Z,-.11),add(add(foot,Z,.14),X,sign>0?.13:.02),.061,.047,skin,X,.7);
       tube(add(ankle,U,-.064),knee,.052,.084,black);tube(add(knee,U,-.062),add(body(sign*.098,0,0),U,.056),.088,.114,black);
       tube(add(knee,U,-.087),add(knee,U,.057),.09,.089,navy);
     }
     const shoulderAxis=unit(add(front,side,-.58));
     tube(body(0,-.145,0),body(.048,.21,.05),.174,.14,black,shoulderAxis,.78);
     tube(body(-.016,-.025,.005),add(neck,U,-.012),.156,.212,orange,shoulderAxis,.72);
     tube(add(neck,U,-.077),head,.086,.071,black);
     for(const sign of [-1,1]){
       const shoulder=add(add(neck,shoulderAxis,sign*.196),U,-.085);
       const elbow=add(add(add(shoulder,front,sign*.20),U,-.228+.073*sign-.08*lean),side,sign*.117+.092);
       const wrist=add(add(add(elbow,front,.252*sign),side,.12+lean*.09),U,sign*.07-.085+.065*Math.sin(T*4+sign));
       tube(add(shoulder,shoulderAxis,-.067*sign),elbow,.106,.064,orange);
       tube(add(elbow,add(shoulder,elbow,-1),.38),elbow,.082,.063,gold);
       tube(add(elbow,front,-sign*.045),wrist,.076,.043,black);
       tube(add(wrist,front,sign*-.026),add(wrist,front,.143*sign),.051,.034,skin);
     }
     tube(add(head,U,-.143),add(head,U,.124),.108,.125,skin,front,.89);
     tube(add(add(head,U,-.052),front,-.03),add(head,U,.161),.129,.118,hair,front,.94);
     tube(add(add(head,U,.091),front,-.113),add(add(head,U,.131),front,.118),.073,.05,hair);
   }
   gl.useProgram(prog);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,mesh.subarray(0,k),gl.DYNAMIC_DRAW);
   gl.uniform3fv(loc.eye,eye);gl.uniformMatrix3fv(loc.view,false,view);gl.uniform1f(loc.lens,lens);gl.uniform1f(loc.aspect,aspect);
   gl.drawArrays(gl.TRIANGLES,0,k/9);gl.bindVertexArray(null);
 };
}
const railSpray=`#version 300 es
precision highp float;
uniform mat3 view;
uniform vec2 res;
uniform vec3 eye,rider,dir,n;
uniform float time,bank,speed,lens;
out float seed,alpha,illum;
float rnd(inout uint u){u^=u<<13;u^=u>>17;u^=u<<5;return float(u)/4294967295.;}
void main(){
 uint k=uint(gl_VertexID)*15726889u+8943u;
 float i=rnd(k),j=rnd(k),b=rnd(k),c=rnd(k);
 seed=rnd(k);float side=i>.5?1.:-1.;
 float life=fract(j+time*(3.+2.*b)),age=.28*life;
 float load=.45+.56*abs(bank)-.30*side*bank;
 vec3 lateral=normalize(cross(dir,n));
 vec3 p=rider+dir*(.21-.95*c-age*speed*.73)+side*lateral*(.19+age*(1.+4.*seed)*load);
 p+=n*(.035+age*(.2+3.2*b*load-4.905*age));
 vec3 q=transpose(view)*(p-eye);float d=length(q);
 gl_Position=vec4(q.xy*vec2(res.y/res.x,1.)/lens,(d-2.)/(d+2.)*q.z,q.z);
 gl_PointSize=clamp((.008+.038*i*b)*res.y/(2.*lens*max(.2,q.z)),1.,18.);
 illum=.80+.2*b;
 alpha=.75*(1.-life)*smoothstep(1.,6.,speed)*smoothstep(.5,1.5,d);
}`;
