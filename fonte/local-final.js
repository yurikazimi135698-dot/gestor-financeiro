// Versão independente: a fonte dos dados é dados-gestor.json, em uma pasta do computador.
// Cada usuário tem a própria pasta em usuarios/<id>, com dados, backups e extratos. A lista fica em usuarios.json.
// O navegador guarda só uma cópia, usada se a gravação no arquivo falhar.
{
const K = 'gestor-financeiro:', COLS = ['lancamentos', 'emprestimos', 'ajustes'], ARQ = 'dados-gestor.json', ouve = {}, el = id => document.getElementById(id);
const ls = { get: k => { try { return localStorage.getItem(K + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(K + k, v); } catch {} } };
// `raiz`: pasta do gestor; `pasta`: pasta do usuário que entrou; `pre`: prefixo da cópia deste usuário no navegador
let raiz = null, usuario = null, lista = [], pre = '', dados = null, pasta = null, visto = 0, hojeCopia = '', soNavegador = false, solta, fila = null, denovo = false;
const pronto = new Promise(r => solta = r);
const obj = x => x && typeof x === 'object' && !Array.isArray(x);
const valido = o => obj(o) && o.app === 'gestor-financeiro' && COLS.every(c => obj(o[c]) || (c === 'ajustes' && !o[c]));
const completa = o => ({ ...o, ajustes: obj(o.ajustes) ? o.ajustes : {} });
const vazio = o => COLS.every(c => !Object.keys(o[c] || {}).length);
const corpo = o => JSON.stringify(COLS.map(c => o[c] || {}));
const local = () => { const o = { app: 'gestor-financeiro', versao: 1 }; for (const c of COLS) { try { o[c] = JSON.parse(ls.get(pre + c)); } catch {} if (!obj(o[c])) o[c] = {}; } return o; };
const espelha = () => COLS.forEach(c => ls.set(pre + c, JSON.stringify(dados[c])));
const emite = c => ouve[c]?.({ docs: Object.entries(dados[c]).map(([id, d]) => ({ id, data: () => d })), metadata: { fromCache: false } });
const texto = o => JSON.stringify({ app: 'gestor-financeiro', versao: 1, salvoEm: new Date().toISOString(), lancamentos: o.lancamentos, emprestimos: o.emprestimos, ajustes: o.ajustes || {} }, null, 1);
const carimbo = () => hojeStr() + '-' + new Date().toTimeString().slice(0, 8).replace(/:/g, '');

/* lembra a pasta escolhida */
const idb = (modo, f) => new Promise((ok, erro) => { const q = indexedDB.open('gestor-financeiro', 1); q.onupgradeneeded = () => q.result.createObjectStore('h'); q.onerror = () => erro(q.error); q.onsuccess = () => { const t = q.result.transaction('h', modo), r = f(t.objectStore('h')); t.oncomplete = () => { q.result.close(); ok(r.result); }; t.onerror = () => erro(t.error); }; });

async function escreve(dir, nome, txt) { const h = await dir.getFileHandle(nome, { create: true }), w = await h.createWritable(); try { await w.write(txt); await w.close(); } catch (e) { await w.abort?.().catch(() => {}); throw e; } return h; }
async function leArq() { let h; try { h = await pasta.getFileHandle(ARQ); } catch (e) { if (e.name === 'NotFoundError') return null; throw e; } const f = await h.getFile(), txt = await f.text(); let o = null; try { o = JSON.parse(txt); } catch {} return { txt, quando: f.lastModified, o: valido(o) ? completa(o) : null }; }
const copia = async (nome, txt) => escreve(await pasta.getDirectoryHandle('backups', { create: true }), nome, txt);

async function gravaJa() {
  const a = await leArq();
  // alguém mudou o arquivo por fora (outro computador, por exemplo): guarda essa versão antes de gravar
  if (a && a.quando !== visto && !(a.o && corpo(a.o) === corpo(dados))) await copia(`conflito-${carimbo()}.json`, a.txt);
  // primeira gravação do dia: guarda como estava antes
  else if (a && hojeCopia !== hojeStr()) { const n = `backup-${hojeStr()}.json`, b = await pasta.getDirectoryHandle('backups', { create: true }); let tem = true; try { await b.getFileHandle(n); } catch { tem = false; } if (!tem) await copia(n, a.txt); }
  hojeCopia = hojeStr();
  const enviado = corpo(dados), h = await escreve(pasta, ARQ, texto(dados)); visto = (await h.getFile()).lastModified;
  if (corpo(dados) === enviado) ls.set(pre + 'pendente', '');
  rodape(true);
}
// uma gravação por vez; mudanças feitas no meio entram na seguinte
function grava() {
  ls.set(pre + 'pendente', '1'); espelha(); if (soNavegador) return Promise.resolve();
  if (fila) { denovo = true; return fila; }
  return fila = (async () => { try { do { denovo = false; await gravaJa(); } while (denovo); } catch (e) { rodape(false); if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') setTimeout(() => e.name === 'NotFoundError' ? porta('sumiu') : telaLogin(), 50); throw e; } finally { fila = null; } })();
}
const db = {
  doc: p => { const [c, id] = p.split('/'); return { set: d => { dados[c][id] = d; return grava(); }, delete: () => { delete dados[c][id]; return grava(); } }; },
  collection: c => ({ limit: () => ({ onSnapshot: f => { ouve[c] = f; emite(c); } }) }),
};
const baixa = (nome, txt, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
window.claude = { use: async n => n === 'db' ? pronto.then(() => db) : n === 'downloads' ? { save: async x => baixa(x.filename, x.data, 'text/csv;charset=utf-8') } : null };

function rodape(ok) {
  el('onde').textContent = soNavegador ? 'Dados gravados somente neste navegador' : ok ? `Pasta ${raiz.name} · ${usuario.nome} · gravado às ${new Date().toTimeString().slice(0, 5)}` : `Falha ao gravar na pasta ${raiz.name}. Alterações mantidas neste navegador até a próxima gravação.`;
  el('onde').style.color = ok && !soNavegador ? '' : 'var(--red)';
}

/* carrega a pasta: o arquivo manda, a não ser que haja mudança que não chegou nele */
async function carrega() {
  const a = await leArq(), l = dados || local();
  if (a && !a.o) { const e = new Error('ilegivel'); e.name = 'Ilegivel'; throw e; }
  if (a) {
    visto = a.quando;
    if (ls.get(pre + 'pendente') && corpo(a.o) !== corpo(l) && !vazio(l)) { await copia(`conflito-${carimbo()}.json`, a.txt); dados = l; await gravaJa(); }
    else { dados = { ...a.o }; ls.set(pre + 'pendente', ''); }
  } else { dados = l; await gravaJa(); }
  espelha(); rodape(true); abre();
}
function abre() { document.body.classList.remove('fechado'); el('porta').innerHTML = ''; chip(); solta(); COLS.forEach(emite); mostraVersao(); if (pasta) { procura(); novidade(); leBancos(); } }

const TXT = {
  nova: ['Pasta dos dados', '', 'Escolher pasta', ''],
  abrir: ['Gestor financeiro', '', 'Abrir', 'Escolher outra pasta'],
  sumiu: ['Pasta não encontrada', 'Selecione a pasta com o arquivo ' + ARQ, 'Escolher pasta', ''],
  sem: ['Navegador sem suporte', 'Gravação em pasta disponível no Chrome e no Edge', '', 'Usar somente neste navegador'],
};
function porta(t, erro = '') {
  const [h, p, b, s] = TXT[t]; document.body.classList.add('fechado');
  el('porta').innerHTML = `<section class="start" style="grid-template-columns:1fr"><div><h1>${h}</h1>${p ? `<p>${p}</p>` : '<p></p>'}<div class="row wrap">${b ? `<button class="btn w" id="p1">${b}</button>` : ''}${s ? `<button class="btn g" id="p2">${s}</button>` : ''}</div><p id="perr" role="alert" style="margin-bottom:0;color:#ffc9bf;font-weight:700"></p></div></section>`;
  el('perr').textContent = erro;
  if (b) el('p1').onclick = t === 'abrir' ? reabre : escolhe;
  if (s) el('p2').onclick = t === 'sem' ? () => { soNavegador = true; dados = local(); rodape(true); abre(); } : escolhe;
}
const falha = e => e.name === 'Usuarios' ? `Arquivo ${UARQ} danificado. Nenhuma alteração feita.` : e.name === 'Ilegivel' ? `Arquivo ${ARQ} danificado. Nenhuma alteração feita. Cópias disponíveis na pasta "backups".` : e.name === 'NotAllowedError' ? 'Permissão de gravação negada.' : 'Pasta indisponível para gravação. Selecione outra pasta.';
async function escolhe() {
  let d; try { d = await showDirectoryPicker({ id: 'gestor', mode: 'readwrite', startIn: 'documents' }); } catch (e) { if (e.name !== 'AbortError' && el('perr')) el('perr').textContent = falha(e); return; }
  try {
    if (await d.requestPermission({ mode: 'readwrite' }) !== 'granted') throw Object.assign(new Error(), { name: 'NotAllowedError' });
    if (fila) await fila.catch(() => {}); await idb('readwrite', s => s.put(d, 'pasta')).catch(() => {});
    if (usuario) { sai(); return; } raiz = d; await entra();
  } catch (e) { const m = falha(e); if (el('perr')) el('perr').textContent = m; else alert(m); }
}
async function permite() { if (await raiz.queryPermission({ mode: 'readwrite' }) !== 'granted' && await raiz.requestPermission({ mode: 'readwrite' }) !== 'granted') throw Object.assign(new Error(), { name: 'NotAllowedError' }); }
async function reabre() { try { await permite(); await entra(); } catch (e) { e.name === 'NotFoundError' ? porta('sumiu') : el('perr').textContent = falha(e); } }

/* ---------- usuários ---------- */
const UARQ = 'usuarios.json', CORU = ['#5b4be6', '#0c7a8e', '#c2487f', '#b0560f', '#2d8a62', '#3b3f5c'], ss = { get: k => { try { return sessionStorage.getItem(K + k); } catch { return null; } }, set: (k, v) => { try { v ? sessionStorage.setItem(K + k, v) : sessionStorage.removeItem(K + k); } catch {} } };
const idOk = x => /^u-[a-z0-9-]{1,40}$/.test(x), limpo = x => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, 30), seg = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const guardaLista = () => ls.set('usuarios', JSON.stringify(lista.map(u => ({ id: u.id, nome: u.nome, cor: u.cor, senha: !!u.senha }))));
async function leUsuarios() {
  let txt = null; try { txt = await (await (await raiz.getFileHandle(UARQ)).getFile()).text(); } catch (e) { if (e.name !== 'NotFoundError') throw e; }
  let l = null; if (txt != null) { try { l = JSON.parse(txt).usuarios; } catch {} if (!Array.isArray(l)) { const e = new Error('usuarios'); e.name = 'Usuarios'; throw e; } }
  else { l = []; try { for await (const [n, h] of (await raiz.getDirectoryHandle('usuarios')).entries()) if (h.kind === 'directory' && idOk(n)) l.push({ id: n, nome: n.slice(2) }); } catch (e) { if (e.name !== 'NotFoundError') throw e; } }
  lista = l.filter(u => obj(u) && idOk(u.id) && !u.excluido).map((u, i) => ({ ...u, nome: limpo(u.nome) || u.id.slice(2), cor: CORU.includes(u.cor) ? u.cor : CORU[i % 6] })); guardaLista(); return lista;
}
// sempre relê antes de gravar, para não apagar quem foi criado em outra aba
async function mudaUsuarios(f) { await leUsuarios(); const l = f([...lista]); await escreve(raiz, UARQ, JSON.stringify({ app: 'gestor-financeiro', versao: 1, usuarios: l }, null, 1)); await leUsuarios(); }
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function resumo(senha, sal, n) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha.normalize('NFC')), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: n }, k, 256)); }
async function novaSenha(x) { if (!x) return {}; const sal = hex(crypto.getRandomValues(new Uint8Array(16))), n = 210000; return { senha: { sal, n, r: await resumo(x, sal, n) } }; }
const confereSenha = async (u, x) => !u.senha || await resumo(x, u.senha.sal, u.senha.n) === u.senha.r;
// dados de antes de existirem usuários: o arquivo na raiz ou o que ficou só no navegador
async function antigos() {
  const p0 = pasta; let a = null; pasta = raiz; try { a = await leArq(); } finally { pasta = p0; }
  if (a && !a.o) { const e = new Error('ilegivel'); e.name = 'Ilegivel'; throw e; }
  const l = local(); if (!vazio(l) && (!a || ls.get('pendente'))) return { o: l, txt: a?.txt }; return a && !vazio(a.o) ? a : null;
}
async function cria(nome, senha, leg) {
  const base = 'u-' + (nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'usuario'), dir = await raiz.getDirectoryHandle('usuarios', { create: true });
  let id = base; for (let k = 2; ; k++) { let tem = true; try { await dir.getDirectoryHandle(id); } catch (e) { if (e.name !== 'NotFoundError') throw e; tem = false; } if (!tem) break; id = base + '-' + k; }
  const u = { id, nome, cor: CORU[lista.length % 6], criado: hojeStr(), ...await novaSenha(senha), ...(leg ? { legado: true } : {}) }, d = await dir.getDirectoryHandle(id, { create: true });
  if (leg) {
    const h = await escreve(d, ARQ, texto(leg.o)), lido = JSON.parse(await (await h.getFile()).text()); if (corpo(lido) !== corpo(leg.o)) throw new Error('copia');
    try { const t = await (await (await (await raiz.getDirectoryHandle('extratos')).getFileHandle('bancos.json')).getFile()).text(); await escreve(await d.getDirectoryHandle('extratos', { create: true }), 'bancos.json', t); } catch (e) { if (e.name !== 'NotFoundError') throw e; }
  }
  await mudaUsuarios(l => [...l.filter(x => x.id !== id), u]);
  if (leg) {
    // o arquivo antigo sai da raiz só depois de copiado e conferido, e fica guardado em backups
    if (leg.txt) try { const t = leg.txt, b = await escreve(await raiz.getDirectoryHandle('backups', { create: true }), `antes-dos-usuarios-${carimbo()}.json`, t); if (await (await b.getFile()).text() === t) { await raiz.removeEntry(ARQ); await (await raiz.getDirectoryHandle('extratos')).removeEntry('bancos.json'); } } catch {}
    for (const c of [...COLS, 'pendente']) try { localStorage.removeItem(K + c); } catch {}
  }
  return u;
}
async function entra() {
  await leUsuarios(); if (!lista.length) return telaNovo(await antigos());
  const u = lista.find(x => x.id === ss.get('usuario')) || (lista.length === 1 && !lista[0].senha && !ss.get('saiu') ? lista[0] : null);
  return u ? abreUsuario(u) : telaLogin();
}
let aberto = '';
async function abreUsuario(u) {
  // trocar de usuário sempre recarrega a página: nada de um fica na memória do outro
  if (aberto && aberto !== u.id) { ss.set('usuario', u.id); ss.set('saiu', ''); location.reload(); return; }
  usuario = u; pre = 'u:' + u.id + ':'; dados = null; visto = 0; hojeCopia = '';
  pasta = await (await raiz.getDirectoryHandle('usuarios', { create: true })).getDirectoryHandle(u.id, { create: true });
  try { await carrega(); } catch (e) { usuario = pasta = null; pre = ''; throw e; } aberto = u.id; ss.set('usuario', u.id); ss.set('saiu', ''); document.title = `Gestor financeiro · ${u.nome}`;
}
async function sai() { if (fila) await fila.catch(() => {}); ss.set('usuario', ''); ss.set('saiu', '1'); location.reload(); }
const ava = (u, t = '') => `<i class="ava ${t}" style="background:${seg(u.cor)}">${seg([...u.nome][0].toUpperCase())}</i>`, erroU = m => { if (el('perr')) el('perr').textContent = m; };
const caixa = h => { document.body.classList.add('fechado'); el('porta').innerHTML = `<section class="login">${h}</section>`; };
function telaLogin(id) {
  if (!lista.length) try { lista = JSON.parse(ls.get('usuarios')) || []; } catch {} if (!lista.length) return porta('abrir');
  const s = lista.find(u => u.id === id);
  caixa(s ? `<form novalidate>${ava(s, 'g')}<h1>${seg(s.nome)}</h1><label>Senha<input class="fld" type="password" id="us" autocomplete="current-password"></label><p id="perr" role="alert"></p><button class="btn p">Entrar</button><button type="button" class="btn" id="uv">Voltar</button></form>`
    : `<h1>Entrar</h1><div class="us">${lista.map(u => `<button data-u="${seg(u.id)}">${ava(u, 'g')}<b>${seg(u.nome)}</b></button>`).join('')}<button id="un"><i class="ava g nv">+</i><b>Novo usuário</b></button></div><p id="perr" role="alert"></p><button class="btn g" id="up">Escolher outra pasta</button>`);
  if (s) {
    el('us').focus(); el('uv').onclick = () => telaLogin(); let indo = false;
    el('porta').querySelector('form').onsubmit = async e => { e.preventDefault(); if (indo) return; indo = true; erroU(''); try { await permite(); await leUsuarios(); const u = lista.find(x => x.id === s.id); if (!u) return telaLogin(); if (!await confereSenha(u, el('us').value)) { await new Promise(k => setTimeout(k, 700)); erroU('Senha incorreta.'); el('us').select(); return; } await abreUsuario(u); } catch (x) { x.name === 'NotFoundError' ? porta('sumiu') : erroU(falha(x)); } finally { indo = false; } };
    return;
  }
  el('porta').querySelector('.us').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; erroU('');
    try { await permite(); await leUsuarios(); if (b.id === 'un') return telaNovo(lista.length ? null : await antigos()); const u = lista.find(x => x.id === b.dataset.u); if (!u) return lista.length ? telaLogin() : telaNovo(await antigos()); if (u.senha) return telaLogin(u.id); await abreUsuario(u); } catch (x) { x.name === 'NotFoundError' ? porta('sumiu') : erroU(falha(x)); }
  };
  el('up').onclick = escolhe;
}
const erroNome = (n, menos) => !n ? 'Informe o nome.' : lista.some(u => u.id !== menos && u.nome.toLowerCase() === n.toLowerCase()) ? 'Nome já cadastrado.' : '', erroSenha = (a, b) => a && a.length < 4 ? 'Senha: mínimo de 4 caracteres.' : a !== b ? 'Senhas diferentes.' : '';
function telaNovo(leg) {
  const q = leg && [[Object.keys(leg.o.lancamentos || {}).length, 'lançamento'], [Object.keys(leg.o.emprestimos || {}).length, 'empréstimo'], [Object.keys(leg.o.ajustes || {}).filter(k => k.startsWith('cartao-')).length, 'cartão']].filter(x => x[0]).map(([n, t]) => `${n} ${n > 1 ? t === 'cartão' ? 'cartões' : t + 's' : t}`).join(', ');
  caixa(`<form novalidate><h1>Novo usuário</h1><label>Nome<input class="fld" id="uo" maxlength="30" autocomplete="off"></label><label>Senha (opcional)<input class="fld" type="password" id="us" autocomplete="new-password"></label><label>Repetir senha<input class="fld" type="password" id="us2" autocomplete="new-password"></label>${leg ? `<label class="junta"><input type="checkbox" id="ul" checked><span>Usar dados existentes<small>${seg(q || 'Configurações')}</small></span></label>` : ''}<p id="perr" role="alert"></p><button class="btn p">Criar usuário</button>${lista.length ? '<button type="button" class="btn" id="uv">Voltar</button>' : ''}</form>`);
  el('uo').focus(); if (el('uv')) el('uv').onclick = () => telaLogin(); let indo = false;
  el('porta').querySelector('form').onsubmit = async e => {
    e.preventDefault(); if (indo) return; const n = limpo(el('uo').value), a = el('us').value, m = erroNome(n) || erroSenha(a, el('us2').value); erroU(m); if (m) return; indo = true;
    try { await permite(); await leUsuarios(); const d = erroNome(n); if (d) return erroU(d); const u = await cria(n, a, leg && el('ul').checked ? leg : null); await abreUsuario(lista.find(x => x.id === u.id)); } catch (x) { erroU(falha(x)); } finally { indo = false; }
  };
}
// botão do usuário no topo
function chip() {
  if (!usuario) return; let b = el('eu'); if (!b) { b = document.createElement('button'); b.id = 'eu'; b.onclick = telaConta; document.querySelector('header').append(b); }
  b.innerHTML = ava(usuario); b.title = usuario.nome; b.setAttribute('aria-label', `Usuário ${usuario.nome}`);
}
function telaConta() {
  let d = el('dlgu'); if (!d) { d = document.createElement('dialog'); d.id = 'dlgu'; d.setAttribute('aria-label', 'Usuário'); document.body.append(d); } const u = lista.find(x => x.id === usuario.id) || usuario;
  d.innerHTML = `<form novalidate><div class="hd"><h2>Usuário</h2><button type="button" class="ic" id="dx" aria-label="Fechar">×</button></div><div class="c2"><button type="button" class="btn" id="dt2">Trocar usuário</button><button type="button" class="btn" id="db">Conectar bancos</button></div><label>Nome<input class="fld" id="dn" maxlength="30" autocomplete="off" value="${seg(u.nome)}"></label>${u.senha ? '<label>Senha atual<input class="fld" type="password" id="d0" autocomplete="current-password"></label>' : ''}<div class="c2"><label>Nova senha<input class="fld" type="password" id="d1" autocomplete="new-password"></label><label>Repetir senha<input class="fld" type="password" id="d2" autocomplete="new-password"></label></div>${u.senha ? '<label class="junta"><input type="checkbox" id="dr"><span>Remover senha</span></label>' : ''}<p class="est warn2" id="de" role="alert"></p><div class="ft"><button type="button" class="btn" id="dd">Excluir usuário</button><button class="btn p">Salvar</button></div></form>`;
  if (!d.open) d.showModal(); const er = m => el('de').textContent = m, atual = async () => !u.senha || await confereSenha(u, el('d0').value); el('dx').onclick = () => d.close(); el('dt2').onclick = sai; el('db').onclick = () => { d.close(); telaBancos(); };
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const n = limpo(el('dn').value), a = el('d1').value, tira = el('dr')?.checked, m = erroNome(n, u.id) || erroSenha(a, el('d2').value); er(m); if (m) return;
    try { if ((a || tira) && !await atual()) return er('Senha atual incorreta.'); const sn = a ? await novaSenha(a) : tira ? { senha: undefined } : {}; await mudaUsuarios(l => l.map(x => x.id === u.id ? { ...x, nome: n, ...sn } : x)); usuario = lista.find(x => x.id === u.id); chip(); rodape(true); document.title = `Gestor financeiro · ${n}`; d.close(); } catch (x) { er(falha(x)); }
  };
  el('dd').onclick = async () => { try { if (!await atual()) return er('Senha atual incorreta.'); if (!confirm(`Excluir o usuário ${u.nome}? Os arquivos ficam guardados em usuarios\\${u.id}.`)) return; await mudaUsuarios(l => l.filter(x => x.id !== u.id)); sai(); } catch (x) { er(falha(x)); } };
}
// outra aba ou outro computador (pasta sincronizada) gravou: relê ao voltar para a página
// movimentações trazidas pelo "Sincronizar Bancos.bat"
let bancoVisto = 0;
async function leBancos() { try { const f = await (await (await pasta.getDirectoryHandle('extratos')).getFileHandle('bancos.json')).getFile(); if (f.lastModified === bancoVisto) return; const o = JSON.parse(await f.text()); bancoVisto = f.lastModified; if (o?.formato === 1) dispatchEvent(new CustomEvent('bancos', { detail: o })); } catch {} }
addEventListener('focus', () => { if (pasta && dados && !document.body.classList.contains('fechado')) leBancos(); });
addEventListener('focus', async () => { if (!pasta || !dados || fila || ls.get(pre + 'pendente') || document.body.classList.contains('fechado')) return; try { const a = await leArq(); if (a?.o && a.quando !== visto && !fila) { visto = a.quando; dados = { ...a.o }; espelha(); COLS.forEach(emite); } } catch {} });
addEventListener('beforeunload', e => { if (fila) e.preventDefault(); });

