# 1774년 1월 11일 밤 파리의 북동쪽 하늘 바탕
import re,json;s=open('sky.py').read()
s=s.replace("P=json.load(open('pose.json'))","P=json.load(open('m51sky.json'))").replace("C=(172,30);H=58","C=(50,37);H=54").replace('/tmp/sat/out/sky.jpg','/tmp/story/skym.jpg')
s=s[:s.index("d=P['d']['a']")]+"""
rd=json.load(open('dip.json'));json.dump({'C':C,'H':H,'sat':[round(P['at'][0],2),round(P['at'][1],2)],'line':rd,'stars':P['stars']},open('/tmp/story/starsm.json','w'),separators=(',',':'))"""
exec(s)
