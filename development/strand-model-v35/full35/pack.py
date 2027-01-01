from pathlib import Path as P
import zipfile,json
model='KurumiFull35'
files=[model+'.model3.json',model+'.moc3',model+'.cdi3.json','Explain.motion3.json']+['texture_%d.png'%i for i in range(4)]
with zipfile.ZipFile('runtime35.zip','w',8) as z:
 for p in files:z.write(p)
with zipfile.ZipFile('production35.zip','w',8) as z:
 def put(p):
  p=P(p);z.write(p,p.resolve().relative_to(P('..').resolve()))
 for p in P('.').iterdir():
  if p.name.startswith(('area','refine')) or p.name in ['tryfit.py','tuning.py','optimize.py','better.py','findshape.py']:continue
  if p.suffix in ['.bin','.pivot','.md','.csv','.java','.tsv','.py','.sh','.c','.moc3','.cmo3','.cjs','.mp4','.json'] or p.name.endswith('-compare.png') or p.name.startswith(('texture_','Left','R','Pleat','Waistband','Pelvis','title')):put(p)
 for p in P('../full34').iterdir():
  if p.name.startswith(('texture_', 'KurumiFull34.moc','KurumiFull34.model','Sleeve.java')) or p.suffix in ['.pivot','.bin']:put(p)
 for i in range(3):
  for name in ('idle-8','raise','explain','palm'):put('../input/%s-%d.png'%(name,i))
 for d in map(P,['../hand25','../right27']):
  for p in [*d.glob('*.grid'),d/'layout.tsv']:put(p)
  for i,line in enumerate((d/'layout.tsv').read_text().splitlines()):
   name=line.split()[0];put(d/(name+'.png'))
   if i<(11 if d.name=='hand25' else 4):put(d/(name+'.tsv'))
