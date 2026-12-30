import re
s=open('/tmp/v4/index.html').read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:80],s.count(a)); s=s.replace(a,b)
rep("max: T.max, spent: t.spent, pts:","max: T.max, spent: t.spent, e: Math.round(T.e), pts:")
rj=open('/tmp/rot.js').read().rstrip(); assert rj.endswith('}')
rep("wait.textContent = data.reply || did || 'Não consegui fazer isso por aqui.';","wait.textContent = data.reply || did || 'Não consegui fazer isso por aqui.'; if (window.addSources) addSources(wait, data.fontes);")
rep("|\\bnear/.test(n) || cityIn(n))","|\\bnear/.test(n) || (cityIn(n) && !CATS.some((c) => c[0].test(cityIn(n)[0]))))")
rep("fillVoices(); speak(HELLO); };","fillVoices(); (window.tryVoice || speak)(HELLO); };")
rep("        await mine.play();\n","        if (window.louder) await louder(mine); if (id !== sayId) return;\n        await mine.play();\n")
rep("me.list = await getRoutes(me.from, to, { mode: o.mode }); if (N !== me) return;","me.list = await getRoutes(me.from, to, { mode: o.mode }); if (N !== me) return; if (window.withMine) me.list = await withMine(me, me.list); if (N !== me) return;")
rep("      h = '<div class=\"low\"><div class=\"mid\"><span></span><div class=\"rt\">' + eyes","      h = (window.pickPanel && pickPanel(N, p, eyes)) || '<div class=\"low\"><div class=\"mid\"><span></span><div class=\"rt\">' + eyes")
rep("html: '<div class=\"mk\"><b style=\"background:#e11d48\">","html: '<div class=\"mk flag\"><b style=\"background:#e11d48\">")
i=s.rindex('</script>'); s=s[:i]+rj[:-1]+open('/tmp/povo.js').read()+open('/tmp/gui.js').read().replace('// ---- decide o que fazer com cada frase ----',open('/tmp/mem.js').read()+'// ---- decide o que fazer com cada frase ----')+open('/tmp/che.js').read()+open('/tmp/arr.js').read()+'}\n'+s[i:]
i=s.index('</style>'); s=s[:i]+open('/tmp/rot.css').read()+open('/tmp/gui.css').read()+s[i:]
open('/tmp/v4/index.html','w').write(s)
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)
