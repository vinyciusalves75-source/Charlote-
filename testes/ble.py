exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
g=new(); g.w()
g.evaluate("""()=>{ window.__conf=[];window.confirm=(t)=>{__conf.push(t);return window.__yes};window.__said=[];const f=say;say=(t)=>{__said.push(t);f(t)};
 window.mk2=(id,name,vals,o={})=>{const d={id,name,ongattserverdisconnected:null,n:0};const u=(x)=>'0000'+x+'-0000-1000-8000-00805f9b34fb';
  d.ch=Object.entries(vals).map(([k,v])=>({uuid:u(k),properties:{read:true,notify:true},fs:[],addEventListener(_,f){this.fs.push(f)},async startNotifications(){},async readValue(){return new DataView(Uint8Array.from([].concat(v)).buffer)}}));
  d.push=(k,v)=>{for(const f of d.ch.find(c=>c.uuid===u(k)).fs)f({target:{value:new DataView(Uint8Array.from([v]).buffer)}})};
  d.gatt={connected:false,async connect(){d.n++;if(d.n<=(o.falha||0))throw new Error('código 133');this.connected=true;return this},disconnect(){const w=this.connected;this.connected=false;if(w&&d.ongattserverdisconnected)setTimeout(d.ongattserverdisconnected,0)},async getPrimaryServices(){return [{uuid:u('180f'),getCharacteristics:async()=>d.ch}]}};return d};
 window.tryDev=(d)=>{Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{requestDevice:async()=>d,getDevices:async()=>[]}});return searchPanel()};
 write('scooters-painel-ok',null);O.m=O.e=0;setBase(90);}""")
S=lambda:g.evaluate("[$('status').textContent,charge().mode,Math.round(charge().left),$('i-bat').textContent,$('connect-t').textContent]")
def go2(js):
    g.evaluate("()=>{window.__d="+js+";window.__p=tryDev(__d)}"); g.w(16)
go2("mk2('AA','FP 100-APP',{'2a19':0})"); ok('aparelho com 0% não vira painel',S()[1:3]==['manual',90] and S()[0]=='Desconectado',(S(),g.evaluate("__said.at(-1)")))
g.evaluate("__yes=false"); go2("mk2('BB','REDMI Buds',{'2a19':80})"); ok('fone recusado',S()[1:3]==['manual',90],(S(),g.evaluate("__conf.at(-1)")))
g.evaluate("__yes=true"); go2("mk2('CC','Minha Scooter',{'2a19':63},{falha:2})"); ok('painel de verdade, mesmo falhando 2 vezes',S()[:3]==['Conectado: Minha Scooter','auto',63],S())
g.evaluate("__d.push('2a19',61)"); ok('acompanha',S()[2]==61); g.evaluate("__d.push('2a19',0)"); ok('0% do nada é ignorado',S()[2]==61,S()); g.evaluate("O.m+=2000;O.e+=2000;__d.push('2a19',58)"); ok('58',S()[2]==58)
g.evaluate("__d.gatt.connect=async()=>{throw new Error('código 8')};__d.gatt.disconnect()"); g.w(2); s=S(); ok('caiu a conexão: segue de 58',s[1:3]==['manual',58],s); g.w(14); ok('continua 58',S()[1:3]==['manual',58],S())
g.evaluate("O.m+=1000;O.e+=1000;paintTrip()"); ok('e desce pela conta do GPS',S()[2]<58 and S()[2]>50,S())
go2("mk2('CC','Minha Scooter',{'2a19':55})"); ok('reconecta sem perguntar',S()[:3]==['Conectado: Minha Scooter','auto',55] and g.evaluate("__conf.length")==2,S())
g.evaluate("openBatt()"); g.evaluate("setDraft(90,true)"); g.click('#b-save'); g.w(); ok('o que a pessoa informa vale',S()[1:3]==['manual',90],(S(),g.evaluate("__said.at(-1)")))
g.evaluate("$('disconnect').onclick()"); g.w(2); ok('desligar mantém 90',S()[1:3]==['manual',90],S()); print(g.evaluate("[calib.length,Math.round(reach(100,usage()))]"))
print(g.errs,'falhas',bad)