el('tp').onclick = () => typeof showDirectoryPicker === 'function' ? escolhe() : alert('Gravação em pasta disponível no Chrome e no Edge.');
el('bk').onclick = () => dados && baixa('backup-gestor-' + (usuario ? usuario.id.slice(2) + '-' : '') + hojeStr() + '.json', texto(dados), 'application/json');
el('rs').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || !dados) return;
  let o; try { o = JSON.parse(await f.text()); } catch {}
  if (!valido(o)) return alert('Arquivo de backup inválido.');
  if (!vazio(dados) && !confirm('Substituir os dados atuais pelos do backup?')) return;
  try { if (pasta && !vazio(dados)) await copia(`antes-de-restaurar-${carimbo()}.json`, texto(dados)); for (const c of COLS) dados[c] = o[c] || {}; await grava(); COLS.forEach(emite); } catch { alert('Falha ao restaurar o backup.'); }
};

/* ---------- versão ----------
   o botão Atualizar baixa a versão nova do GitHub, confere o sha256 e troca o programa na pasta. O "Atualizar Gestor.bat" faz o mesmo por fora. */
const REPO = 'https://api.github.com/repos/yurikazimi135698-dot/gestor-financeiro/contents/', doRepo = async n => { const r = await fetch(REPO + n, { headers: { Accept: 'application/vnd.github.raw+json' }, cache: 'no-store', credentials: 'omit' }); if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? 'limite de consultas do GitHub, nova tentativa em 1 hora' : 'GitHub indisponível'); return r.text(); };
const VERSAO = document.querySelector('meta[name=gestor-financeiro]').content;
const maisNova = (a, b) => { const p = String(a).split('.').map(Number), q = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) > (q[i] || 0); return false; };
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const versaoDe = h => h.match(/<meta name="gestor-financeiro" content="(\d+\.\d+\.\d+)">/)?.[1];
const seguro = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const aviso = (msg, bts = []) => { el('upd').innerHTML = msg ? `<span class="sp">${seguro(msg)}</span>` + bts.map((b, i) => `<button class="btn ${i ? '' : 'p'}" id="u${i}">${seguro(b[0])}</button>`).join('') : ''; bts.forEach((b, i) => el('u' + i).onclick = b[1]); };
async function troca(html, versao, linha = versao + '\n') {
  if (fila) await fila;
  await copia(`antes-da-versao-${versao}-${carimbo()}.json`, texto(dados));
  const meu = decodeURIComponent(location.pathname.split('/').pop()); let nome = 'Gestor Financeiro.html', velho = null;
  for (const n of [meu, nome]) { try { const t = await (await (await raiz.getFileHandle(n)).getFile()).text(); if (versaoDe(t)) { nome = n; velho = t; break; } } catch {} }
  if (velho) await escreve(await raiz.getDirectoryHandle('versoes-anteriores', { create: true }), `Gestor Financeiro ${versaoDe(velho)}.html`, velho);
  const h = await escreve(raiz, nome, html);
  if (await sha(await (await h.getFile()).text()) !== await sha(html)) { if (velho) await escreve(raiz, nome, velho); throw new Error('gravação não concluída, versão atual mantida'); }
  await escreve(raiz, 'versao.txt', linha);
  ls.set('atualizada', versao); location.reload();
}
function procura() {
  const antes = ls.get(pre + 'versao'), voltou = ls.get('atualizada'); ls.set(pre + 'versao', VERSAO); if (antes && antes !== VERSAO) copia(`antes-da-versao-${VERSAO}.json`, texto(dados)).catch(() => {}); ls.set('atualizada', '');
  if (voltou && voltou !== VERSAO) aviso(`Versão ${voltou} disponível em ${raiz.name}\\Gestor Financeiro.html`);
  else if (antes && antes !== VERSAO) (aviso(`Versão ${VERSAO} instalada`), setTimeout(() => { if (el('upd').textContent === `Versão ${VERSAO} instalada`) aviso(''); }, 6000));
}
async function anterior() {
  try { const d = await raiz.getDirectoryHandle('versoes-anteriores'); let m = null; for await (const [n, h] of d.entries()) { const v = n.match(/(\d+\.\d+\.\d+)\.html$/)?.[1]; if (v && maisNova(VERSAO, v) && !maisNova('2.0.0', v) && (!m || maisNova(v, m.v))) m = { v, h }; } return m; } catch { return null; }
}
async function mostraVersao() {
  el('ver').textContent = 'Versão ' + VERSAO; const a = raiz && await anterior(); el('volta').hidden = !a; if (!a) return;
  el('volta').textContent = 'Voltar à versão ' + a.v;
  el('volta').onclick = async () => { if (!confirm(`Voltar à versão ${a.v}?`)) return; try { const t = await (await a.h.getFile()).text(); if (versaoDe(t) !== a.v) throw new Error('arquivo danificado'); await troca(t, a.v); } catch (e) { aviso(`Falha ao voltar de versão: ${e.message}.`, [['Fechar', () => aviso('')]]); } };
}
// avisa quando há versão nova no GitHub (só lê o número da versão, não envia nada)
async function novidade() {
  if (!pasta || !dados || el('upd').innerHTML) return;
  try {
    const r = await fetch('https://raw.githubusercontent.com/yurikazimi135698-dot/gestor-financeiro/main/versao.txt', { cache: 'no-store', credentials: 'omit' }), v = r.ok && (await r.text()).match(/^(\d+\.\d+\.\d+) /)?.[1];
    if (v && maisNova(v, VERSAO) && v !== depois) el('bup').classList.add('nova'), aviso(`Versão ${v} disponível`, [['Atualizar', atualiza], ['Depois', () => { depois = v; aviso(''); }]]);
  } catch {}
}
let depois = ''; setInterval(novidade, 3 * 36e5);

