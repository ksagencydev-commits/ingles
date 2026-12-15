"""Import hand-written bilingual units, keeping existing IDs and files intact."""
import json,sys,re,uuid
from pathlib import Path
root=Path('public/content')
index=root/'translations.json'
catalog=json.loads(index.read_text())
size=sys.argv[1]
out=[]
for block in Path(sys.argv[2]).read_text().strip().split('\n\n'):
 head,*lines=block.splitlines()
 title,theme,genre,q,a,why=head.split('|')
 id='a1-text-'+re.sub('[^a-z0-9]+','-',title.lower()).strip('-')
 assert id not in [m['id'] for m in catalog]
 units=[]
 for line in lines:
  en,pt,alt,eng,group,explain=line.split('|')
  def variant(original,change):
   if '>' not in change:return change
   old,new=change.split('>')
   assert old in original,(old,original)
   return original.replace(old,new,1)
  alt=variant(pt,alt);eng=variant(en,eng)
  assert alt!=pt and eng!=en
  keys=group.split('/')
  units.append(dict(id=id+'-'+uuid.uuid4().hex[:8],version=1,en=en,pt=pt,alternatives=[alt],english=[eng],synonyms=[keys],required=[],negative=bool(re.search(r"\b(no|not|never|cannot|nothing|nobody)\b|n't",en.lower())),numbers=re.findall(r'\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred)\b',en.lower()),weight=100//len(lines),why=explain))
 units[-1]['weight']+=100-sum(u['weight'] for u in units)
 meta=dict(id=id,version=1,level='A1',name=title,theme=theme,size=size,counts=[sum(len(u[k].split()) for u in units) for k in ('en','pt')])
 assert 18<=meta['counts'][0]<=180,(title,meta['counts'])
 catalog.append(meta)
 out.append(dict(meta,title=title,genre=genre,direction='EN ↔ PT',difficulty='A1',words=meta['counts'][0],paragraphs=[units[i:i+2] for i in range(0,len(units),2)],vocabulary=[' · '.join(u['synonyms'][0]) for u in units],idioms=[],questions=[dict(id=id+'-question',version=1,prompt=q,value=a,variants=[],why=why)]))
for t in out:
 with (root/'a1'/(t['id']+'.json')).open('x') as f:json.dump(t,f,ensure_ascii=False,indent=2)
index.write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
