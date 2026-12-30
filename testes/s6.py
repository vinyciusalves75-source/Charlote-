exec(open('/tmp/r4.py').read().split("if __name__")[0]); from PIL import Image
bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print('ok   ' if c else 'FALHA',n,x if (x!='' ) else '')
g=new(); g.evaluate("()=>{fishOk=false;window.__fala=[];const f=speak;speak=async t=>{__fala.push(t);return f(t)}}")
g.evaluate("$('ai').showModal()"); g.w(1); g.wait_for_timeout(250); g.screenshot(path='/tmp/z_1.png')
g.click('#ai-talk'); g.w(1); g.wait_for_timeout(200)
print('estado',g.evaluate("[!!LV,LV&&LV.state,$('live').hidden]"))
def lvl(): g.evaluate("LV.lv.push(70);$('lv-orb').style.setProperty('--l',.8)")
def fala(t,parc=True):
    g.evaluate('LV.stop&&LV.stop()'); [(g.clock.run_for(60),g.wait_for_timeout(15)) for _ in range(6)]
    g.evaluate("t=>__nat('part',t)",t); g.wait_for_timeout(80)
    if parc: lvl(); g.wait_for_timeout(150); g.screenshot(path='/tmp/z_2.png')
    g.evaluate("t=>__nat('sr',{type:'result',text:t})",t); g.evaluate("__nat('sr',{type:'end'})")
fala('Oi Charlotte gostaria de uma pizzaria me envie opções para mim por favor'); 
for i in range(12):
    g.w(1); g.wait_for_timeout(60); s=g.evaluate("[LV&&LV.state,document.querySelectorAll('#ai-msgs .gp').length,$('lv-s').textContent]")
    if s[1] and i<20 and not globals().get('sh'): sh=1; g.wait_for_timeout(200); g.screenshot(path='/tmp/z_3.png')
print(s); ok('cartões ficam na tela',s[1]>=1); ok('falou as opções',any('mais perto' in x for x in g.evaluate('__fala')),g.evaluate('__fala'))
g.w(12); ok('voltou a ouvir com cartões',g.evaluate("LV&&LV.state==='hear'&&document.querySelectorAll('#ai-msgs .gp').length>0")); g.wait_for_timeout(200); g.screenshot(path='/tmp/z_4.png')
fala('a segunda',False); g.w(20); g.wait_for_timeout(300); print(g.evaluate("[!!LV,$('ai').open,isFull(),N&&N.state,N&&N.on,N&&N.to.name]")); ok('rota abre',g.evaluate("!LV&&!$('ai').open&&isFull()&&!!N")); g.screenshot(path='/tmp/z_5.png'); print(g.errs,'falhas',bad)
