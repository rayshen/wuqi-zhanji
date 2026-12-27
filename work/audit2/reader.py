from make import *
import html,base64
esc=html.escape
def inline(t):
 w=esc(t)
 w=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',w)
 w=re.sub(r'`([^`]+)`',r'<code>\1</code>',w)
 return re.sub(r'\[([^]]+)\]\((https?://[^)]+)\)',r'<a href="\2" target="_blank" rel="noopener noreferrer">\1 ↗</a>',w)
def render(a):
 a=a.strip()
 if a.startswith('### '):return '<h3>'+inline(a[4:])+'</h3>'
 if a.startswith('> '):return '<aside>'+inline(a[2:])+'</aside>'
 if a.startswith('|'):
  cells=[[c.strip() for c in t[1:-1].split('|')] for t in a.splitlines()]
  def tableRow(r,k):
   return '<tr>'+''.join('<'+k+'>'+inline(c)+'</'+k+'>' for c in r)+'</tr>'
  perCol=[]
  for i in range(len(cells[0])):
   size=max(sum(1 if ord(c)>128 else .57 for c in r[i]) for r in cells)
   perCol.append(max(3.2,min(24,round(1.35*size**.81+1.5,1))))
  widths=''.join('<col style="width:'+str(round(100*n/sum(perCol),1))+'%">' for n in perCol)
  return '<div class="scroll" role="region" aria-label="'+esc('，'.join(cells[0])[:88])+'" tabindex="0"><table style="min-width:'+str(min(86,round(sum(perCol),1)))+'em"><colgroup>'+widths+'</colgroup><thead>'+tableRow(cells[0],'th')+'</thead><tbody>'+''.join(tableRow(c,'td') for c in cells[2:])+'</tbody></table></div>'
 return '<p>'+inline(a)+'</p>'
pics={3:('story852','主线追踪和旧卷入口'),5:('fight1080','照心台 · 断誓者沈砚舟与两道蓝影'),10:('role852','角色属性与装备'),11:('relic1080','神器六槽与本尊产地'),13:('batch852','批量回收 · 选中两件后的复核'),15:('hall852','两界关与活动大厅'),16:('gate852','天外征途 · 照心台准入条件'),17:('future1080','黄道天门 · 镜殿战斗界面')}
def image(n):
 if n not in pics:return ''
 name,label=pics[n]
 raw=(root/'screens'/('v2-'+name+'.jpg')).read_bytes()
 return '<figure><img src="data:image/jpeg;base64,'+base64.b64encode(raw).decode()+'" alt="'+esc(label)+'" loading="lazy"><figcaption>图 '+idx(n)+'　'+esc(label)+'　·　发布测试截图</figcaption></figure>'
body=[];nav=[]
n=0
for part in B[5:]:
 if part.startswith('## '):
  if n:body.append('</section>')
  name=chapters[n]
  i=anchor(n);n+=1
  a,b=name.split('　',1)
  nav.append('<a href="#'+i+'"><b>'+esc(a if n<18 else a[-1])+'</b><span>'+esc(b)+'</span></a>')
  body.append('<section id="'+i+'"><h2><a href="#'+i+'"><em>'+esc(a)+'</em>'+esc(b)+'</a></h2>'+image(n))
 else:body.append(render(part))
body.append('</section>')
assert n==21
template=Path('layout.html').read_text()
for key,s in [('nav','\n'.join(nav)),('chapters','\n'.join(body)),('abstract',inline(B[2].strip())),('baseline',inline(B[3][2:].strip())),('prompt',esc(promptpath.read_text()))]:
 template=template.replace('@@'+key+'@@',s)
htmlpath.write_text(template)
print('HTML',htmlpath.stat().st_size)

