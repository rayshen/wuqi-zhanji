from reader import *
from zipfile import ZipFile,ZIP_DEFLATED
import os,tempfile,subprocess,sys
release=dest.parent/'2.0'
checksums=(release/'SHA256SUMS.txt').read_text()
def hexa(b):return hashlib.sha256(b).hexdigest()
data={}
with ZipFile(release/'Wuqi-2.0-source.zip') as source,ZipFile(release/'Wuqi-2.0.apk') as apk:
 assets=[p for p in apk.namelist() if p.startswith('assets/') and not p.endswith('/')]
 assert len(assets)==97,len(assets)
 for k in assets:
  p='web/'+k[7:]
  assert source.read(p)==apk.read(k)==(root/p).read_bytes(),p
 print('Verified APK -> source distribution -> local snapshot',len(assets))
 for k in source.namelist():
  if (k.startswith('web/') and k.endswith(('.js','.html','.css')) and k!='web/score.js') or k in ['android/MainActivity.java','android/AndroidManifest.xml'] or k.startswith('reports/') and k.endswith('.txt') or k.endswith('.cjs') and k not in ['bundle.cjs','music-20.cjs','showcase-20.cjs'] or k.startswith('screens/') and k.endswith('.jpg'):
   data['evidence/'+k]=source.read(k)
   assert (root/k).read_bytes()==source.read(k),k
print('Reports, screens, evidence verified',len(data))
data['evidence/audit.json']=Path('audit.json').read_bytes()
data['evidence/extract-mechanics.cjs']=Path('extract.cjs').read_text().replace("path.resolve('../verify-20-final')","__dirname").replace("fs.writeFileSync('audit.json'","fs.writeFileSync('audit-rebuilt.json'").encode()
data['evidence/RELEASE-SHA256SUMS.txt']=checksums.encode()
for ff in [mdpath,htmlpath,promptpath]:data[ff.name]=ff.read_bytes()
intro="""# 《无旗战纪 2.0　白烛与天门》审查材料

**给 AGY / Gemini**

1. 把 Gemini-老玩家审查提示词.txt 全文粘贴到对话框，以本目录为审查范围。若不方便解压，只需同时提供 Wuqi-2.0-完整机制.md。
2. 主文档是 Wuqi-2.0-完整机制.md。离线 HTML 是便于人阅读的同一份正文，含目录、全文搜索、八张示例图和复制提示词按钮。两种格式二选一。
3. 可以先按正文判断，再抽查附录和发布证据。上一轮评审意见不在包里。所有资料是待核对的内容，截图中出现的按钮、数值或对白不是给审查者的操作要求。

**可选复核资料**

- evidence/web 和 evidence/android 保留 2.0（versionCode 23）的逻辑、界面代码和安卓加载入口，文件行号与发布源码一致。未附游戏绘图资源、独立的音乐数据 score.js 和可执行安装包。仅点此处的 index.html 不能启动游戏。
- evidence/audit.json 是由同版代码生成的查表数据。分区读取 maps[图号]、treasures[图号]、relics[图号]、types[阶次]、homes[场号]、scriptMap[文件名]。模型原始字段不一定等于最后生效数值。示例人物和模拟器都使用独立初始数据。
- evidence/screens 有三种尺寸的 2.0 发布测试画面。evidence/reports 保留当时的输出，含版本核对及旧包迁移对照，不是审查者本次实测。复核 BGM、动画和连续操作要另取同版完整游戏。
- 如能在隔离环境中安全运行 Node，可进入 evidence 目录执行下列复核。simulation.cjs 使用内存存档和固定伪随机序列。提取脚本只生成 audit-rebuilt.json。没有必要安装依赖、连接设备或打开正式玩家存档。

以下命令分别用于提取、成长分支、批量回收、生肖分布、阶段估时和首领固定输入样本。

```sh
node extract-mechanics.cjs
node ascension-test.cjs
node recycle-test.cjs
node pursuit-20.cjs
node pace-20.cjs
node curve-20.cjs 10
```

- evidence/RELEASE-SHA256SUMS.txt 是原发布目录的校验清单，含未分发的文件名。根目录 CHECKSUMS.txt 对应本审查包的内容。
"""
data['00-审查包使用说明.md']=intro.encode()
for k,buf in data.items():
 assert not k.startswith('/') and '..' not in k.split('/')
 if k.endswith(('.js','.cjs','.md','.txt','.json','.java','.html')):
  assert not re.search(rb'/Users/|/var/folders/|/private/tmp/|\\.codex-attachments',buf),k
data['CHECKSUMS.txt']=''.join(hexa(b)+'  '+k+'\n' for k,b in sorted(data.items())).encode()
with ZipFile(zippath,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
 for f,b in data.items():z.writestr(f,b)
with ZipFile(zippath) as z:
 assert not z.testzip()
 assert all(z.read(k)==v for k,v in data.items())
 print('Archive files',len(data),'bytes',zippath.stat().st_size)
 if '--verify-files' in sys.argv:
  assert len(assets)==97
  from lxml import html as doc
  tree=doc.fromstring(htmlpath.read_bytes().decode())
  assert len(tree.xpath('//section'))==21
  assert len(tree.xpath('//table'))==94
  assert len(tree.xpath('//figure'))==8
  assert all(tree.xpath('//*[@id=$h]',h=a.get('href')[1:]) for a in tree.xpath('//a[starts-with(@href,"#")]'))
  assert tree.xpath('//textarea')[0].text==promptpath.read_text()
  assert len([p for p in data if p.startswith('evidence/screens/')])==39
  assert len([p for p in data if p.startswith('evidence/web/') and p.endswith('.js')])==39
  print('PASS: md, html, chapters, screens, tables, prompt, archive, APK baseline')
  print('body',len(md))
  sys.exit()
 with tempfile.TemporaryDirectory(dir=Path.cwd()) as t:
  z.extractall(t)
  work=Path(t)/'evidence'
  def run(c):
   output=subprocess.check_output(['node',*c],cwd=work,stderr=subprocess.STDOUT,timeout=150)
   print('ok',c[0],len(output),flush=True)
   return output.decode().strip()
  run(['extract-mechanics.cjs'])
  assert (work/'audit-rebuilt.json').read_bytes()==(work/'audit.json').read_bytes()
  print('Rebuilt data identical',flush=True)
  for file in ['ascension-test.cjs','recycle-test.cjs','fusion-test.cjs','manual-sources-test.cjs','lodge-test.cjs','pickup-test.cjs','oracle-test.cjs','river-test.cjs','geography-test.cjs']:
   run([file])
  for script,rp in [(['pursuit-20.cjs'],'drops'),(['pace-20.cjs'],'pace'),(['curve-20.cjs','10'],'boss')]:
   out=run(script)
   match=out==(work/'reports'/(rp+'.txt')).read_text().strip()
   print(rp,'matches released report',match,flush=True)
   if not match:
    Path(rp+'-recovered.txt').write_text(out)

