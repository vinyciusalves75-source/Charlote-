exec(open('/tmp/tn.py').read())
import sys
def new():
    g=mk(pre=BASE%(63,63)); setup(g); g.w=lambda n=1:[(g.clock.run_for(400),g.wait_for_timeout(40)) for _ in range(n)]; g.w(4); return g
def qq(g,t,after=10,keep=False):
    g.evaluate("k=>{if(!k){endNav(true)};for(const d of document.querySelectorAll('dialog[open]'))if(d.id!=='ai')d.close();$('ai').open||$('ai').showModal();window.__r=null}",keep); n=len(g.sent)
    g.evaluate("t=>{ask(t).then(r=>window.__r=String(r))}",t)
    for _ in range(120):
        g.clock.run_for(250); g.wait_for_timeout(25)
        if g.evaluate("window.__r!==null"): break
    a=g.evaluate("window.__r"); g.w(after)
    s=g.evaluate("[N&&N.to.name,N&&N.on,document.querySelectorAll('#ai-msgs .gp').length,$('ai').open,$('sos').open]")
    return a,len(g.sent)>n,s
if __name__=='__main__':
    g=new(); g.evaluate('ROT.learnCity()'); g.w(8)
    P1=['tô com fome','pizza','a segunda','quero comer um hambúrguer','tô com fome queria ir em algum lugar pra comer','tanto faz','quero um açaí','me leva no mercado mais perto','tem farmácia aqui perto?','número 3','onde tem banco','preciso sacar dinheiro','me leva na avenida brasil 1500','cria uma rota para rua santos dumont 2000 maringá','me leva para o parque central','me leva pra casa','rua neo alves martins 100, maringá','me leva para o trabalho','onde fica o pronto socorro','preciso de uma padaria','quero ir para curitiba','onde posso carregar a scooter','me leva para xablau',
        'onde eu estou?','deixa a tela apagar em 10 minutos','tela sempre ligada','avisos a cada 1 hora','fala mais devagar','desliga a voz da rota','volta a falar na rota','limpa os locais recentes','abre o checklist','coloca música',
        'eu caí da scooter','me machuquei','sim','eu caí','estou bem','sim','estou passando mal','quem descobriu o brasil?','qual a capital da frança','me conta uma curiosidade sobre o mar','o que você acha do amor?','receita de pizza','como está a bateria?','quanto custa uma scooter elétrica nova?','qual o melhor banco do brasil','a bateria cai rápido','onde fica o japão']
    for t in (sys.argv[1:] or P1):
        a,ia,s=qq(g,t); print(('IA ' if ia else '   ')+t,'→',(a or 'NADA')[:210],'|',s)
    print(g.errs)
