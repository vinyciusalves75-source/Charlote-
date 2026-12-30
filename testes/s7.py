exec(open('/tmp/r4.py').read().split("if __name__")[0])
for w,h in ((320,568),(360,740),(412,915)):
    g=new(); g.set_viewport_size({'width':w,'height':h}); g.evaluate("fishOk=false;$('ai').showModal()"); qq(g,'pizzaria perto',3); g.click('#ai-talk'); g.w(2); g.wait_for_timeout(200)
    print(w,g.evaluate("[$('live').scrollWidth<=innerWidth,Math.round($('live').getBoundingClientRect().bottom)<=innerHeight,$('live').offsetHeight,$('ai-msgs').offsetHeight,$('ai').scrollWidth<=innerWidth]")); g.screenshot(path=f'/tmp/d{w}.png')
    # chip no meio da conversa não encerra
    g.evaluate("void say27('estou com fome')"); g.w(10); g.evaluate("[...document.querySelectorAll('.gch button')].at(-1)?.click()"); g.w(14); print('  chip:',g.evaluate("[!!LV,document.querySelectorAll('.gp').length,$('lv-s').textContent]"),g.errs)
