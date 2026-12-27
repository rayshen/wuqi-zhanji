// Three is compiled once. The APK and the H5 run entirely offline.
const fs=require('node:fs')
const esbuild=require('esbuild')
process.chdir(__dirname)
const api='Raycaster WebGLRenderer WebGLRenderTarget DepthTexture HalfFloatType UnsignedByteType NearestFilter Vector2 ColorManagement EquirectangularReflectionMapping SphereGeometry DataTexture Points PointsMaterial Clock Plane Scene Mesh MeshBasicMaterial MeshPhongMaterial MeshLambertMaterial MeshStandardMaterial OrthographicCamera PerspectiveCamera Fog CanvasTexture Texture RepeatWrapping SRGBColorSpace LinearFilter PCFShadowMap HemisphereLight DirectionalLight PointLight PlaneGeometry MeshDepthMaterial Group Object3D Color Vector3 Quaternion Matrix4 BufferGeometry Float32BufferAttribute Uint16BufferAttribute SkinnedMesh Skeleton Bone DoubleSide FrontSide BackSide AdditiveBlending NormalBlending ShaderMaterial InstancedMesh BoxGeometry'.split(' ')
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
esbuild.buildSync({stdin:{contents:'export {'+api.join(',')+'} from "three"',resolveDir:__dirname},outfile:'web/three-local.js',bundle:true,format:'iife',globalName:'T3',target:'es2020',minify:true,banner:{js:'/* '+license+' */'}})
