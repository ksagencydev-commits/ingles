"""Compile hand-authored encounters with two alternative replies."""
import json,sys
from pathlib import Path
root=Path('public/content/conversation')
level=sys.argv[1].lower()
dest=root/level
dest.mkdir(exist_ok=True)
catalog=json.loads((root/'index.json').read_text())
for block in Path(sys.argv[2]).read_text().strip().split('\n\n'):
    head,*turns=block.splitlines()
    slug,title,context,goal,other,word1,word2=head.split('|')
    id=level+'-conversation-'+slug
    assert not any(t['id']==id for t in catalog)
    nodes=[]
    for line,k in zip(turns,['start','a','aend','b','bend'],strict=True):
        en,pt,*note=line.split('|')
        assert len(note)==int(k in ['a','b'])
        links=['a','b'] if k=='start' else [k+'end'] if note else []
        nodes.append(dict(version=1,id=id+'-'+k,speaker='Você' if note else other,en=en,pt=pt,next=[id+'-'+d for d in links],**({'why':note[0]} if note else {})))
    meta=dict(id=id,title=title,level=level.upper())
    obj=dict(meta,context=context,objective=goal,version=1,nodes=nodes,characters=[other,'Você'],vocabulary=[word1,word2],expressions=[n['en']+'='+n['pt'] for n in nodes if 'why' in n])
    with (dest/(id+'.json')).open('x') as f:json.dump(obj,f,ensure_ascii=False,indent=2)
    catalog.append(meta)
(root/'index.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
