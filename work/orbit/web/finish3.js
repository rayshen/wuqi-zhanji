'use strict'
// Object-space projections keep stone grain locked to walls, and chase
// highlights across the bevels as a skinned figure turns in the light.
const Finish3=(()=>{
 let grain
 function stoneGrain(){
  if(!grain){
   const paper=document.createElement('canvas');paper.width=paper.height=512
   paper.getContext('2d').drawImage(images.land14,8,8,605,605,0,0,512,512)
   grain=new T3.CanvasTexture(paper)
   grain.wrapS=grain.wrapT=T3.RepeatWrapping
  }
  return grain
 }
 const surface=`
  vec3 p = localP;
  // Static scenery is batched in absolute world space. Near a wall keep
  // only the part outside the sightline to the player. The soft dither
  // edge works on opaque, double-sided terrain without changing depth order.
  vec2 viewAxis = cameraPosition.xz-eyePivot.xz;
  vec2 toProp = p.xz-eyePivot.xz;
  float distToEye = max(length(viewAxis),.1);
  vec2 forward = viewAxis/distToEye;
  float along = dot(toProp,forward);
  if(along>.1 && p.y>.06){
   float relativeDepth = vViewPosition.z/length(cameraPosition-eyePivot);
   float s = clamp(along/distToEye,0.,1.);
   float lateral = abs(dot(toProp,vec2(-forward.y,forward.x)));
   float width = 1.1+min(2.,distToEye*.20)*sin(s*3.14159);
   float fade = smoothstep(.1,.92,along) * (1.-smoothstep(width,width+.67,lateral));
   fade *= smoothstep(cameraPosition.y*s-.4,cameraPosition.y*s+.07,p.y);
   float noise = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   fade = max(fade,1.-smoothstep(.38,.51,relativeDepth));
   if(fade>noise)discard;
  }
  vec3 axis = pow(abs(normalize(restN)),vec3(3.0));
  axis /= max(.0001,dot(axis,vec3(1.0)));
  vec3 field = texture2D(grain,p.zy*.24).rgb*axis.x
             + texture2D(grain,p.xz*.24).rgb*axis.y
             + texture2D(grain,p.xy*.24).rgb*axis.z;
  float rock = clamp((field.r-.18)*2.55,.14,1.72);
  vec3 grit = texture2D(grain,(p.xy+p.zy*.58)*.872).rgb;
  float high = clamp(grit.r*2.42,.43,1.52);
  diffuseColor.rgb *= vec3(rock*.81+.158)*(.62+high*.34);
  diffuseColor.rgb += vec3(.015,.014,.013)*max(0.,high-1.);
  diffuseColor.rgb *= mix(.47,1.05,smoothstep(0.0,.42,p.y));
 `
 const enamel=`
  vec3 P=localP;
  float grate = texture2D(grain,vec2(P.x+P.z*.539,P.y+.478*P.z)*1.242).r;
  float highlight = clamp((grate-.45)*2.8,-.69,1.);
  vec3 a=vColor.rgb;
  float goldMask=smoothstep(.26,.58,a.r)*smoothstep(.19,.32,a.r-a.g)*smoothstep(.04,.16,a.g-a.b);
  float silverMask=smoothstep(.31,.56,min(a.r,a.b));
  float skinMask=step(.5,a.r)*step(.15,a.b)*(1.-step(.48,a.b))*step(.24,a.g);
  float metal=max(goldMask,silverMask)*(1.-skinMask);
  float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.18);
  float h = dot(normal,normalize(vec3(-.4,1.,.26)))+.062*highlight;
  float band=smoothstep(.26,.53,h)+.53*(1.-smoothstep(-.71,-.48,h));
  float line1=pow(max(0.,1.-abs(h-.41)),21.);
  float line2=pow(max(0.,1.-abs(h+.64)),28.);
  float m=clamp(.32+band*.87+rim*.74+highlight*.31,.18,1.78);
  vec3 reflection=mix(vec3(1.21,1.55,1.84),vec3(1.52,.91,.386),goldMask);
  outgoingLight *= mix(.89+.24*highlight,m,metal);
  outgoingLight += reflection*metal*(.91*line1+.28*line2+.224*rim);
  outgoingLight += .077*rim*vec3(.87,.624,.416);
  outgoingLight += step(.55,a.r)*(1.-step(.021,a.g))*.09*vec3(.95,.136,.014);
 `
 function finish(material,gear){
  material.customProgramCacheKey=()=>gear?'enamel':'stone'
  material.onBeforeCompile=s=>{
   s.uniforms.grain={value:stoneGrain()}
   const decl='varying vec3 localP;varying vec3 restN;\n'
   s.vertexShader=decl+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localP=position;restN=normal;')
   s.fragmentShader=decl+'uniform sampler2D grain;\n'+s.fragmentShader
   if(gear){
    const uv='varying vec2 guideUV;\n'
    let atlas=''
    for(const [key,map] of Object.entries(Panoply.maps)){
     atlas+='uniform sampler2D '+key+';\n'
     s.uniforms[key]={value:map}
    }
    s.vertexShader=uv+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n guideUV=uv;')
    s.fragmentShader=uv+atlas+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     bool organic=guideUV.y>.001;
     if(organic){
      vec2 coord=vec2(fract(guideUV.x),guideUV.y);
      vec3 pigment;
      if(guideUV.x<1.)pigment=texture2D(armorFront,coord).rgb;
      else if(guideUV.x<2.)pigment=texture2D(armorBack,coord).rgb;
      else if(guideUV.x<3.)pigment=texture2D(cryptFront,coord).rgb;
      else pigment=texture2D(cryptBack,coord).rgb;
      diffuseColor.rgb*=pigment*1.22;
     }
    `).replace('#include <opaque_fragment>',`
     if(!organic){${enamel}}
     else{
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight=outgoingLight*.82+diffuseColor.rgb*(.26+rim*.42)+rim*vec3(.068,.044,.03);
     }
     #include <opaque_fragment>`)
   }
   else {
    s.uniforms.eyePivot={value:Orbit.pivot}
    s.fragmentShader='uniform vec3 eyePivot;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+surface)
   }
  }
  return material
 }
 return {finish}
})()
