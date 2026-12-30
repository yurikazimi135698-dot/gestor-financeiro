// Versão independente: a fonte dos dados é dados-gestor.json, em uma pasta do computador.
// O navegador guarda só uma cópia, usada se a gravação no arquivo falhar.
{
const K = 'gestor-financeiro:', COLS = ['lancamentos', 'emprestimos', 'ajustes'], ARQ = 'dados-gestor.json', ouve = {}, el = id => document.getElementById(id);
const ls = { get: k => { try { return localStorage.getItem(K + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(K + k, v); } catch {} } };
let dados = null, pasta = null, visto = 0, hojeCopia = '', soNavegador = false, solta, fila = null, denovo = false;
const pronto = new Promise(r => solta = r);
const obj = x => x && typeof x === 'object' && !Array.isArray(x);
const valido = o => obj(o) && o.app === 'gestor-financeiro' && COLS.every(c => obj(o[c]) || (c === 'ajustes' && !o[c]));
const completa = o => ({ ...o, ajustes: obj(o.ajustes) ? o.ajustes : {} });
const vazio = o => COLS.every(c => !Object.keys(o[c] || {}).length);
const corpo = o => JSON.stringify(COLS.map(c => o[c] || {}));
const local = () => { const o = { app: 'gestor-financeiro', versao: 1 }; for (const c of COLS) { try { o[c] = JSON.parse(ls.get(c)); } catch {} if (!obj(o[c])) o[c] = {}; } return o; };
const espelha = () => COLS.forEach(c => ls.set(c, JSON.stringify(dados[c])));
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
  if (corpo(dados) === enviado) ls.set('pendente', '');
  rodape(true);
}
// uma gravação por vez; mudanças feitas no meio entram na seguinte
function grava() {
  ls.set('pendente', '1'); espelha(); if (soNavegador) return Promise.resolve();
  if (fila) { denovo = true; return fila; }
  return fila = (async () => { try { do { denovo = false; await gravaJa(); } while (denovo); } catch (e) { rodape(false); if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') setTimeout(() => porta(e.name === 'NotFoundError' ? 'sumiu' : 'abrir'), 50); throw e; } finally { fila = null; } })();
}
const db = {
  doc: p => { const [c, id] = p.split('/'); return { set: d => { dados[c][id] = d; return grava(); }, delete: () => { delete dados[c][id]; return grava(); } }; },
  collection: c => ({ limit: () => ({ onSnapshot: f => { ouve[c] = f; emite(c); } }) }),
};
const baixa = (nome, txt, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
window.claude = { use: async n => n === 'db' ? pronto.then(() => db) : n === 'downloads' ? { save: async x => baixa(x.filename, x.data, 'text/csv;charset=utf-8') } : null };

function rodape(ok) {
  el('onde').textContent = soNavegador ? 'Atenção: seus dados estão só neste navegador. Baixe backups com frequência.' : ok ? `Tudo salvo no computador: pasta "${pasta.name}", arquivo ${ARQ}. Última gravação às ${new Date().toTimeString().slice(0, 5)}.` : `Não consegui gravar na pasta "${pasta.name}". Suas mudanças estão guardadas neste navegador e vão para o arquivo na próxima gravação.`;
  el('onde').style.color = ok && !soNavegador ? '' : 'var(--red)';
}

/* carrega a pasta: o arquivo manda, a não ser que haja mudança que não chegou nele */
async function carrega(novaPasta) {
  const a = await leArq(), l = dados || local();
  if (a && !a.o) { const e = new Error('ilegivel'); e.name = 'Ilegivel'; throw e; }
  if (a) {
    visto = a.quando;
    const difere = corpo(a.o) !== corpo(l) && !vazio(l);
    if (ls.get('pendente') && difere && !novaPasta) { await copia(`conflito-${carimbo()}.json`, a.txt); visto = a.quando; dados = l; await gravaJa(); }
    else { if (difere && novaPasta) await copia(`deste-navegador-${carimbo()}.json`, texto(l)); dados = { ...a.o }; ls.set('pendente', ''); }
  } else { dados = l; await gravaJa(); }
  espelha(); rodape(true); abre();
}
function abre() { document.body.classList.remove('fechado'); el('porta').innerHTML = ''; solta(); COLS.forEach(emite); mostraVersao(); if (pasta) { procura(); novidade(); leBancos(); } }

const TXT = {
  nova: ['Escolha onde guardar seus dados', 'Crie uma pasta só para o gestor, por exemplo "Meu gestor" dentro de Documentos. Cada lançamento vai direto para um arquivo nela, com uma cópia de segurança por dia de uso.', 'Escolher pasta', ''],
  abrir: ['Abrir seus dados', 'O navegador pede sua permissão para ler e gravar na pasta. Clique no botão e depois em Permitir.', 'Abrir meus dados', 'Escolher outra pasta'],
  sumiu: ['Não encontrei a pasta dos seus dados', 'Ela pode ter sido movida ou renomeada. Escolha a pasta que tem o arquivo ' + ARQ + '.', 'Escolher pasta', ''],
  sem: ['Abra este arquivo no Chrome ou no Edge', 'Este navegador não consegue gravar em uma pasta do computador. No Chrome ou no Edge, seus dados ficam salvos em um arquivo seu.', '', 'Usar só neste navegador'],
};
function porta(t, erro = '') {
  const [h, p, b, s] = TXT[t]; document.body.classList.add('fechado');
  el('porta').innerHTML = `<section class="start" style="grid-template-columns:1fr"><div><h1>${h}</h1><p>${p}</p><div class="row wrap">${b ? `<button class="btn w" id="p1">${b}</button>` : ''}${s ? `<button class="btn g" id="p2">${s}</button>` : ''}</div><p id="perr" role="alert" style="margin-bottom:0;color:#ffc9bf;font-weight:700"></p></div></section>`;
  el('perr').textContent = erro;
  if (b) el('p1').onclick = t === 'abrir' ? reabre : escolhe;
  if (s) el('p2').onclick = t === 'sem' ? () => { soNavegador = true; dados = local(); rodape(true); abre(); } : escolhe;
}
const falha = e => e.name === 'Ilegivel' ? `O arquivo ${ARQ} desta pasta está danificado e não mexi nele. Na pasta "backups" há cópias: escolha a mais recente, copie para a pasta principal e troque o nome para ${ARQ}.` : e.name === 'NotAllowedError' ? 'Sem a permissão não consigo gravar. Clique de novo e escolha Permitir.' : 'Não consegui usar essa pasta. Tente criar uma pasta nova dentro de Documentos.';
async function escolhe() {
  let d; try { d = await showDirectoryPicker({ id: 'gestor', mode: 'readwrite', startIn: 'documents' }); } catch (e) { if (e.name !== 'AbortError' && el('perr')) el('perr').textContent = falha(e); return; }
  const antes = [pasta, visto, hojeCopia];
  try {
    if (await d.requestPermission({ mode: 'readwrite' }) !== 'granted') throw Object.assign(new Error(), { name: 'NotAllowedError' });
    const mesma = pasta && await pasta.isSameEntry(d).catch(() => false); if (fila) await fila.catch(() => {});
    pasta = d; hojeCopia = ''; await carrega(!mesma); idb('readwrite', s => s.put(d, 'pasta')).catch(() => {});
  } catch (e) { [pasta, visto, hojeCopia] = antes; if (el('perr')) el('perr').textContent = falha(e); else alert(falha(e)); }
}
async function reabre() {
  try { if (await pasta.requestPermission({ mode: 'readwrite' }) !== 'granted') throw Object.assign(new Error(), { name: 'NotAllowedError' }); await carrega(); }
  catch (e) { e.name === 'NotFoundError' ? porta('sumiu') : el('perr').textContent = falha(e); }
}
// outra aba ou outro computador (pasta sincronizada) gravou: relê ao voltar para a página
// movimentações trazidas pelo "Sincronizar Bancos.bat"
let bancoVisto = 0;
async function leBancos() { try { const f = await (await (await pasta.getDirectoryHandle('extratos')).getFileHandle('bancos.json')).getFile(); if (f.lastModified === bancoVisto) return; const o = JSON.parse(await f.text()); bancoVisto = f.lastModified; if (o?.formato === 1) dispatchEvent(new CustomEvent('bancos', { detail: o })); } catch {} }
addEventListener('focus', () => { if (pasta && dados && !document.body.classList.contains('fechado')) leBancos(); });
addEventListener('focus', async () => { if (!pasta || !dados || fila || ls.get('pendente') || document.body.classList.contains('fechado')) return; try { const a = await leArq(); if (a?.o && a.quando !== visto && !fila) { visto = a.quando; dados = { ...a.o }; espelha(); COLS.forEach(emite); } } catch {} });
addEventListener('beforeunload', e => { if (fila) e.preventDefault(); });

el('tp').onclick = () => typeof showDirectoryPicker === 'function' ? escolhe() : alert('Abra este arquivo no Chrome ou no Edge para salvar em uma pasta.');
el('bk').onclick = () => dados && baixa('backup-gestor-' + hojeStr() + '.json', texto(dados), 'application/json');
el('rs').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || !dados) return;
  let o; try { o = JSON.parse(await f.text()); } catch {}
  if (!valido(o)) return alert('Este arquivo não é um backup do Gestor financeiro.');
  if (!vazio(dados) && !confirm('Restaurar o backup troca os lançamentos atuais pelos do arquivo. Continuar?')) return;
  try { if (pasta && !vazio(dados)) await copia(`antes-de-restaurar-${carimbo()}.json`, texto(dados)); for (const c of COLS) dados[c] = o[c] || {}; await grava(); COLS.forEach(emite); } catch { alert('Não consegui gravar o backup na pasta.'); }
};

/* ---------- versão ----------
   quem atualiza é o "Atualizar Gestor.bat", que baixa a versão nova do GitHub. Aqui só dá para voltar à anterior. */
const VERSAO = document.querySelector('meta[name=gestor-financeiro]').content;
const maisNova = (a, b) => { const p = String(a).split('.').map(Number), q = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) > (q[i] || 0); return false; };
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const versaoDe = h => h.match(/<meta name="gestor-financeiro" content="(\d+\.\d+\.\d+)">/)?.[1];
const seguro = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const aviso = (msg, bts = []) => { el('upd').innerHTML = msg ? `<span class="sp">${seguro(msg)}</span>` + bts.map((b, i) => `<button class="btn ${i ? '' : 'p'}" id="u${i}">${seguro(b[0])}</button>`).join('') : ''; bts.forEach((b, i) => el('u' + i).onclick = b[1]); };
async function troca(html, versao) {
  if (fila) await fila;
  await copia(`antes-da-versao-${versao}-${carimbo()}.json`, texto(dados));
  const meu = decodeURIComponent(location.pathname.split('/').pop()); let nome = 'Gestor Financeiro.html', velho = null;
  for (const n of [meu, nome]) { try { const t = await (await (await pasta.getFileHandle(n)).getFile()).text(); if (versaoDe(t)) { nome = n; velho = t; break; } } catch {} }
  if (velho) await escreve(await pasta.getDirectoryHandle('versoes-anteriores', { create: true }), `Gestor Financeiro ${versaoDe(velho)}.html`, velho);
  const h = await escreve(pasta, nome, html);
  if (await sha(await (await h.getFile()).text()) !== await sha(html)) { if (velho) await escreve(pasta, nome, velho); throw new Error('a gravação falhou e mantive a versão atual'); }
  await escreve(pasta, 'versao.txt', versao + '\n');
  ls.set('atualizada', versao); location.reload();
}
function procura() {
  const antes = ls.get('versao'), voltou = ls.get('atualizada'); ls.set('versao', VERSAO); ls.set('atualizada', '');
  if (voltou && voltou !== VERSAO) aviso(`A versão ${voltou} está na pasta "${pasta.name}". Feche esta página e abra o arquivo "Gestor Financeiro.html" que está lá.`);
  else if (antes && antes !== VERSAO) aviso(`Você está na versão ${VERSAO}. Seus dados continuam iguais.`, [['Entendi', () => aviso('')]]);
}
async function anterior() {
  try { const d = await pasta.getDirectoryHandle('versoes-anteriores'); let m = null; for await (const [n, h] of d.entries()) { const v = n.match(/(\d+\.\d+\.\d+)\.html$/)?.[1]; if (v && maisNova(VERSAO, v) && (!m || maisNova(v, m.v))) m = { v, h }; } return m; } catch { return null; }
}
async function mostraVersao() {
  el('ver').textContent = 'Versão ' + VERSAO; const a = pasta && await anterior(); el('volta').hidden = !a; if (!a) return;
  el('volta').textContent = 'Voltar à versão ' + a.v;
  el('volta').onclick = async () => { if (!confirm(`Voltar à versão ${a.v}? Seus dados continuam iguais.`)) return; try { const t = await (await a.h.getFile()).text(); if (versaoDe(t) !== a.v) throw new Error('o arquivo da versão anterior está danificado'); await troca(t, a.v); } catch (e) { aviso(`Não consegui voltar: ${e.message}.`, [['Entendi', () => aviso('')]]); } };
}
// avisa quando há versão nova no GitHub (só lê o número da versão, não envia nada)
async function novidade() {
  if (!pasta || !dados || el('upd').innerHTML) return;
  try {
    const r = await fetch('https://raw.githubusercontent.com/yurikazimi135698-dot/gestor-financeiro/main/versao.txt', { cache: 'no-store', credentials: 'omit' }), v = r.ok && (await r.text()).match(/^(\d+\.\d+\.\d+) /)?.[1];
    if (v && maisNova(v, VERSAO) && v !== depois) aviso(`Saiu a versão ${v}. Para atualizar, feche esta página e dê dois cliques em "Atualizar Gestor.bat", na pasta do gestor.`, [['Depois', () => { depois = v; aviso(''); }]]);
  } catch {}
}
let depois = ''; setInterval(novidade, 3 * 36e5);

(async () => {
  document.body.classList.add('fechado');
  if (typeof showDirectoryPicker !== 'function') return porta('sem');
  try { pasta = await idb('readonly', s => s.get('pasta')); } catch {}
  if (!pasta) return porta('nova');
  try { if (await pasta.queryPermission({ mode: 'readwrite' }) === 'granted') return await carrega(); } catch (e) { return porta(e.name === 'NotFoundError' ? 'sumiu' : 'abrir', e.name === 'Ilegivel' ? falha(e) : ''); }
  porta('abrir');
})();
}
