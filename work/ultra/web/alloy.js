'use strict'
// Only the plaza and crypt run the physical materials pass. Meshes retain
// their UVs and skin weights. Normal perturbations follow the skinned surface.
const Alloy=(()=>{
 const T=T3,maps={}
 const enabled=()=>!runArea&&(!zone.id||zone.id===1&&layer===2)
 async function load(){
  await Promise.all(['firmament','stoneworks','courtSeal','altarSeal'].map(async name=>{
   const im=images[name]=new Image()
   im.src=window.resources?.[name+'.png']||name+'.png'
   await im.decode()
   const tex=maps[name]=new T.Texture(im)
   tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=12;tex.needsUpdate=true
  }))
  maps.firmament.mapping=T.EquirectangularReflectionMapping
  maps.firmament.flipY=true
 }
 // Use view-space gradients, not a screen-aligned normal painted on a sprite.
 const normal=`
 vec3 reliefNormal(vec3 n, vec3 positionVS, float height){
   vec3 ux=dFdx(positionVS),uy=dFdy(positionVS);
   vec3 rx=cross(uy,n),ry=cross(n,ux);
   float det=dot(ux,rx);
   vec3 gradient=(dFdx(height)*rx+dFdy(height)*ry)*sign(det);
   gradient/=max(.00000005,abs(det));
   return normalize(n-gradient/(1.+length(gradient)*.85));
 }
 float lightness(vec3 c){return dot(c,vec3(.25,.62,.13));}
 `
 const engraving=`
   vec3 a=vColor.rgb;
   vec2 q=localP.xy+vec2(localP.z*.61,localP.z*.42);
   vec2 engravingUV=fract(q*2.65);
   vec3 filigree=texture2D(tiles,vec2(.507)+engravingUV*.485).rgb;
   float etching=sqrt(max(.0,lightness(filigree)));
   bool skin=guideUV.y>.001;
   bool seal=guideUV.x>4.;
   vec3 ink=a;
   if(skin){
    vec2 st=vec2(fract(guideUV.x),guideUV.y);
    if(seal)ink=texture2D(tiles,vec2(.007,.507)+st*.485).rgb;
    else if(guideUV.x<1.)ink=texture2D(armorFront,st).rgb;
    else if(guideUV.x<2.)ink=texture2D(armorBack,st).rgb;
    else if(guideUV.x<3.)ink=texture2D(cryptFront,st).rgb;
    else ink=texture2D(cryptBack,st).rgb;
    diffuseColor.rgb*=ink*1.27;
   }
   float heat=0.;
   float spec=0.;
   if(skin){
    // The face / neck of a human stays matte. Armour highlights and
    // engraved edges carry the specular lobe as the character turns.
    float face=(guideUV.x<2.?smoothstep(.141,.205,guideUV.y):0.);
    spec=face*smoothstep(.032,.32,ink.g+.07*ink.r)*(.78+.22*step(ink.r,ink.b));
    if(seal)spec=.83;
    if(guideUV.x>=2.&&guideUV.x<4.)spec=.12;
   }else{
    spec=max(smoothstep(.055,.31,a.g)*smoothstep(.13,.64,a.r),
             smoothstep(.32,.73,min(a.r,a.b)));
    diffuseColor.rgb*=mix(1.,.57+.93*etching,spec*.74);
    float ember=smoothstep(.57,.97,a.r)*(1.-smoothstep(.10,.29,a.g));
    float gem=smoothstep(.65,1.,a.b)*smoothstep(.34,.75,a.g)*(1.-smoothstep(.1,.34,a.r));
    heat=3.7*ember+3.1*gem;
   }
   float height=skin?.012*sqrt(lightness(ink)):.0055*etching*spec;
   vec3 glowInk=heat*a;
 `
 const masonry=`
   vec3 p=localP;
   vec3 axis=pow(abs(normalize(restN)),vec3(4.));
   axis/=max(.0001,dot(axis,vec3(1.)));
   vec2 plane=axis.x>axis.y&&axis.x>axis.z?p.zy:axis.y>axis.z?p.xz:p.xy;
   vec3 stone=texture2D(tiles,.006+fract(plane*.245)*.487).rgb;
   vec3 decals=texture2D(tiles,.506+fract(plane*vec2(.86,.61))*.487).rgb;
   vec3 a=vColor.rgb;
   float plate=smoothstep(.09,.38,a.r)*smoothstep(.019,.13,a.g)*smoothstep(.023,.126,a.r-a.b);
   float chipped=clamp(.35+2.6*sqrt(lightness(stone)),.54,1.8);
   float etch=sqrt(lightness(decals));
   float height=mix(.038*sqrt(lightness(stone)),.014*etch,plate);
   float spec=.08+.68*plate;
   diffuseColor.rgb*=mix(chipped,.68+etch*1.06,plate);
   diffuseColor.rgb*=mix(.5,1.,smoothstep(.0,.46,p.y));
   vec3 glowInk=vec3(0.);
   if(a.r>.55&&a.g<.29)glowInk=vec3(4.6,1.01,.113)*a.r;
   if(a.b>.8&&a.g>.45&&a.r<.18)glowInk=a*4.;
 `
 const hiding=`
   vec2 delta=cameraPosition.xz-eyePivot.xz;
   float span=max(length(delta),.1);
   vec2 dir=delta/span;
   vec2 u=localP.xz-eyePivot.xz;
   float along=dot(u,dir);
   if(along>.1&&localP.y>.06){
    float t=clamp(along/span,0.,1.);
    float radius=1.06+min(2.,span*.2)*sin(t*3.14159);
    float edge=abs(dot(u,vec2(-dir.y,dir.x)));
    float fade=smoothstep(.1,.92,along)*(1.-smoothstep(radius,radius+.75,edge));
    fade*=smoothstep(cameraPosition.y*t-.4,cameraPosition.y*t+.07,localP.y);
    fade=max(fade,1.-smoothstep(.37,.52,vViewPosition.z/length(cameraPosition-eyePivot)));
    if(fade>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
   }
 `
 function finish(mat,rig){
  mat.customProgramCacheKey=()=>rig?'carved-armour':'carved-wall'
  mat.onBeforeCompile=s=>{
   const attrs='varying vec3 localP;varying vec3 restN;varying vec2 guideUV;\n'
   let decl='uniform sampler2D tiles;uniform vec3 eyePivot;\n'
   s.uniforms.tiles={value:maps.stoneworks}
   s.uniforms.eyePivot={value:Orbit.pivot}
   if(rig)for(const [name,map] of Object.entries(Panoply.maps)){
    decl+='uniform sampler2D '+name+';\n'
    s.uniforms[name]={value:map}
   }
   s.vertexShader=attrs+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;restN=normal;guideUV=uv;')
   s.fragmentShader=attrs+decl+normal+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n'+(rig?engraving:masonry))
    .replace('#include <metalnessmap_fragment>',`
      float metalnessFactor=clamp(spec,.02,.9);
      roughnessFactor=mix(.8,.24,metalnessFactor);
    `)
    .replace('#include <normal_fragment_maps>',`
      normal=reliefNormal(normal,-vViewPosition,height);
      totalEmissiveRadiance+=glowInk;
      ${rig?'':hiding}
    `)
    .replace('#include <opaque_fragment>',`
      float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
      outgoingLight+=pow(rim,3.)*vec3(.07,.089,.13)*(.3+spec*.9);
      ${rig?'outgoingLight+=diffuseColor.rgb*.216;':''}
      #include <opaque_fragment>
    `)
  }
  return mat
 }
 function surface(options={},rig=false){
  return finish(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,...options}),rig)
 }
 // One continuous floor. The seal is inlaid into the worn pavement, so
 // feet, dynamic shadows and reflection highlights all share its depth.
 function floor(root,keep,den,x,z){
  const size=den?91:206
  const mat=keep(new T.MeshStandardMaterial({roughness:.54,metalness:.24}))
  const mesh=new T.Mesh(keep(new T.PlaneGeometry(size,size)),mat)
  mesh.position.set(x,0,z);mesh.rotation.x=-Math.PI/2;root.add(mesh);mesh.receiveShadow=true
  const pulse={value:0}
  mat.customProgramCacheKey=()=>den?'basalt':'schist'
  mat.onBeforeCompile=s=>{
   s.uniforms.tiles={value:maps.stoneworks}
   s.uniforms.emblem={value:den?maps.altarSeal:maps.courtSeal}
   s.uniforms.wake=pulse
   s.vertexShader='varying vec2 floorPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorPoint=vec2(position.x,-position.y);')
   s.fragmentShader=normal+'varying vec2 floorPoint;uniform sampler2D tiles,emblem;uniform float wake;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`
      vec2 p=floorPoint;
      vec2 q=p/${den?'17.4':'22.04'};
      vec2 uv=p/${den?'7.94':'9.56'};
      vec2 offset=vec2(${den?'.503':'.003'},.003);
      vec2 edge=fract(uv);
      vec3 a=textureGrad(tiles,offset+edge*.494,dFdx(uv)*.494,dFdy(uv)*.494).rgb;
      vec3 b=texture2D(tiles,offset+.494*fract(.17*uv+.36)).rgb;
      vec3 inlay=texture2D(emblem,q+.5).rgb;
      float r=length(q);
      float seal=1.-smoothstep(.468,.495,r);
      vec3 grain=a*(.62+1.56*sqrt(lightness(b)));
      vec3 ink=mix(grain*${den?'1.04':'1.46'},inlay,seal);
      float lum=sqrt(lightness(ink));
      float gold=seal*smoothstep(.035,.28,ink.r-ink.b);
      float wet=smoothstep(.2,.46,sqrt(lightness(b)));
      float height=.071*lum+.009*sqrt(lightness(a))+.017*gold;
      diffuseColor.rgb=ink*${den?'vec3(.79,.85,.95)':'vec3(.95,.95,.98)'};
      ${den?`float coal=seal*smoothstep(.09,.69,inlay.r-inlay.g);
       totalEmissiveRadiance+=vec3(2.24,.193,.009)*coal*coal*(1.+.23*sin(wake*2.3-31.*r));`:''}
    `)
    .replace('#include <metalnessmap_fragment>',`
      float metalnessFactor=.14+gold*.58;
      roughnessFactor=clamp(.54-.245*wet-.21*gold+.14*(.36-lum),.22,.72);
    `).replace('#include <normal_fragment_maps>','normal=reliefNormal(normal,-vViewPosition,height);')
  }
  return ()=>{pulse.value=clock}
 }
 return {enabled,load,surface,finish,floor,maps}
})()
