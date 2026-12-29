// Analytic mesh on the CPU so the rider, ceiling test and water share the same profile.
function makeWater(){
 const vert=`#version 300 es
 precision highp float;
 layout(location=0)in vec3 p;
 layout(location=1)in vec3 normal;
 layout(location=2)in vec4 a;
 uniform vec3 eye;
 uniform mat3 view;
 uniform float aspect,lens,other;
 out vec3 P,N;
 out vec4 A;
 void main(){
  P=p;N=normal;A=a;
  vec3 axis=vec3(-.475,0.,.88);
  if(other>0.){
   P-=axis*(2.*(dot(p,axis)+14.)/dot(axis,axis));
   N=reflect(N,normalize(axis));
  }
  vec3 q=transpose(view)*(P-eye);
  gl_Position=vec4(q.x/aspect/lens,q.y/lens,(length(q)-2.)/(length(q)+2.)*q.z,q.z);
 }`;
 const frag=`#version 300 es
 precision highp float;
 uniform vec3 eye,rider,rail;
 uniform float time,other;
 in vec3 P,N;
 in vec4 A;
 out vec4 color;
 `+noiseGL+`
 void main(){
  vec3 dv=P-eye;float d=length(dv);
  gl_FragDepth=d/(d+2.);
  vec3 I=dv/d;
  float s=dot(P.xz,vec2(.88,.475))+31.,z=dot(P.xz,vec2(-.475,.88))+14.;
  if(z*(1.-2.*other)<0.||s<abs(z)-.2||s+.6*abs(z)>176.3)discard;
  float q=abs(z),shore=min(s-q,176.-s-.6*q);
  float r=A.y;
  vec2 uv=vec2(P.x+.13*time,r+time*1.42);
  vec2 ocean=P.xz+vec2(-.36,.71)*time;
  float wall=smoothstep(.0,.61,A.w);
  float rough=mix(.08,.035,wall);
  vec2 id=mix(ocean,uv,wall);
  vec2 rip=(n2(id*vec2(.51,1.98)+.4*n2(id*.8))-.5)*1.8;
  rip+=n2(id*vec2(1.61,4.8)-time*.61)-.5;
  rip+=(n2(id*vec2(4.,11.)+.74*rip+time*.57)-.5)*.56;
  vec3 n=normalize(N+vec3(rip.x,rip.y*N.z,-rip.y*N.y)*rough);

  float facing=abs(dot(-I,n));
  vec3 refl=reflect(I,n);
  float fres=.018+.945*pow(1.-facing,4.);
  float shoal=1.-smoothstep(0.,16.,shore);
  vec3 base=mix(vec3(.013,.36,.45),vec3(.035,.765,.805),clamp(.58+.27*sin(.105*P.z)+.31*shoal-.14*(A.z-2.),0.,1.));
  base=mix(base,vec3(.015,.295,.388),smoothstep(.1,.83,wall));
  float sheen=smoothstep(.1,1.,A.w);
  base+=vec3(.016,.32,.30)*sheen*sheen;
  float caustic=abs(noise(ocean*1.99+rip*.24)-.5);
  base+=vec3(.19,.34,.31)*pow(1.-caustic,17.)*max(0.,n.y)*(.14+shoal*.65);
  base*=.86+.17*noise(ocean*.39)+.13*max(0.,n.z);
  float pier=(1.-smoothstep(2.,5.,q))*step(s,122.);
  vec3 sky=mix(vec3(1.,.928,.814),vec3(.215,.668,.904),smoothstep(-.06,.4,refl.y));
  sky=mix(sky,vec3(.08,.22,.258),.43*(1.-smoothstep(-.09,.139,refl.y+.034*noise(P.xz*.4))));
  sky=mix(sky,vec3(.18,.345,.38),pier*.8);
  vec3 sea=mix(base,sky,fres);
  sea*=1.-.35*pier;
  float sun=max(0.,dot(refl,normalize(vec3(.78,.35,.47))));
  sea+=vec3(1.,.836,.57)*(.13*pow(sun,27.)+1.9*pow(sun,680.));
  float fil=noise(uv*vec2(6.6,.72)+.45*rip+.32*noise(uv*2.));
  float fil2=noise(uv*vec2(29.,2.3)+1.2*rip+.35*fil);
  sea+=vec3(.07,.18,.17)*smoothstep(.28,.85,fil)*sheen;
  sea+=vec3(.10,.13,.11)*(fil2-.52)*sheen;
  sea*=.91+.15*noise(P.xz*1.23+time*.33);
  vec3 delta=P-rider;
  float aft=-dot(delta,rail);
  float lateral=length(delta+rail*aft);
  float shadow=exp(-2.4*dot(delta.xz,delta.xz)-1.1*abs(delta.y));
  sea*=1.-.55*shadow;
  float wake=smoothstep(.18,.68,aft)*(1.-smoothstep(.9,5.,aft))*(1.-smoothstep(.03,.46+.22*aft,lateral));
  float froth=A.x+.95*wake+.29*(1.-smoothstep(.0,.72,shore));
  vec2 fuv=vec2(P.x-.24*time,P.z-time*.84)+.36*rip;
  float f=noise(fuv*.99)*.44+noise(fuv*3.)*.34+noise(fuv*9.4)*.22;
  float mask=smoothstep(.46,.84,.89*froth+f*.89-.15)*smoothstep(.0,.15,froth);
  vec3 white=mix(vec3(.44,.802,.83),vec3(1.1,1.13,1.12),smoothstep(.18,.76,f));
  sea=mix(sea,white,mask);
  sea=mix(sea,vec3(.797,.90,.92),min(.55,smoothstep(34.,230.,d)*.58));
  color=vec4(sea,1.);
 }`;
 const prog=program(vert,frag),cols=401,rows=75,stride=10;
 const data=new Float32Array(rows*cols*stride),index=[];
 for(let i=1;i<cols;i++)for(let j=1;j<rows;j++){
  const k=i*rows+j;index.push(k-rows-1,k-1,k,k-rows-1,k,k-rows);
 }
 const vao=gl.createVertexArray(),buf=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(index),gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,i*12)}
 gl.bindVertexArray(null);
 const drops=program(`#version 300 es
 precision highp float;
 layout(location=0)in vec3 pos;layout(location=1)in vec3 power;
 uniform vec3 eye;uniform mat3 view;uniform float lens,aspect,time,screen;
 out float alpha,seed,illum;
 float rnd(inout uint u){u^=u<<13;u^=u>>17;u^=u<<5;return float(u)/4294967295.;}
 void main(){
  uint k=uint(gl_InstanceID*721+gl_VertexID*81357)+12438u;
  seed=rnd(k);float a=rnd(k),b=rnd(k),c=rnd(k),m=rnd(k),side=rnd(k);
  float life=fract(seed+time*(.9+a*.98)),age=life*(.29+.6*power.x);
  vec3 p=pos+vec3((a-.5)*.32,0.,0.);
  float foam=power.x;
  p+=vec3((b-.51)*1.5*age,age*((.4+3.45*c)*(.36+.82*foam)-4.9*age),age*(.3+3.7*foam*m)-.19*a);
  if(power.z>.5)p.y-=life*.49;
  vec3 q=transpose(view)*(p-eye);float d=length(q);
  gl_Position=vec4(q.x/aspect/lens,q.y/lens,(d-2.)/(d+2.)*q.z,q.z);
  gl_PointSize=clamp((.007+.084*side*side*(.4+foam))*screen/(2.*lens*max(.25,q.z)),1.,29.);
  illum=.69+.31*b;
  alpha=power.y*(1.-life)*smoothstep(.5,1.6,d);
 }`,sprayFragment);
 const spr=new Float32Array(161*6),sv=gl.createVertexArray(),sb=gl.createBuffer();
 gl.bindVertexArray(sv);gl.bindBuffer(gl.ARRAY_BUFFER,sb);
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,12*i);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(null);
 function mesh(b){
  const m=b.program,t=b.t,front=m.front(t);let k=0;
  function point(x,y,z,foam,arc,depth,H){
   data[k]=x;data[k+1]=y;data[k+2]=z;data[k+6]=foam;data[k+7]=arc;data[k+8]=depth;data[k+9]=H;k+=10;
  }
  for(let i=0;i<cols;i++){
   const a=(i-200)/200,x=front+26*a+215*a**5;
   const s=m.section(x,t),h=s.h,z=s.z,F=s.foam,D=s.depth,C=s.curl,w=s.w;
   const chop=.054*F*Math.sin(6*x+t*4)*Math.sin(3*x-7*t);
   // Flats, wall, underside, rounded edge, upper sheet, and receding back.
   for(let j=12;j>0;j--){
    let r=j/12,v=5*r+219*r**5;
    point(x,-.15*Math.exp(-v*.29)+.12*F*Math.sin(v*1.24+t+x)*Math.exp(-.25*v),z+v,F*1.1*Math.exp(-v*.17),-v,D,0);
   }
   for(let j=0;j<=24;j++){
    let q=j/24,p=Ride.face(s,q);
    point(x,p[1]+chop*q,p[2],F*1.09+q**8*((.19+.39*(1-s.shoulder))*ease(.06,.65,h))*(1-C),q*3,D,q*h*.62);
   }
   for(let j=1;j<=12;j++){
    let v=j/12,p=Ride.lip(s,v);
    point(x,p[1]+chop,p[2],F+.18+.74*v**6*C,3+2*v,D,h*.65);
   }
   for(let j=12;j>=0;j--){
    let v=j/12,p=Ride.lip(s,v),thick=(.05+.16*(1-v))*C+.042*(1-C)*(1-v);
    point(x,p[1]+thick+chop,p[2]-.065*(1-v),F+.24+.70*v**6*C,5+(1-v)*2,D,h*.69);
   }
   for(let j=1;j<=13;j++){
    let r=j/13,v=5*r+216*r**6;
    const fade=Math.exp(-.126*v*v),ht=h+(.26*C)+chop-.15;
    point(x,ht*fade,z-w-.065-v,(F+.43)*Math.exp(-v*1.52),7+v,D,fade*h*.64);
   }
  }
  if(k!==data.length)throw Error('Profile mesh mismatch');
  const step=rows*stride;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const o=(i*rows+j)*stride,L=i?o-step:o,R=i<cols-1?o+step:o,U=j?o-stride:o,V=j<rows-1?o+stride:o;
   const ax=data[R]-data[L],ay=data[R+1]-data[L+1],az=data[R+2]-data[L+2],by=data[V+1]-data[U+1],bz=data[V+2]-data[U+2];
   const nx=ay*bz-az*by,ny=-ax*bz,nz=ax*by,l=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-12);
   data[o+3]=nx*l;data[o+4]=ny*l;data[o+5]=nz*l;
  }
  for(let j=0;j<161;j++){
   const x=front-11+j*.111,s=m.section(x,t),tip=s.curl>.3;
   const p=tip?Ride.lip(s,1):Ride.face(s,1);
   spr.set(p,j*6);spr[j*6+3]=s.foam+.08;spr[j*6+4]=clamp(.21+1.18*s.foam+.32*s.curl)*ease(6,1,s.gap);spr[j*6+5]=Number(tip);
  }
 }
 return {
  draw(b,set){
   mesh(b);set(prog);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
   for(let side=0;side<=1;side++){
    gl.uniform1f(prog.loc.other,side);
    gl.drawElements(gl.TRIANGLES,index.length,gl.UNSIGNED_SHORT,0);
   }
   gl.bindVertexArray(null);
  },
  mist(set){
   set(drops);gl.bindVertexArray(sv);gl.bindBuffer(gl.ARRAY_BUFFER,sb);
   gl.bufferData(gl.ARRAY_BUFFER,spr,gl.DYNAMIC_DRAW);
   gl.drawArraysInstanced(gl.POINTS,0,85,161);gl.bindVertexArray(null);
  }
 };
}
