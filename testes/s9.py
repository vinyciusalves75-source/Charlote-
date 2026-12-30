exec(open('/tmp/r4.py').read().split("if __name__")[0])
g=new(); g.evaluate("()=>{fishOk=false;window.__f=[];const f=speak;speak=async t=>{__f.push(t);return f(t)}}")
for t in ('Charlote','charlotte','Charlote?','oi Charlote','Xarlote','Charlotte.','Carlota','ô Charlote','ei charlotte','oi','bom dia','Charlote como está a bateria','Charlotte, próxima curva','o charles chegou','a escarlate'):
    g.evaluate("t=>{ROT.ear.till=0;ROT.ear.busy=false;__f.length=0;window.__h=null;for(const d of document.querySelectorAll('dialog[open]'))d.close();ROT.heard27(t).then(x=>__h=x)}",t); g.w(10); print(t,'→',g.evaluate("[__h,__f.map(x=>x.slice(0,70))]"))
g.evaluate("ROT.ear.till=0;__f.length=0;void ROT.heard27('Charlote')"); g.w(10); g.evaluate("void ROT.heard27('como está a bateria?')"); g.w(10); print('chama e depois pergunta',g.evaluate("__f"),g.errs)
