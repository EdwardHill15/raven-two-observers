import csv,collections,statistics as st
D=collections.defaultdict(list)
for r in csv.DictReader(open('runs.csv')):D[r['condition']].append(r)
f=lambda k,c:[float(x[k]) for x in c]
for k,c in sorted(D.items(),key=lambda z:(z[1][0]['drive'],float(z[1][0]['coupling']),float(z[1][0]['tempo']))):
  g=lambda q:(st.mean(f(q,c)),st.stdev(f(q,c)))
  print('%-12s n=%d tempo=%s k=%s drive=%s | percepts %.1f (%.2f) thick %.1f (%.2f) held %.1f r %.3f (%.3f)'%(k,len(c),c[0]['tempo'],c[0]['coupling'],c[0]['drive'],*g('percepts'),*g('thickness'),g('held')[0],*g('posture_r')))