// falha de rede do navegador não traz motivo
const motivo = e => e instanceof TypeError ? 'sem conexão' : e.name === 'NotAllowedError' ? 'permissão de gravação negada' : e.message || 'erro desconhecido';
const ocupa = (b, sim) => { b.disabled = sim; b.classList.toggle('gira', sim); };
async function atualiza() {
  const b = el('bup'); if (b.disabled) return; if (!pasta || !dados) return avisa('Atualização disponível no Chrome e no Edge'); ocupa(b, true);
  try {
    const linha = await doRepo('versao.txt'), [, v, h] = linha.match(/^(\d+\.\d+\.\d+) ([0-9a-f]{64})\s*$/) || []; if (!v) throw new Error('resposta inválida do GitHub');
    if (!maisNova(v, VERSAO)) { b.classList.remove('nova'); aviso(''); avisa(`Versão ${VERSAO} · já atualizado`); return; }
    aviso(`Baixando a versão ${v}…`); const html = await doRepo('gestor.html'); if (await sha(html) !== h || versaoDe(html) !== v) throw new Error('arquivo baixado não confere, versão atual mantida');
    // o sincronizador por fora continua opcional: se existir na pasta, acompanha a versão
    try { await raiz.getFileHandle('sincronizar-bancos.ps1'); const [q, t] = await Promise.all([doRepo('versao-bancos.txt'), doRepo('sincronizar-bancos.ps1')]); if (await sha(t) === q.trim()) await escreve(raiz, 'sincronizar-bancos.ps1', t); } catch {}
    await troca(html, v, linha);
  } catch (e) { aviso(''); avisa(`Falha ao atualizar: ${motivo(e)}`); } finally { ocupa(b, false); }
}

