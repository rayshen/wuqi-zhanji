import zipfile,subprocess as sp,hashlib,shutil,json
from pathlib import Path
dest=Path('../../outputs/2.5D')
old=dest.parent/'2.2.2'
log=[]
def call(*args):
 return sp.check_output(args,text=True)
def sha(f):
 return hashlib.sha256(f.read_bytes()).hexdigest()
def check(path,name):
 badging=call('aapt2','dump','badging',path)
 row=badging.splitlines()[0]
 assert "name='"+name+"'" in row
 log.append(row)
 log.append(next(k for k in badging.splitlines() if k.startswith("application-label:")))
 log.append(sha(path)+'  '+path.name)
 call('zipalign','-c','4',path)
 cert=call('apksigner','verify','--verbose','--print-certs',path)
 for n in [2,3]:
  assert 'Verified using v'+str(n)+' scheme (APK Signature Scheme v'+str(n)+'): true' in cert
 log.append("APK v2 and v3 verified. Alignment verified.")
 return next(k for k in cert.splitlines() if 'certificate SHA-256 digest' in k)
for row in (old/'SHA256SUMS.txt').read_text().splitlines():
 digest,name=row.split('  ',1)
 assert sha(old/name)==digest,name
log.append('All 46 files listed in the previous 2D 2.2.2 manifest remain byte-identical.')
prior=old/'Wuqi-2.2.2.apk'
assert sha(prior)=='1de96a19c67f8bc9fd651bf80a0b3ce4fb25a36d0db94627a1ac52be8b2726b0'
check(prior,'studio.dune.longsha')
apk=dest/'Wuqi-2.5D.apk'
web=dest/'Wuqi-2.5D.html'
for a,b in [('build/Longsha.apk',apk),('build/Longsha.html',web),('build/Oblique.mp4',dest/'Oblique.mp4'),('README.md',dest/'README.md')]:
 shutil.copyfile(a,b)
assert sha(apk)!=sha(prior)
check(apk,'studio.dune.longshadepth')
with zipfile.ZipFile(apk) as z,zipfile.ZipFile(prior) as original:
 assert z.testzip() is None
 assets=[p for p in Path('web').iterdir() if p.is_file()]
 assert set(n for n in z.namelist() if n.startswith('assets/'))=={'assets/'+p.name for p in assets}
 for p in assets:assert z.read('assets/'+p.name)==p.read_bytes(),p.name
 log.append(f"All {len(assets)} packaged assets match the independent source.")
 changed=[k for k in original.namelist() if k.startswith('assets/') and original.read(k)!=z.read(k)]
 assert sorted(changed)==['assets/'+k for k in sorted(['dressing.js','game.js','index.html','passage.js','render.js','style.css','ui.js'])],changed
 log.append('Existing assets changed in the new package: '+', '.join(changed))
 assert b"saveKey='longsha-1.0'" in original.read('assets/game.js')
 assert b"saveKey='longsha-depth-1.0'" in z.read('assets/game.js')
 log.append('Old key longsha-1.0. New key longsha-depth-1.0. No save import or sharing.')
 assert b"studio/dune/longshadepth/MainActivity;" in z.read('classes.dex')
assert sha(web)==sha(Path('build/Longsha.html'))
tests=Path('build/check-current.txt').read_text().strip().splitlines()
assert len(tests)==50 and all(s.endswith(' 0') for s in tests)
log.append('50 simulation checks passed. HTML and APK assets verified in isolated Chrome. No physical device test.')
for name in ['gate','city','battle','inner','outer','select','routes','mine']:
 p=Path('build/'+name+'.jpg')
 assert p.stat().st_size>90000
 shutil.copyfile(p,dest/'screens'/p.name)
for name in ['apk-3d.log','apk-save.log','reel.log','check-current.txt','legacy-verify.txt']:
 shutil.copyfile('build/'+name,dest/'reports'/name)
for n in ['h5-3d.log','apk-3d.log']:
 assert 'PASS WebGL' in Path('build/'+n).read_text()
h5=Path('build/h5-3d.log').read_text().splitlines()
(dest/'reports/h5.txt').write_text('\n'.join(k for k in h5 if k.startswith('PASS '))+'\n')
video=dest/'Oblique.mp4'
probe=json.loads(call('ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=codec_name,width,height,duration,nb_frames','-of','json',video))['streams'][0]
assert probe['nb_frames']=='288' and float(probe['duration'])==12
call('ffmpeg','-v','error','-xerror','-i',video,'-f','null','-')
log.append('Silent fixed-step preview: '+str(probe))
info='\n'.join(log)+'\n'
print(info)
(dest/'reports/package.txt').write_text(info)
files=[p for d in ['web','android'] for p in Path(d).rglob('*') if p.is_file()]
tests=[s.split()[0] for s in Path('suite.txt').read_text().splitlines()]
files.extend(map(Path,tests+'simulation.cjs bundle.cjs build.sh README.md package.json package-lock.json vendor.cjs suite.cjs suite.txt preview-depth.cjs oblique-test.cjs save-test.cjs'.split()))
src=dest/'Wuqi-2.5D-source.zip'
with zipfile.ZipFile(src,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in sorted(set(files)):
  assert p.suffix not in ('.p12','.pem','.keystore','.jks')
  z.write(p,p.as_posix())
with zipfile.ZipFile(src) as z:
 assert z.testzip() is None
 assert all(z.read(str(p))==p.read_bytes() for p in files)
index=dest/'SHA256SUMS.txt'
index.write_text(''.join(sha(f)+'  '+str(f.relative_to(dest))+'\n' for f in sorted(dest.rglob('*')) if f.is_file() and f!=index and not f.name.startswith('.')))

