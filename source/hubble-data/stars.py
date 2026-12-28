import json,struct,base64,sys
d=json.load(open('/tmp/dl/cel/stars.8.json'))['features'];rows=[]
for f in d:
    ra,de=f['geometry']['coordinates'];m=f['properties']['mag'];b=f['properties'].get('bv')
    try:b=float(b)
    except(TypeError,ValueError):b=.6
    rows.append((m,ra%360,de,b))
rows.sort();print(len(rows),rows[:3],sum(r[0]<6.5 for r in rows))
o=b''.join(struct.pack('<HhBB',min(65535,round(ra/360*65535)),round(de/90*32767),max(0,min(255,round((m+2)*25))),max(0,min(255,round((b+.5)*90)))) for m,ra,de,b in rows)
open(sys.argv[1],'w').write(base64.b64encode(o).decode())
