exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import json,collections
g=new(); g.evaluate("startRoute(%s)"%D); g.w(34); g.evaluate("()=>{const k=N.list.findIndex(r=>Math.round(r.man[0].at)===600);N.k=k;N.r=N.list[k];beginNav();fullMap(true)}"); g.w(1); drive(g,A,stop=60)
c=g.context.new_cdp_session(g); c.send('Profiler.enable'); c.send('Profiler.setSamplingInterval',{'interval':200}); c.send('Performance.enable')
m=lambda:{x['name']:x['value'] for x in c.send('Performance.getMetrics')['metrics']}
a=m(); c.send('Profiler.start'); drive(g,A,frm=60,stop=480); p=c.send('Profiler.stop')['profile']; b_=m(); n=60
print({k:round((b_[k]-a[k])*1000/n,2) for k in ('ScriptDuration','LayoutDuration','RecalcStyleDuration','TaskDuration')},'ms por leitura do GPS')
S=collections.Counter(); N_={x['id']:x for x in p['nodes']}; dt=p['timeDeltas']
for i,s in enumerate(p['samples']): S[N_[s]['callFrame']['functionName']+':'+str(N_[s]['callFrame']['lineNumber'])]+=dt[i]
print([(k,round(v/1000/n,2)) for k,v in S.most_common(16)])
print(g.evaluate("document.getAnimations().filter(a=>a.playState==='running').map(a=>a.animationName+' '+(a.effect.target.id||a.effect.target.className&&(a.effect.target.className.baseVal??a.effect.target.className))).slice(0,20)"))
