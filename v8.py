
s=open('/tmp/v4/index.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
rep("const readAuto = () =>","let readAuto = () =>")
i=s.rindex('</script>'); s=s[:i]+open('/tmp/bat.js').read()+s[i:]
open('/tmp/v4/index.html','w').write(s)
import re
for k,x in enumerate(re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>',s,re.S)[:3]): open(f'/tmp/js{k}.js','w').write(x)
