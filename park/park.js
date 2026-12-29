const noiseGL=`
uniform sampler2D grain;
float noise(vec2 p){return texture(grain,(p+.5)/256.).r;}
vec2 n2(vec2 p){return texture(grain,(p+.5)/256.).rg;}
`;
const sprayFragment=`#version 300 es
precision highp float;
in float alpha,seed,illum;
out vec4 color;
void main(){
 float d=length(gl_PointCoord-.5);
 color=vec4(mix(vec3(.455,.77,.84),vec3(1.),illum),(1.-smoothstep(.03,.5,d))*alpha);
}`;
function createSky(){
 let srv=program(`#version 300 es
 out vec2 coord;
 void main(){
  coord=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  gl_Position=vec4(coord,1.,1.);
 }`,`#version 300 es
 precision highp float;
 uniform mat3 view; uniform float lens,aspect;
 in vec2 coord;out vec4 color;
 `+noiseGL+`
 float fb(vec2 uv){
  return noise(uv)*.51+noise(uv*2.28)*.259+noise(uv*4.54)*.123+noise(uv*9.14)*.069+noise(uv*17.4)*.035;
 }
 void main(){
  vec3 d=normalize(view*vec3(coord*vec2(aspect,1.)*lens,1.));
  float h=max(d.y,.0);
  vec3 c=mix(vec3(1.,.922,.807),vec3(.377,.772,.944),smoothstep(.0,.29,h));
  c=mix(c,vec3(.025,.304,.665),smoothstep(.18,.86,h));
  float l=max(0.,dot(normalize(vec3(.78,.35,.47)),d));
  vec2 u=d.xz/(.09+h);
  float a=fb(u*vec2(2.8,6.1)+noise(u*4.));
  c=mix(c,vec3(1.,.973,.915),smoothstep(.51,.76,a)*smoothstep(.02,.28,h)*.87);
  c+=vec3(1.,.775,.457)*(.45*pow(l,11.)+.58*pow(l,90.)+pow(l,1800.));
  for(int i=0;i<3;i++){
   float j=float(i);
   vec2 v=d.xz*vec2(5.8,7.3)+41.42*j;
   float ridge=.065+.24*fb(v)-.048*j+.034*sin(13.*d.z+j);
   if(d.y<ridge){
    float t=fb(v*vec2(5.,9.)+d.y*vec2(13.,-19.));
    c=mix(vec3(.55,.701,.79),vec3(.12,.367,.409),j*.39);
    c+=vec3(.23,.136,.088)*(t-.45)*(j+.6);
    c=mix(c,vec3(.98,.886,.74),.29*(1.-smoothstep(.01,.16,h))+.27*pow(l,5.));
   }
  }
  color=vec4(c,1.);
 }`);
 return set=>{set(srv);gl.drawArrays(gl.TRIANGLES,0,3)};
}
function makePark(){
 const src=program(`#version 300 es
 precision highp float;
 layout(location=0)in vec3 coord;layout(location=1)in vec3 tint;layout(location=2)in float moduleID;
 uniform mat3 view;uniform float lens,aspect;uniform vec3 eye;uniform float stroke[52];
 out vec3 rgb,world,local;
 void main(){
  vec3 a=coord;
  rgb=tint;
  if(moduleID>=0.){
    float v=stroke[int(moduleID)];
    a.z+=.38*v*sign(coord.z);
    rgb=mix(tint,vec3(.19,.97,.9),v*.92);
  }
  local=a;
  vec2 p=vec2(a.x-31.,a.z-14.);
  world=vec3(dot(p,vec2(.88,-.475)),a.y,dot(p,vec2(.475,.88)))/.999999;
  vec3 q=transpose(view)*(world-eye);
  gl_Position=vec4(q.x/aspect/lens,q.y/lens,(length(q)-2.)/(length(q)+2.)*q.z,q.z);
 }`,`#version 300 es
 precision highp float;
 uniform vec3 eye;
 in vec3 rgb,world,local;
 uniform bool aerial;
 uniform sampler2D shadeMap;
 out vec4 color;
 `+noiseGL+`
 void main(){
  vec3 v=world-eye;
  float d=length(v);gl_FragDepth=d/(d+2.);
  vec3 norm=normalize(cross(dFdx(world),dFdy(world)));
  float ao=.75+.25*smoothstep(.2,1.7,world.y);
  vec3 c=rgb*(.75+.34*max(0.,dot(norm,vec3(-.55,.79,.3)))+.11*norm.y)*ao;
  c+=.043*(noise(world.xz*5.+world.y*5.)-.5);
  if(aerial){
   if(rgb.r<0.){
    vec2 p=local.xz;
    float terrain=.40*noise(p*.065)+.22*noise(p*.22)+.18*noise(p*.82)+.20*noise(p*.023);
    c=mix(vec3(.145,.301,.154),vec3(.62,.742,.349),terrain);
    float path=abs(abs(p.y)-151.+3.5*sin(.043*p.x));
    c=mix(c,vec3(.84,.803,.68),1.-smoothstep(2.,2.35,path));
    c*=.96+.10*noise(p*2.);
   }else if(rgb.g>.2&&rgb.g<.58&&rgb.r<.28&&rgb.g>rgb.b*1.25){
    float leaves=noise(world.xz*1.1+world.y*.7)*.47+noise(world.xz*3.2)*.30+noise(world.xz*.38)*.23;
    c*=.67+.7*leaves;
    c+=vec3(.067,.062,.02)*smoothstep(.47,.79,leaves);
   }else if(rgb.r>.9){
    c=min(c,vec3(.964,.953,.897))*(.978+.032*noise(local.xz*.8));
   }
   vec2 st=(local.xz+vec2(-.72,.48)*local.y-vec2(98.,0.))/416.+.5;
   float occ=0.;
   if(min(st.x,st.y)>0.&&max(st.x,st.y)<1.){
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)
     occ+=step(texture(shadeMap,st+vec2(x,y)*.00068).r,.75-.018*(local.y+.45));
   }
   c*=mix(vec3(1.),vec3(.51,.62,.71),occ/9.);
   c=mix(c,vec3(.55,.745,.706),.26*smoothstep(122.,330.,length(local.xz-vec2(96.,0.))));
  }else c=mix(c,vec3(.83,.883,.876),1.-exp(-d*.0035));
  color=vec4(c,1.);
 }`);
 let seed=77;const rand=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296};
 const data=[],white=[.96,.968,.925],sand=[.95,.834,.668],dark=[.055,.119,.147],glazing=[.094,.274,.317],rail=[.71,.836,.86],timber=[.62,.37,.208],tangerine=[1,.33,.102];
 function tri(a,b,c,t,id=-1){data.push(...a,...t,id,...b,...t,id,...c,...t,id)}
 function quad(a,b,c,d,t,id=-1){tri(a,b,c,t,id);tri(c,d,a,t,id)}
 function box(x,y,z,w,h,d,t,id=-1){
  let a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,y-h/2,z-d/2],c=[x+w/2,y-h/2,z+d/2],e=[x-w/2,y-h/2,z+d/2];
  const up=v=>[v[0],v[1]+h,v[2]],A=up(a),B=up(b),C=up(c),E=up(e);
  quad(A,B,C,E,t,id);quad(a,A,B,b,t,id);quad(b,B,C,c,t,id);quad(c,C,E,e,t,id);quad(e,E,A,a,t,id);
 }
 function pole(x,z,h){box(x,h*.5,z,.17,h,.17,rail);box(x,h+.25,z,.97,.65,.44,dark);box(x,h+.25,z,.99,.49,.47,white)}
 function palm(x,y,z,h){
  let dx=rand()*2-1,dz=rand()*2-1;
  for(let i=0;i<5;i++){
   let q=i/5,k=(i+1)/5,s=.21-.072*q;
   let a=[x+dx*q*q,y+h*q,z+dz*q*q],b=[x+dx*k*k,y+h*k,z+dz*k*k];
   for(let r of [[1,0,0],[0,0,1]])quad(add(a,r,s),add(a,r,-s),add(b,r,-s),add(b,r,s),[.33,.255,.158]);
  }
  let tip=[x+dx,y+h,z+dz];
  for(let i=0;i<12;i++){
   let a=i*2.4+rand()*.24,dir=[Math.cos(a),0,Math.sin(a)],side=[dir[2],0,-dir[0]];
   let l=1.95+rand()*2.6,pitch=rand()*2.9;
   const p=u=>add(add(tip,dir,u*l),[0,1,0],u*(pitch+2.8)-u*u*4.5);
   for(let k=0;k<7;k++){
    let u=k/7,b=p(u),c=p(u+.15),leaf=[.064+.18*rand(),.249+.19*rand(),.125+.052*rand()];
    const width=Math.sin(u*2.8)*.52;
    for(const s of [-1,1])tri(b,c,add(add(c,side,s*width),[0,-.4*rand(),0]),leaf);
   }
  }
 }
 // Two rails, 52 independently timed panels under the louvered enclosure.
 box(93,.61,0,188,.58,2.2,dark);box(93,.97,0,188,.18,2.48,white);
 box(56,1.74,0,112,2.85,4.19,glazing);
 for(let side of [-1,1]){
  for(let i=0;i<52;i++){
   const x=(i+.5)*112/52;
   box(x,.32,side*2.31,2.09,2.8,.18,[.16,.386,.454],i);
   box(x,1.8,side*2.43,2.08,.087,.09,white,i);
  }
  for(let i=0;i<7;i++)box(56,1.97+i*.19,side*2.35,112,.108,.41,rail);
  for(let i=0;i<=56;i++)box(i*2,2.63,side*2.54,.081,1.58,.07,white);
  for(let i=0;i<12;i++){
   let a=i*Math.PI/24,b=(i+1)*Math.PI/24;
   const pos=(k,x)=>[x,3.15+Math.sin(k)*1.35,side*2.62*Math.cos(k)];
   quad(pos(a,0),pos(b,0),pos(b,112),pos(a,112),white);
  }
  for(let x=112;x<176;x+=2)box(x,1.48,1.08*side,.08,1,.08,dark);
  box(144,1.94,1.08*side,64,.09,.09,white);box(144,1.46,1.08*side,64,.05,.05,rail);
  // Return wall and beach. Coordinates are in along-pier and transverse metres.
  function edge(q,y,k=0){return [q-k,y,q*side]}
  function beach(q,y,k=0){return [176-.6*q+k,y,q*side]}
  for(let j=0;j<110;j+=2){
   quad(edge(j,-1),edge(j,1.36),edge(j+2,1.36),edge(j+2,-1),glazing);
   quad(edge(j,1.36),edge(j,1.36,6),edge(j+2,1.36,6),edge(j+2,1.36),sand);
   quad(edge(j,1.36),edge(j,1.51),edge(j+2,1.51),edge(j+2,1.36),white);
   quad(beach(j,-.06),beach(j,1.3,7),beach(j+2,1.3,7),beach(j+2,-.06),sand);
   quad(beach(j,1.3,7),beach(j,1.3,27),beach(j+2,1.3,27),beach(j+2,1.3,7),sand);
   if(j%12===0){
    palm(j-4,1.3,j*side,6+rand()*6);
    palm(186-.60*j,1.3,j*side,6+rand()*5);
   }
   if(j%30===8)pole(j-2,j*side,14);
   if(j%6===0){
    const x=183-.6*j,z=side*j;
    box(x,2.12,z,.08,2.61,.08,dark);
    for(let k=0;k<10;k++){
     let v=a=>[x+1.71*Math.cos(.62832*a),3.03,z+1.71*Math.sin(.62832*a)];
     tri([x,3.73,z],v(k),v(k+1),j%18?white:tangerine);
    }
    for(let k of [-1,1])box(x-1,1.49,z+k*1.5,1.93,.27,.74,white);
   }
  }
  for(let i=0;i<6;i++){
   const x=193-i*10,z=side*(9+16*i),h=4+rand()*2.9;
   box(x,1.41+h/2,z,9,h,15,glazing);box(x,h+1.64,z,13,.45,16,white);
   box(x,h+1.31,z,13,.24,16,timber);
   for(let j=-3;j<=3;j++){box(x-4.62,1.3+h/2,z+j*2,.25,h,.24,timber);box(x-6.21,1.3+h/2,z+j*2,.16,h,.16,dark)}
   for(let j=0;j<3;j++)palm(x-3+5*rand(),h+1.3,z+rand()*13-6,3+rand()*4);
  }
 }
 const closeCount=data.length/7;
 plantPark({box,quad,tri,rand,palm});
 const shadowCount=data.length/7;
 quad([-1120,-.72,-1150],[1190,-.72,-1150],[1190,-.72,1150],[-1120,-.72,1150],[-1,0,0]);
 const vao=gl.createVertexArray();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,12*i)}
 gl.bindVertexArray(null);
 const count=data.length/7,stroke=new Float32Array(52);
 let shadow;
 function sunlight(){
  const sun=program(`#version 300 es
   layout(location=0)in vec3 a;
   void main(){
    gl_Position=vec4((a.xz+vec2(-.72,.48)*a.y-vec2(98.,0.))/208.,.50-.036*a.y,1.);
   }`,`#version 300 es
   precision highp float;
   void main(){}`);
  const fb=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.activeTexture(gl.TEXTURE1);
  shadow=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadow);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(sun.prog);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,shadowCount);
  gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.activeTexture(gl.TEXTURE0);
 }
 return (b,set,aerial=false)=>{
  if(aerial&&!shadow)sunlight();
  for(let i=0;i<52;i++){
   let a=b.program.stations[i],t=(b.t-a.fire)/.89;
   if(aerial){let p=setPeriod(b.program)/.89;t-=Math.round(t/p)*p}
   stroke[i]=a.drive*Math.exp(-t*t);
  }
  set(src);gl.uniform1i(src.loc.aerial,aerial?1:0);gl.uniform1i(src.loc.shadeMap,aerial?1:0);gl.uniform1fv(src.loc['stroke[0]'],stroke);
  gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,aerial?count:closeCount);gl.bindVertexArray(null);
 };
}