/* ---------- bancos ----------
   lê o Pluggy direto do navegador e grava extratos/bancos.json do usuário, no mesmo formato do "Sincronizar Bancos.bat".
   As chaves ficam no navegador, por usuário, cifradas com uma chave que não pode ser exportada. Nunca vão para a pasta nem para o GitHub. */
const PLUGGY = 'https://api.pluggy.ai', idCfg = () => 'bancos:' + raiz.name + ':' + usuario.id, pega = k => idb('readonly', s => s.get(k)), poe = (k, v) => idb('readwrite', s => s.put(v, k));
async function cofre() { let k = await pega('cofre'); if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await poe('cofre', k); } return k; }
async function leChaves() { try { const c = await pega(idCfg()); return c ? JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: c.iv }, await cofre(), c.d))) : null; } catch { return null; } }
async function gravaChaves(o) { const iv = crypto.getRandomValues(new Uint8Array(12)); await poe(idCfg(), { iv, d: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cofre(), new TextEncoder().encode(JSON.stringify(o))) }); }
async function chama(caminho, chave, corpo) {
  for (let t = 0; ; t++) {
    const r = await fetch(PLUGGY + caminho, { method: corpo ? 'POST' : 'GET', headers: { Accept: 'application/json', ...(chave ? { 'X-API-KEY': chave } : {}), ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, ...(corpo ? { body: JSON.stringify(corpo) } : {}), cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(60000) });
    if (r.ok) return r.json(); if ((r.status === 429 || r.status >= 500) && t < 2) { await new Promise(k => setTimeout(k, 1500 * (t + 1))); continue; }
    throw Object.assign(new Error(`Pluggy respondeu ${r.status}`), { status: r.status });
  }
}
async function autentica(c) { try { return (await chama('/auth', '', { clientId: c.id, clientSecret: c.segredo })).apiKey; } catch (e) { if ([400, 401, 403].includes(e.status)) { const x = new Error('chaves recusadas pelo Pluggy'); x.name = 'Chaves'; throw x; } throw e; } }
// horário de Brasília; data pura (meia-noite em UTC) fica como está
const brt = d => new Date(Date.parse(d) - 3 * 36e5).toISOString(), diaP = d => /^\d{4}-\d\d-\d\d$/.test(d) || /T00:00:00(\.0+)?Z$/.test(d) ? d.slice(0, 10) : brt(d).slice(0, 10);
async function leBanco(item, grupo, k, hoje) {
  const q = encodeURIComponent, mesD = (n, dia) => { const [a, m, d] = hoje.split('-').map(Number), x = ymI(hoje) + n; return dia === 1 ? iYm(x) + '-01' : diaEm(x, d); }, soma1 = d => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10), cents = v => Math.round(+(Math.abs(+v) * 100).toFixed(4));
  let nome = 'Banco', quando = '', velho = false;
  try { const x = await chama('/items/' + q(item), k); nome = x.connector?.name || nome; quando = x.lastUpdatedAt ? brt(x.lastUpdatedAt).slice(0, 16) : ''; velho = x.statusDetail?.creditCards?.isUpdated === false; } catch {}
  const out = []; for (const c of (await chama('/accounts?itemId=' + q(item), k)).results || []) {
    const cartao = c.type === 'CREDIT', fat = {}, totais = []; let rot = /pluggy|^Banco$/i.test(nome) && c.name ? String(c.name) : nome; if (cartao) rot += ' (cartao)';
    if (cartao) try { for (const b of (await chama('/bills?accountId=' + q(c.id), k)).results || []) if (b.id && b.dueDate) { const f = fat[b.id] = diaP(b.dueDate).slice(0, 7); if (b.totalAmount != null) totais.push({ f, total: Math.round(+(b.totalAmount * 100).toFixed(4)) }); } } catch {}
    // no cartão, também as parcelas dos próximos 5 anos, um ano por vez
    const de = mesD(-2, 1), trechos = cartao ? [[de, mesD(12)], ...[1, 2, 3, 4].map(a => [soma1(mesD(12 * a)), mesD(12 * a + 12)])] : [[de, hoje]], its = [], vistos = new Set();
    for (const [i, [a, b]] of trechos.entries()) {
      let u = `?accountId=${q(c.id)}&dateFrom=${a}&dateTo=${b}`, achou = 0;
      for (let n = 0; u && n < 40; n++) {
        const r = await chama('/v2/transactions' + u, k);
        for (const t of r.results || []) {
          achou++; if (vistos.has(t.id)) continue; vistos.add(t.id); if (!cartao && t.status === 'PENDING') continue;
          const cc = t.creditCardMetadata, parc = cc && cc.totalInstallments > 1 && cc.installmentNumber >= 1, d = diaP(t.date); if (d > hoje && !parc) continue;
          const v = cents(t.amountInAccountCurrency ?? t.amount), m = { id: String(t.id), data: d, desc: String(t.description ?? ''), valor: t.type === 'CREDIT' ? v : -v };
          if (parc) { m.k = cc.installmentNumber; m.n = cc.totalInstallments; }
          if (cartao) { if (t.status === 'PENDING') m.s = 'A'; else if (t.status === 'POSTED') m.s = 'F'; if (fat[cc?.billId]) m.f = fat[cc.billId]; if (d > hoje) m.fut = 1; }
          its.push(m);
        }
        u = r.next ? String(r.next).replace(/^[^?]*(?=\?)/, '') : '';
      }
      if (i && !achou) break;
    }
    const o = { conta: rot, grupo, tipo: String(c.type), itens: its }, cd = c.creditData || {}; if (quando) o.atualizado = quando;
    if (cartao) {
      if (velho) o.velho = true; const us = c.balance ?? (cd.creditLimit != null && cd.availableCreditLimit != null ? cd.creditLimit - cd.availableCreditLimit : null); if (totais.length) o.faturas = totais; if (us != null) o.usado = Math.round(+(us * 100).toFixed(4));
      if (cd.balanceDueDate) o.vence = +diaP(cd.balanceDueDate).slice(8, 10); if (cd.balanceCloseDate) o.fecha = +diaP(cd.balanceCloseDate).slice(8, 10); if (cd.creditLimit) o.limite = Math.round(cd.creditLimit * 100); o.final = String(c.number || '').match(/\d{4}$/)?.[0];
    }
    out.push(o);
  }
  return out;
}
async function sincroniza(cfg) {
  const b = el('bsi'); if (b.disabled) return; if (!pasta || !dados) return avisa('Sincronização disponível no Chrome e no Edge');
  ocupa(b, true);
  try {
    cfg = cfg?.id ? cfg : await leChaves(); if (!cfg) return void telaBancos();
    const k = await autentica(cfg), hoje = hojeStr(), rs = await Promise.allSettled(cfg.itens.map((i, n) => leBanco(i, n + 1, k, hoje))), contas = [], tem = new Set(), falhas = rs.filter(r => r.status === 'rejected').length;
    // dois cartões com o mesmo nome: o segundo leva o final do número
    for (const c of rs.flatMap(r => r.value || [])) { const { final, ...o } = c; if (final && tem.has(o.conta)) o.conta += ' ' + final; tem.add(o.conta); contas.push(o); }
    if (!contas.length) throw new Error(falhas ? motivo(rs.find(r => r.reason).reason) : 'nenhuma conta encontrada');
    const o = { formato: 1, geradoEm: new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 19), contas }, h = await escreve(await pasta.getDirectoryHandle('extratos', { create: true }), 'bancos.json', JSON.stringify(o)); bancoVisto = (await h.getFile()).lastModified;
    dispatchEvent(new CustomEvent('bancos', { detail: o })); const at = contas.map(c => c.atualizado).filter(Boolean).sort()[0];
    avisa(falhas ? `Sincronizado · ${falhas} banco${falhas > 1 ? 's' : ''} sem resposta` : `Sincronizado${at ? ` · dados do banco de ${at.slice(8, 10)}/${at.slice(5, 7)}, ${at.slice(11, 16)}` : ''}`);
  } catch (e) { if (e.name === 'Chaves') telaBancos('Chaves recusadas pelo Pluggy.'); else avisa(`Falha ao sincronizar: ${motivo(e)}`); } finally { ocupa(b, false); }
}
// traz as chaves que já estão no "Sincronizar Bancos.bat": ele devolve cifrado para uma chave que só existe nesta página
async function importaChaves(vivo) {
  const par = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-1' }, false, ['encrypt', 'decrypt']), j = await crypto.subtle.exportKey('jwk', par.publicKey), some = async n => { try { await pasta.removeEntry(n); } catch {} };
  await some('chaves.tmp.json'); await escreve(pasta, 'pedido-chaves.json', JSON.stringify({ n: j.n, e: j.e }));
  try {
    while (vivo()) {
      let t = null; try { t = JSON.parse(await (await (await pasta.getFileHandle('chaves.tmp.json')).getFile()).text()); } catch {}
      if (t?.fim) { const a = async x => new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, par.privateKey, Uint8Array.from(atob(x), c => c.charCodeAt(0)))); return { id: await a(t.id), segredo: await a(t.segredo), itens: await Promise.all([].concat(t.itens).map(a)) }; }
      await new Promise(k => setTimeout(k, 1200));
    }
    return null;
  } finally { await some('chaves.tmp.json'); await some('pedido-chaves.json'); }
}
async function telaBancos(erro = '') {
  let d = el('dlgb'); if (!d) { d = document.createElement('dialog'); d.id = 'dlgb'; d.setAttribute('aria-label', 'Conectar bancos'); document.body.append(d); }
  let bat = false; try { await raiz.getFileHandle('sincronizar-bancos.ps1'); await (await pasta.getDirectoryHandle('extratos')).getFileHandle('bancos.json'); bat = true; } catch {}
  const tem = await leChaves(); d.innerHTML = `<form novalidate autocomplete="off"><div class="hd"><h2>Conectar bancos</h2><button type="button" class="ic" id="bx" aria-label="Fechar">×</button></div>${bat && !tem ? '<button type="button" class="btn" id="bi">Usar chaves do Sincronizar Bancos.bat</button>' : ''}<label>Client ID<input class="fld" id="b1" autocomplete="off" spellcheck="false"></label><label>Client Secret<input class="fld" type="password" id="b2" autocomplete="new-password"></label><label>itemId de cada banco<textarea class="fld" id="b3" rows="4" spellcheck="false"></textarea></label><p class="est warn2" id="be" role="alert"></p><div class="ft"><a class="btn" href="https://passport.pluggy.ai" target="_blank" rel="noopener noreferrer">Pluggy Passport</a><button class="btn p" id="bk2">Conectar</button></div></form>`;
  if (!d.open) d.showModal(); const er = (m, ok) => { el('be').textContent = m; el('be').className = 'est ' + (ok ? '' : 'warn2'); }; er(erro); let vivo = true; d.onclose = () => { vivo = false; d.innerHTML = ''; }; el('bx').onclick = () => d.close();
  const usa = async c => { el('bk2').disabled = true; er('Conectando…', 1); try { await autentica(c); await gravaChaves(c); d.close(); sincroniza(c); } catch (e) { er(`Falha ao conectar: ${motivo(e)}.`); el('bk2').disabled = false; } };
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const u = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, c = { id: el('b1').value.trim(), segredo: el('b2').value.trim(), itens: [...new Set(el('b3').value.split(/[\s,;]+/).filter(Boolean))] }; if (!u.test(c.id)) return er('Client ID inválido.'); if (!c.segredo) return er('Informe o Client Secret.'); if (!c.itens.length || !c.itens.every(x => u.test(x))) return er('itemId inválido.'); usa(c); };
  if (el('bi')) el('bi').onclick = async () => { el('bi').disabled = true; er('Aguardando Sincronizar Bancos.bat…', 1); try { const c = await importaChaves(() => vivo); if (c && vivo) await usa(c); } catch (e) { if (vivo) { er(`Falha ao importar: ${motivo(e)}.`); el('bi').disabled = false; } } };
}
window.gestor = { sincroniza: () => sincroniza(), bancos: () => telaBancos() };
el('bsi').onclick = () => sincroniza(); el('bup').onclick = atualiza;

(async () => {
  document.body.classList.add('fechado');
  if (typeof showDirectoryPicker !== 'function') return porta('sem');
  try { raiz = await idb('readonly', s => s.get('pasta')); } catch {}
  if (!raiz) return porta('nova');
  try { if (await raiz.queryPermission({ mode: 'readwrite' }) === 'granted') return await entra(); } catch (e) { porta(e.name === 'NotFoundError' ? 'sumiu' : 'abrir', e.name === 'NotFoundError' ? '' : falha(e)); return; }
  telaLogin();
})();
}
