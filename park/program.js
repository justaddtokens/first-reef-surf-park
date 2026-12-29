function program(v,f){
 const prog=gl.createProgram();
 for(let [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s);
 }
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const loc={};
 for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
   let name=gl.getActiveUniform(prog,i).name;loc[name]=gl.getUniformLocation(prog,name)
 }
 return {prog,loc}
}
