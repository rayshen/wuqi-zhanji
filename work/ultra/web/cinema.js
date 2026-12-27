'use strict'
// Linear HDR scene -> luminance pyramid -> screen-space contacts -> display.
// HUD and floating damage are composited after this pass for readability.
const Cinema=(()=>{
 const T=T3
 const vertexShader=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
 const downsample=`
 varying vec2 v;
 uniform sampler2D source;
 uniform vec2 stepPx;
 uniform float extract;
 vec3 sampleGlow(vec2 d){
  vec3 c=texture2D(source,v+d*stepPx).rgb;
  float peak=max(c.r,max(c.g,c.b));
  return min(c,vec3(9.))*mix(1.,smoothstep(.71,1.91,peak),extract);
 }
 void main(){
  vec3 c=sampleGlow(vec2(0.))*.2;
  c+=.12*(sampleGlow(vec2(-.82,-.82))+sampleGlow(vec2(-.82,.82))+sampleGlow(vec2(.82,-.82))+sampleGlow(vec2(.82,.82)));
  c+=.08*(sampleGlow(vec2(0.,1.96))+sampleGlow(vec2(0.,-1.96))+sampleGlow(vec2(1.96,0.))+sampleGlow(vec2(-1.96,0.)));
  gl_FragColor=vec4(c,1.);
 }`
 const composite=`
 varying vec2 v;
 uniform sampler2D colour,depthMap,flare0,flare1,flare2,flare3;
 uniform vec2 px;
 uniform vec2 planes;
 uniform float den;
 uniform float focal;
 float depthAt(vec2 uv){
  float z=texture2D(depthMap,uv).r;
  return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
 }
 float contact(vec2 uv,float d){
  float z=depthAt(uv);
  float gap=d-z;
  return smoothstep(.014,.19,gap)*(1.-smoothstep(.46,1.94,gap));
 }
 float cavity(float center){
  float reach=clamp(focal*.69/center,4.,168.);
  float occ=0.;
  // Paired taps reject the slope of a flat floor.
  float seed=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  vec2 ray=vec2(cos(seed),sin(seed));
  for(int j=0;j<8;j++){
   float f=(float(j)+.71)*.125;
   vec2 r=px*ray*(2.+reach*f*f);
   float a=contact(v-r,center),b=contact(v+r,center);
   float bend=2.*center-depthAt(v+r)-depthAt(v-r);
   occ+=(a+b)*smoothstep(.002,.133,bend);
   ray=mat2(-.737,.675,-.675,-.737)*ray;
  }
  return clamp(1.-occ*.081,.52,1.);
 }
 vec3 filmic(vec3 x){
  return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
 }
 void main(){
  float d=depthAt(v);
  vec3 c=texture2D(colour,v).rgb;
  vec3 flare=.126*texture2D(flare0,v).rgb+.17*texture2D(flare1,v).rgb+
              .194*texture2D(flare2,v).rgb+.177*texture2D(flare3,v).rgb;
  vec2 screen=v-.5;
  float vig=1.-smoothstep(.053,.56,dot(screen,screen))*.285;
  float ao=d<48.?cavity(d):1.;
  c=(c*ao+flare)*vig;
  c*=mix(vec3(1.11,1.04,.97),vec3(1.04,1.07,1.17),den);
  c=filmic(c);
  float grey=dot(c,vec3(.21,.72,.07));
  c=mix(vec3(grey),c,1.075);
  gl_FragColor=vec4(max(c,vec3(0.)),1.);
  #include <colorspace_fragment>
 }`
 let pipe
 function compile(renderer){
  const screen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const format=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  const target=new T.WebGLRenderTarget(1,1,{type:format,depthBuffer:true,samples:Math.min(4,renderer.capabilities.maxSamples)})
  target.depthTexture=new T.DepthTexture(1,1)
  const pyramid=Array.from({length:4},()=>new T.WebGLRenderTarget(1,1,{type:format,depthBuffer:false}))
  const make=(fragmentShader,values)=>{
   const uniforms=Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{value}]))
   return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthWrite:false,depthTest:false})
  }
  const down=make(downsample,{source:null,stepPx:new T.Vector2(),extract:0})
  const final=make(composite,{colour:target.texture,depthMap:target.depthTexture,px:new T.Vector2(),planes:new T.Vector2(),den:0,focal:1,
   flare0:pyramid[0].texture,flare1:pyramid[1].texture,flare2:pyramid[2].texture,flare3:pyramid[3].texture})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),down)
  quad.frustumCulled=false;screen.add(quad)
  function render(scene,camera){
   const {width:w,height:h}=renderer.domElement
   target.setSize(w,h)
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   const {calls:draws,triangles}=renderer.info.render
   let source=target
   quad.material=down
   for(const dest of pyramid){
    dest.setSize(Math.ceil(source.width/2),Math.ceil(source.height/2))
    down.uniforms.source.value=source.texture
    down.uniforms.stepPx.value.set(1/source.width,1/source.height)
    down.uniforms.extract.value=source===target?1:0
    renderer.setRenderTarget(dest)
    renderer.render(screen,cam)
    source=dest
   }
   quad.material=final
   final.uniforms.den.value=zone.id?1:0
   final.uniforms.focal.value=Orbit.focus*h/vh
   final.uniforms.planes.value.set(camera.near,camera.far)
   final.uniforms.px.value.set(1/w,1/h)
   renderer.setRenderTarget(null)
   renderer.render(screen,cam)
   return {draws:draws+5,triangles,hdr:format===T.HalfFloatType,msaa:target.samples,width:w,height:h}
  }
  return {render}
 }
 function render(renderer,scene,camera){
  if(!pipe)pipe=compile(renderer)
  return pipe.render(scene,camera)
 }
 return {render}
})()
