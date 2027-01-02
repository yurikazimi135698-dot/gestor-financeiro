import base64,re
h=open('index.html').read();core=open('core.js').read()+open('extrato.js').read().replace("if (typeof module","if (typeof module");app=open('app.js').read();loc=open('local-final.js').read();import sys,json,hashlib,datetime
V=sys.argv[1] if len(sys.argv)>1 else open('versao.txt').read().strip();NOV=sys.argv[2] if len(sys.argv)>2 else ''
f=base64.b64encode(open('urbanist-latin-wght-normal.woff2','rb').read()).decode()
def r(s,a,b):
    assert a in s,a
    return s.replace(a,b,1)
h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h)
h=r(h,'<meta charset="utf-8">','<meta charset="utf-8">\n<meta name="gestor-financeiro" content="'+V+'">')
h=re.sub(r'<link rel="stylesheet"[^>]*>\n','',h)
h=r(h,'<style>','<style>\n@font-face{font-family:Urbanist;font-weight:100 900;src:url(data:font/woff2;base64,'+f+') format("woff2")}')
h=r(h,'</header>','</header>',)
h=r(h,'<main id="main">','<div id="porta"></div>\n<div id="upd"></div>\n<main id="main">')
h=r(h,'</main>\n</div>','''</main>
<style>.fechado main,.fechado footer,.fechado nav,.fechado .sync,.fechado #csv,.fechado #note,.fechado #upd{display:none!important}#upd:not(:empty){background:var(--card);border:2px solid var(--v);border-radius:18px;padding:10px 10px 10px 16px;margin-bottom:20px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}footer .fim{display:flex;gap:10px;align-items:center;flex-wrap:wrap;flex:1 1 100%}footer .fim span{flex:1 1 200px}footer{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:26px;padding-top:18px;border-top:1px solid var(--line);font-size:15px;color:var(--sub)}footer p{flex:1 1 300px}footer .btn{color:var(--ink)}.ava{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;font-style:normal;font-weight:700;font-size:16px;flex:none}.ava.g{width:84px;height:84px;font-size:36px}.ava.nv{background:transparent;border:2px dashed #b3abf3;color:var(--v)}#eu{display:flex;align-items:center;gap:9px;height:46px;padding:0 15px 0 6px;border-radius:23px;background:var(--card);border:1px solid var(--line);font-weight:700;font-size:15px;max-width:190px}#eu span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#eu:hover{border-color:var(--v2)}.fechado #eu{display:none}@media(max-width:1290px){#eu span{display:none}#eu{padding:0 5px}}.login{max-width:720px;margin:6vh auto 9vh;text-align:center;display:grid;gap:26px;justify-items:center;animation:sobe .5s cubic-bezier(.2,.8,.2,1)}.login h1{font-size:34px}.us{display:flex;flex-wrap:wrap;justify-content:center;gap:16px}.us button{width:156px;padding:24px 12px 18px;border-radius:26px;background:var(--card);border:1px solid var(--line);display:grid;justify-items:center;gap:14px;transition:transform .2s,box-shadow .2s,border-color .2s}.us button:hover{transform:translateY(-5px);border-color:var(--v2);box-shadow:0 16px 34px rgba(70,56,170,.16)}.us b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px}.login form{width:min(400px,100%);background:var(--card);border:1px solid var(--line);border-radius:28px;padding:28px;text-align:left}.login form .ava{justify-self:center}.login form h1{text-align:center;font-size:28px;overflow-wrap:anywhere}.login .btn{justify-content:center}#perr{color:var(--red);font-weight:700;font-size:15px}.login #perr:empty{display:none}.login .junta small{display:block;font-weight:500;color:var(--sub);font-size:14px}.login .btn.g{color:var(--ink);background:transparent}#dlgu{width:min(480px,calc(100vw - 20px))}#dlgu .ic{font-size:24px}footer label:focus-within{outline:3px solid var(--v2);outline-offset:2px}footer input{position:absolute;opacity:0;width:1px;height:1px}</style>
<footer><p id="onde" role="status"></p><button class="btn" id="tp">Trocar pasta</button><button class="btn" id="bk">Baixar backup</button><label class="btn" style="cursor:pointer">Restaurar backup<input type="file" id="rs" accept=".json,application/json"></label><div class="fim"><span id="ver"></span><button class="btn" id="volta" hidden></button></div></footer></footer>
</div>''')
app=r(app,"'Falha ao salvar.'","'Falha ao gravar no arquivo. Alteração mantida neste navegador.'")
a=app.index("  const t = setTimeout(() => { if (!live");b=app.index("\n",a)
app=app[:a]+"  const t = 0;"+app[b:]
h=r(h,'<script src="core.js"></script>\n<script src="extrato.js"></script>\n<script src="app.js"></script>','<script>\n'+core+'</script>\n<script>\n'+loc+'</script>\n<script>\n'+app+'</script>')
import os
out=sys.argv[3] if len(sys.argv)>3 else '.'
os.makedirs(out,exist_ok=True)
open(out+'/gestor.html','w',newline='').write(h)
open(out+'/versao.txt','w',newline='').write(V+' '+hashlib.sha256(h.encode()).hexdigest()+'\n')
