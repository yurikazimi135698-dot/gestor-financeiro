{
const $ = id => document.getElementById(id), main = $('main'), dlg = $('dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const curto = c => { const v = Math.abs(c) / 100, s = c < 0 ? '−' : ''; return s + (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' mi' : v >= 1e4 ? Math.round(v / 1e3) + ' mil' : v >= 1e3 ? (v / 1e3).toFixed(1).replace('.', ',') + ' mil' : Math.round(v)); };
const M3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const ML = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mes = ym => ML[ym.slice(5, 7) - 1] + ' de ' + ym.slice(0, 4), mesC = ym => M3[ym.slice(5, 7) - 1] + '/' + ym.slice(0, 4);
const dataBR = d => d.split('-').reverse().join('/');
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const soma = (a, f) => a.reduce((s, x) => s + (f(x) ? x.valor : 0), 0);
const P = {
  casa: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6', raio: 'M13 2L4 14h7l-1 8 9-12h-7z', carrinho: 'M2 3h3l3 12h10l3-8H6M9 20h.01M17 20h.01', carro: 'M4 16v-4l2-6h12l2 6v4zM4 12h16M7 16v3M17 16v3',
  saude: 'M12 20S3 14.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500C21 14.500 12 20 12 20z', livro: 'M4 5a2 2 0 012-2h14v15H6a2 2 0 00-2 2zM4 20a2 2 0 002 1h14v-3', play: 'M3 5h18v13H3zM10 9l5 2.500-5 2.500zM8 21h8', cartao: 'M3 6h18v13H3zM3 10h18M7 15h4', lazer: 'M8 3h8l-1 8a3 3 0 01-6 0zM12 14v6M8 21h8', sacola: 'M5 8h14l1 13H4zM9 11V7a3 3 0 016 0v4', imposto: 'M6 2h9l4 4v16H6zM14 2v5h5M9 12h6M9 16h6',
  tag: 'M3 12V3h9l9 9-9 9zM8 8h.01', carteira: 'M4 7h15a1 1 0 011 1v11H5a2 2 0 01-2-2V6a2 2 0 012-2h12v3M16 13h.01', estrela: 'M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z', volta: 'M4 9h11a5 5 0 010 10H8M8 5L4 9l4 4', sobe: 'M3 17l6-6 4 4 8-9M15 6h6v6', banco: 'M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18',
  sobeArq: 'M12 16V5M7 10l5-5 5 5M4 20h16', arq: 'M6 2h9l4 4v16H6zM14 2v5h5',
  ok: 'M5 12l5 5L20 7', mais: 'M12 5v14M5 12h14', esq: 'M15 5l-7 7 7 7', dir: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', lapis: 'M4 20l1-5L16 4l4 4L9 19z', baixa: 'M12 4v11M7 11l5 5 5-5M4 20h16', alerta: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 8v5M12 16h.01', cal: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4', graf: 'M4 20V10M10 20V4M16 20v-7M21 20H3', lista: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const CS = { 'Moradia': 'casa', 'Contas da casa': 'raio', 'Mercado': 'carrinho', 'Transporte': 'carro', 'Saúde': 'saude', 'Educação': 'livro', 'Assinaturas': 'play', 'Cartão de crédito': 'cartao', 'Lazer': 'lazer', 'Compras': 'sacola', 'Impostos': 'imposto', 'Outros': 'tag' };
const CE = { 'Salário': 'carteira', 'Renda extra': 'estrela', 'Vendas': 'sacola', 'Reembolso': 'volta', 'Rendimentos': 'sobe', 'Outros': 'tag' };
// categorias prontas + as criadas pela pessoa (ajustes/categorias)
const minhas = t => C.get('categorias')?.[t] || [], cats = t => [...Object.keys(t === 'entrada' ? CE : CS).slice(0, -1), ...minhas(t), 'Outros'];
const opCat = (t, v) => (v && !cats(t).includes(v) ? [v, ...cats(t)] : cats(t)).map(k => `<option ${k === v ? 'selected' : ''}>${esc(k)}</option>`).join('') + '<option value="__nova">+ Nova categoria…</option>';
const icCat = i => ic(i.cat === 'Empréstimos' ? 'banco' : (i.tipo === 'entrada' ? CE : CS)[i.cat] || 'tag');
const hoje = () => hojeStr(), ymHoje = () => hoje().slice(0, 7);

/* ---------- estado e gravação ---------- */
const S = { tab: 'lancamentos', ym: ymHoje(), f: 'todos', cat: '', ord: 'data', q: '', sel: null, loan: null, extra: 0, card: null, fat: null, cf: 'todas', pc: null, pf: 'todos', po: 'fim', pq: 0, pd: 0, pv: 0, range: 'prox', ano: +hoje().slice(0, 4) };
let L = new Map(), E = new Map(), C = new Map(), db = null, dl = null, live = false, demo = false, fail = '', real = null, realC = null;
const col = c => c === 'lancamentos' ? L : c === 'ajustes' ? C : E, pend = new Map(), fila = new Map();
let cache = null;
function itens(ate) { const h = Math.max(ate, ymI(ymHoje()) + 13); if (!cache || cache.h < h) cache = { h, ...comFaturas(gerar(L, E, h), cartoes(), hoje()) }; return cache.lista; }
// com as compras do cartão abertas, cada uma no mês em que a fatura vence
const itensDet = ate => (itens(ate), cache.det), hz = () => Math.max(ymI(S.ym), S.fat ? ymI(S.fat) : 0) + 24;
function cartoes() { const m = new Map(); for (const [k, d] of C) if (k.startsWith('cartao-')) m.set(k.slice(7), d); return m; }
const idC = id => 'cartao-' + id;
const doMes = ym => itens(ymI(ym) + 4).filter(i => i.ym === ym);

function grava(c, id, d) {
  if (d) col(c).set(id, d); else col(c).delete(id); cache = null;
  if (demo || !db) return;
  const p = c + '/' + id, n = (pend.get(p)?.n || 0) + 1; pend.set(p, { n, d }); status();
  const ref = db.doc(p), go = () => d ? ref.set(JSON.parse(JSON.stringify(d))) : ref.delete();
  const job = (fila.get(p) || Promise.resolve()).then(go).catch(e => e?.code === 'unavailable' ? new Promise(r => setTimeout(r, 900)).then(go) : Promise.reject(e));
  fila.set(p, job.catch(() => {}));
  job.catch(e => { avisa(e?.code === 'quota_exceeded' ? 'Espaço de dados esgotado.' : 'Falha ao salvar.'); erroSalvar = true; })
    .finally(() => { if (pend.get(p)?.n === n) pend.delete(p); status(); });
}
let erroSalvar = false;
// muda = [[coleção, id, doc|null]…]; guarda o estado anterior para o Desfazer
function muda(lista, msg) {
  if (!demo && !live) { avisa(fail || 'Dados em carregamento.'); return false; }
  const antes = lista.map(([c, id]) => [c, id, col(c).get(id) || null]);
  erroSalvar = false; lista.forEach(a => grava(...a)); render();
  avisa(msg, () => { antes.forEach(a => grava(...a)); render(); });
  return true;
}
let tT; function avisa(m, desf, rot = 'Desfazer') {
  const t = $('toast'); t.innerHTML = `<span></span>${desf ? `<button id="undo">${rot}</button>` : ''}`; t.firstChild.textContent = m; t.hidden = false;
  if (desf) $('undo').onclick = () => { t.hidden = true; desf(); };
  clearTimeout(tT); tT = setTimeout(() => t.hidden = true, desf ? 7000 : 5000);
}
function status() {
  const s = $('sync'), [c, m] = demo ? ['wait', 'Exemplo'] : fail ? ['off', 'Sem salvar'] : !live ? ['wait', 'Carregando'] : pend.size ? ['wait', 'Salvando'] : erroSalvar ? ['off', 'Não salvou'] : ['', 'Salvo'];
  s.className = 'sync ' + c; if (s.textContent !== m) s.textContent = m; estado();
}
function nota() {
  const nt = !demo && live && semCartao.length ? `<span class="sp">Cartão <b>${esc(semCartao[0].info.nome)}</b>: fechamento e vencimento pendentes</span><button class="btn p" data-a="ligacard">Completar cartão</button>` : !demo && live && pedeSync ? `<span class="sp">Sincronização pendente</span><button class="btn p" data-a="sinc">Sincronizar</button>` : bancos && !demo ? `<span class="sp">${[bancos.novos && `<b>${bancos.novos}</b> ${bancos.novos > 1 ? 'movimentações novas' : 'movimentação nova'}`, bancos.velhos && `<b>${bancos.velhos}</b> compra${bancos.velhos > 1 ? 's' : ''} de cartão para revisar`].filter(Boolean).join(' · ')}</span><button class="btn p" data-a="bancos">Revisar</button><button class="btn" data-a="bancosdepois">Depois</button>` : demo ? `<span class="sp">Dados de exemplo</span><button class="btn" data-a="sairdemo">Sair do exemplo</button>` : fail ? `<span class="sp">${esc(fail)}</span>${L.size + E.size ? '' : '<button class="btn" data-a="demo">Ver exemplo</button>'}` : '';
  if (nota.v !== nt) $('note').innerHTML = nota.v = nt;
}

/* ---------- telas ---------- */
const TABS = [['lancamentos', 'Lançamentos', 'lista'], ['cartoes', 'Cartões', 'cartao'], ['parcelados', 'Parcelados', 'sacola'], ['dashboards', 'Dashboards', 'graf'], ['emprestimos', 'Empréstimos', 'banco']];
const narrow = matchMedia('(max-width:860px)');
/* ---------- movimento ---------- */
const parado = matchMedia('(prefers-reduced-motion: reduce)'), antesN = new Map(), antesP = new Map(); let anima = 'sobe';
const leN = t => /^[−-]?R\$/.test(t) || /^-?\s?R\$/.test(t) ? { v: +(t.match(/-|−/) ? -1 : 1) * +t.replace(/\D/g, ''), f: x => brl(Math.round(x)) } : /^\d+%$/.test(t) ? { v: parseInt(t), f: x => Math.round(x) + '%' } : null;
function movimento() {
  const modo = anima; anima = ''; if (parado.matches) return;
  if (modo) { main.classList.remove('sobe', 'vai', 'vem'); void main.offsetWidth; main.classList.add(modo); clearTimeout(movimento.t); movimento.t = setTimeout(() => main.classList.remove('sobe', 'vai', 'vem'), 1300); }
  const t0 = performance.now(), ns = [];
  main.querySelectorAll('.num,.tile b,.hero strong,.sum b').forEach((e, i) => { const k = S.tab + e.className + i, n = leN(e.textContent), a = antesN.get(k); if (!n) return; antesN.set(k, n.v); const de = modo === 'sobe' ? 0 : a ?? n.v; if (de !== n.v) ns.push([e, de, n.v, n.f, e.textContent]); });
  if (ns.length) { const q = t => { const p = Math.min(1, (t - t0) / 650), z = 1 - (1 - p) ** 4; let vivo = false; for (const [e, a, b, f, fim] of ns) if (e.isConnected) { vivo = true; e.textContent = p < 1 ? f(a + (b - a) * z) : fim; } if (p < 1 && vivo) requestAnimationFrame(q); }; q(t0); }
  main.querySelectorAll('.bar i').forEach((e, i) => { const k = S.tab + 'b' + i, w = e.style.width, a = modo === 'sobe' ? '0%' : antesP.get(k) ?? w; antesP.set(k, w); if (a !== w) e.animate([{ width: a }, { width: w }], { duration: 800, delay: modo ? Math.min(i, 8) * 40 : 0, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
  document.querySelectorAll('#nav,.tabs,.seg').forEach(c => { const e = c.querySelector('[aria-current],[aria-pressed=true]'), k = c.id || c.className; if (!e) return; const r = [e.offsetLeft, e.offsetWidth, [...c.children].indexOf(e)], a = antesP.get(k); antesP.set(k, r); if (a && a[2] !== r[2]) { const p = document.createElement('i'); p.className = 'pl'; e.classList.add('mv'); e.prepend(p); p.animate([{ transform: `translateX(${a[0] - r[0]}px)`, width: a[1] + 'px' }, { transform: 'none', width: r[1] + 'px' }], { duration: 420, easing: 'cubic-bezier(.3,1.35,.5,1)' }).onfinish = () => { p.remove(); e.classList.remove('mv'); }; } });
}
function festa(x, y, n = 16) {
  if (parado.matches) return; const cs = ['#5546e8', '#8d82f5', '#0e9fb5', '#ffd66b', '#ff8a73', '#fff'], b = document.createElement('div'); b.className = 'festa'; document.body.append(b);
  for (let i = 0; i < n; i++) { const p = document.createElement('i'), a = Math.random() * 6.28, d = 40 + Math.random() * (n > 20 ? 260 : 80); p.style.cssText = `left:${x}px;top:${y}px;background:${cs[i % 6]};width:${5 + Math.random() * 6}px`; b.append(p); p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + (n > 20 ? 160 : 30)}px) rotate(${Math.random() * 720}deg) scale(.4)`, opacity: 0 }], { duration: 700 + Math.random() * 700, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' }); }
  setTimeout(() => b.remove(), 1500);
}
function render() {
  const a = document.activeElement, fk = a?.dataset?.k, fid = a?.id, sc = main.querySelector('.list')?.scrollTop, st = main.querySelector('.strip')?.scrollLeft;
  $('nav').innerHTML = TABS.map(([k, n, i]) => `<a href="#${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</a>`).join('');
  $('csv').hidden = !(dl && !demo && L.size + E.size); status(); nota();
  if (!demo && !live && !fail && !L.size && !E.size) main.innerHTML = '<p class="sub">Carregando…</p>';
  else ({ lancamentos: telaLanc, cartoes: telaCart, parcelados: telaParc, dashboards: telaDash, emprestimos: telaEmp })[S.tab]();
  if (sc && main.querySelector('.list')) main.querySelector('.list').scrollTop = sc;
  const s2 = main.querySelector('.strip'); if (s2) { if (st != null) s2.scrollLeft = st; verMes(s2); }
  if (!dlg.open && (fk || (fid && fid !== 'dlg'))) { const e = fk ? main.querySelector(`[data-k="${CSS.escape(fk)}"]`) : $(fid); e?.focus({ preventScroll: true }); }
  const nv = $('nav'), at = nv.querySelector('[aria-current]'); if (at && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = at.offsetLeft - nv.clientWidth / 2 + at.offsetWidth / 2;
  movimento();
}
function verMes(s) { const b = s.querySelector('[aria-pressed=true]'); if (b && (b.offsetLeft - s.offsetLeft < s.scrollLeft || b.offsetLeft - s.offsetLeft + b.offsetWidth > s.scrollLeft + s.clientWidth)) s.scrollLeft = b.offsetLeft - s.offsetLeft - s.clientWidth / 2 + b.offsetWidth / 2; }

const comBanco = () => [...cartoes().values()].some(c => c.banco);
const inicio = () => `<section class="start"><div><h1>Nenhum lançamento</h1><div class="row wrap" style="margin-top:18px"><button class="btn w" data-a="extrato">${ic('sobeArq')}Importar extrato</button><button class="btn g" data-a="demo">Ver exemplo</button></div></div>
<div class="opts"><button data-a="novo" data-p="salario">${ic('carteira')}Salário</button><button data-a="novo" data-p="fixa">${ic('cal')}Conta mensal</button><button data-a="novo" data-p="pago">${ic('ok')}Pagamento</button><button data-a="novoemp">${ic('banco')}Empréstimo</button></div></section>`;

const fase = n => `style="animation-delay:-${Date.now() % n}ms"`;
const cena = () => `<svg class="scene" viewBox="0 0 300 108" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect y="88" width="300" height="20" fill="#d9c6b4"/><rect y="88" width="300" height="3" fill="#c5ad97"/><ellipse cx="52" cy="90" rx="26" ry="3" fill="#b39a84"/><path d="M40 66h26l-4 23H44z" fill="#fff"/><path d="M58 66h8l-4 23h-7z" fill="#dcd8f3"/><g class="folha" ${fase(1e4)}><g fill="none" stroke="#2f7d5c" stroke-width="2.500"><path d="M53 66C52 50 46 42 36 36M53 66c0-18 4-28 14-34M53 66V30"/></g><path d="M36 37c-9-1-12-7-12-12 8 0 13 5 12 12zM66 33c1-9 6-13 14-13 0 8-6 13-14 13zM53 31c-6-6-5-13 0-19 5 6 6 13 0 19zM47 50c-7 2-12-1-15-6 7-2 13 0 15 6z" fill="#3f9a72"/></g><path d="M112 88h74l5 4h-84z" fill="#8b8ca8"/><path d="M118 50h62a3 3 0 013 3v35h-68V53a3 3 0 013-3z" fill="#1b1d2f"/><path d="M121 55h56v28h-56z" fill="#5546e8"/><path d="M127 77l12-9 9 5 21-12" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M212 88c0-4 6-6 14-6s14 2 14 6z" fill="#1b1d2f"/><path d="M226 83l-8-32 27-19" fill="none" stroke="#1b1d2f" stroke-width="3"/><path d="M238 20l22 17c-6 8-22 4-28-6z" fill="#1b1d2f"/><path d="M236 33l22 6 16 49h-62z" fill="#ffe9a8" class="luz" ${fase(8e3)}/></svg>`;

function venc(i) {
  const n = diasEntre(hoje(), i.data);
  if (i.pago) return dataBR(i.data).slice(0, 5);
  if (n < 0) return `há ${-n} dia${n < -1 ? 's' : ''}`;
  return n === 0 ? 'vence hoje' : n === 1 ? 'vence amanhã' : n <= 30 ? `em ${n} dias` : 'vence ' + dataBR(i.data).slice(0, 5);
}
const atras = i => !i.pago && i.data < hoje();
const sit = i => i.interna ? 'Entre contas' : i.credito ? 'Crédito' : i.pago ? (i.tipo === 'entrada' ? 'Recebido' : 'Pago') : atras(i) ? 'Atrasado' : i.tipo === 'entrada' ? 'A receber' : 'A pagar';
const acheInt = () => { const ls = [...L].filter(([, d]) => d.conta && d.ext && !d.cartao && d.rep === 'nao' && d.interna === undefined).map(([id, d]) => ({ id, ...d })); return paresInternos(ls); };
const FILT = { todos: ['Todos', () => 1], pagar: ['A pagar', i => i.tipo === 'saida' && !i.pago], pagos: ['Pagos', i => i.tipo === 'saida' && i.pago], entradas: ['Entradas', i => i.tipo === 'entrada'] };
const isS = i => i.tipo === 'saida', isE = i => i.tipo === 'entrada';

function telaLanc() {
  if (!L.size && !E.size && !comBanco()) { main.innerHTML = inicio(); return; }
  const c = ymI(S.ym), all = itens(Math.max(c + 4, Math.floor(c / 12) * 12 + 11)), y = +S.ym.slice(0, 4), tot = {};
  for (const i of all) { const t = tot[i.ym] ||= { e: 0, s: 0 }; t[isE(i) ? 'e' : 's'] += i.valor; }
  const T = k => tot[k] || { e: 0, s: 0 }, m = all.filter(i => i.ym === S.ym), t = T(S.ym), prev = T(iYm(c - 1));
  const late = all.filter(i => isS(i) && atras(i)), win = [-3, -2, -1, 0, 1, 2, 3].map(d => iYm(c + d)), mx = Math.max(1, ...win.map(k => T(k).s));
  const dif = t.s - prev.s, sob = t.e - t.s;
  main.innerHTML = `<div class="top"><button class="ic" data-a="mes" data-v="${iYm(c - 1)}" data-k="ant" aria-label="Mês anterior">${ic('esq')}</button><button class="ic" data-a="mes" data-v="${iYm(c + 1)}" data-k="prox" aria-label="Próximo mês">${ic('dir')}</button>
<div class="sp"><h1>${mes(S.ym)}</h1></div>
${S.ym !== ymHoje() ? `<button class="btn" data-a="mes" data-v="${ymHoje()}">Mês atual</button>` : ''}<button class="btn" data-a="extrato" data-k="ext">${ic('sobeArq')}Importar extrato</button><button class="btn p" data-a="novo" data-k="novo">${ic('mais')}Novo lançamento</button></div>
<div class="months"><div class="yr"><button data-a="mes" data-v="${iYm(c - 12)}" data-k="ya" aria-label="Ano anterior">${ic('esq')}</button><span>${y}</span></div><div class="strip">${M3.map((n, k) => { const q = y + '-' + pad(k + 1), r = T(q), v = r.e - r.s; return `<button class="mo ${q === ymHoje() ? 'now' : ''}" aria-pressed="${q === S.ym}" data-a="mes" data-v="${q}" data-k="m${k}" aria-label="${mes(q)}">${n}<small>${r.e || r.s ? curto(v) : '–'}</small></button>`; }).join('')}</div><div class="yr"><button data-a="mes" data-v="${iYm(c + 12)}" data-k="yp" aria-label="Próximo ano">${ic('dir')}</button></div></div>
<section class="kpis"><div class="card full late"><div class="kh">Em atraso<span class="bub" style="color:var(--red)">${ic('alerta')}</span></div><div class="num">${brl(soma(late, () => 1))}</div>${late.length ? `<button class="link" data-a="atraso">Ver ${late.length} conta${late.length > 1 ? 's' : ''}</button>` : ''}${cena()}</div>
<div class="card"><div class="kh">Saídas do mês<span class="bub" style="color:var(--v)">${ic('cal')}</span></div><div class="num">${brl(t.s)}</div>${prev.s ? `<p class="dl"><b>${dif > 0 ? '↑' : dif < 0 ? '↓' : ''} ${Math.abs(Math.round(dif / prev.s * 100))}%</b> em relação a ${M3[(c + 11) % 12]}</p>` : ''}<div class="mini">${win.map(k => `<div class="${k === S.ym ? 'on' : ''}" data-tip="${esc(mesC(k))}|Saídas ${brl(T(k).s)}"><i style="height:${T(k).s / mx * 74}%"></i><span>${M3[k.slice(5) - 1]}</span></div>`).join('')}</div></div>
<div class="card"><div class="kh">Sobra do mês<span class="bub" style="color:var(--teal)">${ic('sobe')}</span></div><div class="num" ${sob < 0 ? 'style="color:var(--red)"' : ''}>${brl(sob)}</div>${sob > 0 && t.e ? `<p class="dl"><b>${Math.round(sob / t.e * 100)}%</b> das entradas</p>` : ''}${spark(win.map(k => T(k).e - T(k).s))}</div>
<div class="card full"><div class="kh">Entradas do mês<button class="btn d" data-a="novo" data-p="entrada" style="margin:-6px -4px 0 0;min-height:44px">Nova entrada</button></div><div class="num">${brl(t.e)}</div><div class="tiles"><div class="tile"><b>${brl(soma(m, i => isE(i) && i.pago))}</b>Recebido</div><div class="tile on"><b>${brl(m.reduce((q, i) => q + (isS(i) && !i.pago ? i.falta ?? i.valor : 0), 0))}</b>A pagar</div><div class="tile"><b>${brl(soma(m, i => isS(i) && i.pago))}</b>Pago</div></div></div></section>
<div class="filters"><select class="fld" id="fcat" aria-label="Categoria"><option value="">Todas as categorias</option>${[...new Set(m.map(i => i.cat))].sort().map(k => `<option ${k === S.cat ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>
<button class="btn cats" data-a="cats" data-k="cats">${ic('tag')}Categorias</button>
<select class="fld" id="ford" aria-label="Ordem"><option value="data">Por vencimento</option><option value="valor" ${S.ord === 'valor' ? 'selected' : ''}>Maior valor primeiro</option></select><input class="fld" id="fq" type="search" placeholder="Buscar neste mês" aria-label="Buscar neste mês" value="${esc(S.q)}"></div>
<section class="panel" id="panel"></section>`;
  painel(m);
}
function spark(v) {
  const a = Math.min(0, ...v), b = Math.max(1, ...v), w = 300, h = 104, X = i => 16 + i * (w - 32) / 6, Y = q => 90 - (q - a) / (b - a) * 74, p = v.map((q, i) => X(i) + ',' + Y(q).toFixed(1));
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="M${p.join('L')}L${X(6)},${h}L${X(0)},${h}Z" fill="#5546e8" opacity=".1"/><path d="M${p.join('L')}" class="tr2" fill="none" stroke="#5546e8" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M${X(3)},${Y(v[3])}h.01" stroke="#fff" stroke-width="14" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M${X(3)},${Y(v[3])}h.01" stroke="#5546e8" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function painel(m = doMes(S.ym)) {
  const nq = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), base = m.filter(i => (!S.cat || i.cat === S.cat) && (!S.q || nq(i.desc + ' ' + i.cat).includes(nq(S.q))));
  const nInt = cache.internas.filter(i => i.ym === S.ym); if (S.f === 'internas' && !nInt.length) S.f = 'todos';
  const v = S.f === 'internas' ? [...nInt] : base.filter(FILT[S.f][1]); if (S.ord === 'valor') v.sort((a, b) => b.valor - a.valor);
  let s = v.find(i => i.key === S.sel); if (!s && !narrow.matches) s = v.find(i => !i.pago) || v[0];
  const li = i => `<div class="it ${i === s ? 'sel' : ''}">${i.interna ? '<span style="width:10px"></span>' : ''}<button class="chk" ${i.interna ? 'hidden' : ''} data-a="pagar" data-v="${esc(i.key)}" data-k="c${esc(i.key)}" aria-pressed="${i.pago}" ${i.kind === 'extra' || i.kind === 'pgf' || i.banco ? 'disabled' : ''} aria-label="${isE(i) ? 'Recebido' : 'Pago'}: ${esc(i.desc)}"><i>${ic('ok')}</i></button><button class="open" data-a="sel" data-v="${esc(i.key)}" data-k="o${esc(i.key)}" aria-expanded="${i === s}"><span class="t"><b>${esc(i.desc)}</b><small>${venc(i)}${i.parc ? ` · ${i.parc[0]} de ${i.parc[1]}` : ''}</small></span><span class="pill ${atras(i) ? 'late' : ''}">${sit(i)}</span><span class="vl ${i.tipo === 'entrada' ? 'in' : ''}">${i.credito && !i.valor ? '−' + brl(i.credito) : (isE(i) ? '+ ' : '') + brl(i.valor)}</span></button></div>`;
  const sum = `<div class="sum"><div>Entradas<b>${brl(soma(v, isE))}</b></div><div>Saídas<b>${brl(soma(v, isS))}</b></div><div>Resultado<b>${brl(soma(v, isE) - soma(v, isS))}</b></div></div>`;
  $('panel').innerHTML = `<div class="tabs">${Object.entries(FILT).map(([k, [n, f]]) => `<button data-a="filtro" data-v="${k}" data-k="f${k}" aria-pressed="${S.f === k}">${n}<em>${base.filter(f).length}</em></button>`).join('')}${nInt.length ? `<button data-a="filtro" data-v="internas" data-k="finternas" aria-pressed="${S.f === 'internas'}">Entre contas<em>${nInt.length}</em></button>` : ''}</div>` +
    (v.length ? `<div class="split"><div><div class="list">${v.map(i => li(i) + (i === s && narrow.matches ? det(i, m) : '')).join('')}</div>${narrow.matches ? sum : ''}</div>${narrow.matches ? '' : `<div>${s ? det(s, m) : ''}${sum}</div>`}</div>`
      : `<div class="none"><b>${m.length ? 'Nenhum resultado' : 'Nenhum lançamento'}</b>${m.length ? '' : `<button class="btn w" data-a="novo">${ic('mais')}Novo lançamento</button>`}</div>`);
  const ls = $('panel').querySelector('.list'), r = ls?.querySelector('.it.sel'); if (r && !narrow.matches) { const y = r.offsetTop - ls.offsetTop; if (y + r.offsetHeight > ls.clientHeight) ls.scrollTop = y - ls.clientHeight / 2; }
}
const REP = { nao: 'Uma vez', mes: 'Todo mês', ano: 'Todo ano', emp: 'Empréstimo', fat: 'Fatura' };
function det(i, m) {
  const ts = soma(m, isS), pc = isS(i) && ts ? Math.round(i.valor / ts * 100) : 0; let extra = '';
  if (i.kind === 'fat' && i.jaPago > 0) extra = `<div class="pgs" style="margin:0 0 18px"><div><span class="sp">Compras</span><b>${brl(i.compras)}</b></div><div><span class="sp">Pago</span><b>− ${brl(i.jaPago)}</b></div><div><span class="sp">${i.credito ? 'Crédito' : 'A pagar'}</span><b>${brl(i.credito || i.falta)}</b></div></div>`;
  if (i.rep !== 'nao') {
    const c = ymI(i.ym), sr = itens(c + 9).filter(x => x.id === i.id && x.kind === i.kind), p = sr.findIndex(x => x.key === i.key), de = Math.max(0, Math.min(p - 3, sr.length - 8)), j = sr.slice(de, de + 8);
    extra += `<p>Outros meses</p><div class="dots">${j.map(x => `<span class="${x.pago ? 'ok' : ''} ${x.key === i.key ? 'cur' : ''}">${mesC(x.ym).replace('/20', '/')}${x.pago ? ' ✓' : ''}</span>`).join('')}</div>`;
  } else if (pc) extra = `<div class="row" style="justify-content:space-between;margin-bottom:7px"><p>Participação nas saídas</p><b>${pc}%</b></div><div class="bar"><i style="width:${pc}%"></i></div>`;
  return `<div class="det"><div class="hd"><span class="bigic">${icCat(i)}</span><div><h2>${esc(i.desc)}</h2><p>${esc(i.cat)}</p></div><span class="pill ${atras(i) ? 'late' : ''}">${sit(i)}</span></div>
<div class="sq"><div><b>${i.credito && !i.valor ? '−' + brl(i.credito) : brl(i.valor)}</b>Valor</div><div><b>${dataBR(i.data).slice(0, 5)}</b>${isE(i) ? 'Data' : 'Vencimento'}</div><div><b>${i.parc ? `${i.parc[0]} de ${i.parc[1]}` : REP[i.rep]}</b>${i.parc ? 'Parcela' : 'Repetição'}</div></div>${extra}
<div class="acts">${i.interna ? `<button class="btn w" data-a="interna" data-v="${esc(i.key)}" data-k="in">Incluir nos totais</button>` : ''}${i.kind === 'extra' || i.kind === 'pgf' || i.interna || i.credito || i.banco ? '' : `<button class="btn w" data-a="pagar" data-v="${esc(i.key)}" data-k="d">${i.pago ? (isE(i) ? 'Marcar como não recebido' : 'Marcar como não pago') : isE(i) ? 'Marcar como recebido' : 'Marcar como pago'}</button>`}${i.kind === 'pgf' ? `<button class="btn g" data-a="verfat" data-v="${esc(i.id + '|f' + i.slot)}" data-k="e">Ver fatura</button>` : i.kind === 'fat' ? `<button class="btn g" data-a="verfat" data-v="${esc(i.key)}" data-k="e">Ver ${i.n} compra${i.n > 1 ? 's' : ''}</button>` : i.kind === 'lanc' ? `<button class="btn g" data-a="edit" data-v="${esc(i.key)}" data-k="e">${ic('lapis')}Editar</button><button class="ic g" data-a="del" data-v="${esc(i.key)}" data-k="x" aria-label="Excluir">${ic('lixo')}</button>${i.conta && !i.interna ? `<button class="btn g" data-a="interna" data-v="${esc(i.key)}" data-k="in">Transferência entre contas</button>` : ''}` : `<button class="btn g" data-a="veremp" data-v="${esc(i.id)}" data-k="e">Ver empréstimo</button>`}</div></div>`;
}

/* ---------- dashboards ---------- */
let DS = [];
function telaDash() {
  if (!L.size && !E.size && !comBanco()) { main.innerHTML = inicio(); return; }
  const h = ymI(ymHoje()), a0 = S.range === 'prox' ? h : S.range === 'ult' ? h - 11 : S.ano * 12, ks = Array.from({ length: 12 }, (_, i) => iYm(a0 + i)), set = new Set(ks);
  const v = itensDet(a0 + 12).filter(i => set.has(i.ym)), e = soma(v, isE), s = soma(v, isS); let ac = 0;
  DS = ks.map(k => { const q = v.filter(i => i.ym === k), en = soma(q, isE), sa = soma(q, isS); ac += en - sa; return { k, e: en, s: sa, ac, prev: k > ymHoje() }; });
  const usados = DS.filter(d => d.e || d.s).length || 1, media = (e - s) / usados;
  const grupo = f => { const g = {}; v.filter(isS).forEach(i => g[f(i)] = (g[f(i)] || 0) + i.valor); return Object.entries(g).filter(x => x[1]).sort((x, y) => y[1] - x[1]); };
  const hb = g => { const mx = g[0]?.[1] || 1; return g.length ? `<div class="hb">${g.map(([n, q]) => `<div><div><span>${esc(n)}</span><span>${q < 0 ? '− ' : ''}${brl(Math.abs(q))}${q > 0 ? ` <small>${Math.round(q / s * 100)}%</small>` : ''}</span></div>${q > 0 ? `<div class="bar"><i style="width:${q / mx * 100}%"></i></div>` : ''}</div>`).join('')}</div>` : '<p class="sub" style="margin-top:12px">Nenhuma saída</p>'; };
  let cats = grupo(i => i.cat); const neg = cats.filter(x => x[1] < 0); cats = cats.filter(x => x[1] > 0); if (cats.length > 8) cats = [...cats.slice(0, 7), ['Demais categorias', cats.slice(7).reduce((x, y) => x + y[1], 0)]]; cats.push(...neg);
  const per = mesC(ks[0]) + ' a ' + mesC(ks[11]);
  main.innerHTML = `<div class="top"><div class="sp"><h1>Dashboards</h1><p class="sub">${per}</p></div>${S.range === 'ano' ? `<div class="row"><button class="ic" data-a="ano" data-v="-1" data-k="a-" aria-label="Ano anterior">${ic('esq')}</button><b>${S.ano}</b><button class="ic" data-a="ano" data-v="1" data-k="a+" aria-label="Próximo ano">${ic('dir')}</button></div>` : ''}<div class="seg">${[['ult', 'Últimos 12'], ['prox', 'Próximos 12'], ['ano', 'Por ano']].map(([k, n]) => `<button data-a="range" data-v="${k}" data-k="r${k}" aria-pressed="${S.range === k}">${n}</button>`).join('')}</div></div>
<section class="k4"><div class="card"><p class="sub">Entradas</p><div class="num">${brl(e)}</div></div><div class="card"><p class="sub">Saídas</p><div class="num">${brl(s)}</div></div><div class="card"><p class="sub">Média por mês</p><div class="num">${brl(Math.round(media))}</div></div><div class="card"><p class="sub">${e >= s ? 'Sobra no período' : 'Falta no período'}</p><div class="num">${brl(Math.abs(e - s))}</div></div></section>
<section class="card"><div class="row wrap"><h2 class="sp">Entradas e saídas por mês</h2><div class="leg"><span><i style="background:var(--teal)"></i>Entradas</span><span><i style="background:var(--v)"></i>Saídas</span></div></div><svg class="ch" id="c1" role="img" aria-label="Entradas e saídas por mês, valores na tabela abaixo"></svg></section>
<section class="card" style="margin-top:14px"><h2>Saldo acumulado</h2><svg class="ch" id="c2" role="img" aria-label="Sobra acumulada por mês, valores na tabela abaixo"></svg>
<details><summary>Tabela</summary><div class="scroll"><table><thead><tr><th>Mês</th><th>Entradas</th><th>Saídas</th><th>Sobra</th><th>Acumulado</th></tr></thead><tbody>${DS.map(d => `<tr><td>${mesC(d.k)}</td><td>${brl(d.e)}</td><td>${brl(d.s)}</td><td>${brl(d.e - d.s)}</td><td>${brl(d.ac)}</td></tr>`).join('')}</tbody></table></div></details></section>
<section class="two"><div class="card"><h2>Saídas por categoria</h2>${hb(cats)}</div><div class="card"><h2>Saídas por compromisso</h2>${hb(grupo(i => i.parc && i.cartao ? 'Compras parceladas' : i.kind === 'compra' ? 'Compras no cartão' : i.kind === 'pgf' ? i.banco ? i.cat : 'Antecipações' : i.kind === 'emp' && i.cat !== 'Empréstimos' ? 'Compras parceladas' : i.kind !== 'lanc' ? 'Empréstimos' : i.cartao && i.rep === 'nao' ? 'Compras no cartão' : { mes: 'Contas de todo mês', ano: 'Contas anuais', parc: 'Compras parceladas', nao: 'Gastos avulsos' }[i.rep]))}</div></section>`;
  graficos();
}
const degrau = m => { const p = 10 ** Math.floor(Math.log10(m || 1)), r = m / p; return (r <= 1 ? .25 : r <= 2 ? .5 : r <= 5 ? 1 : 2) * p; };
function graficos() {
  const c1 = $('c1'), c2 = $('c2'); if (!c1) return;
  const W = c1.clientWidth; if (!W) return; const ml = 54, bw = (W - ml - 6) / 12, cx = i => ml + bw * (i + .5), pula = bw < 34 ? 2 : 1;
  const eixo = (a, b, H) => { const st = degrau(Math.max(b, -a, 100)), lo = Math.floor(a / st) * st, hi = Math.max(Math.ceil(b / st) * st, lo + st), Y = v => H - 28 - (v - lo) / (hi - lo) * (H - 42); let g = ''; for (let t = lo; t <= hi + st / 9; t += st) g += `<line x1="${ml}" x2="${W}" y1="${Y(t)}" y2="${Y(t)}" stroke="${Math.abs(t) < 1 ? '#aaa7c4' : '#e6e4f3'}"/><text x="${ml - 8}" y="${Y(t) + 4}" text-anchor="end">${curto(t)}</text>`; return [Y, g]; };
  const lab = H => DS.map((d, i) => i % pula ? '' : `<text x="${cx(i)}" y="${H - 6}" text-anchor="middle">${M3[d.k.slice(5) - 1]}</text>`).join('');
  const hit = (H, f) => DS.map((d, i) => `<rect class="hit" x="${ml + bw * i}" y="0" width="${bw}" height="${H - 26}" fill="transparent" style="cursor:pointer" data-a="irmes" data-v="${d.k}" data-tip="${esc(f(d))}"/>`).join('');
  { const H = 270, [Y, g] = eixo(0, Math.max(...DS.map(d => Math.max(d.e, d.s))), H), w = Math.min(22, bw * .34), y0 = Y(0), col = (x, v, c) => { const h = y0 - Y(v), r = Math.min(4, h, w / 2); return v ? `<path d="M${x},${y0}V${Y(v) + r}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}V${y0}z" fill="${c}" class="cl" style="--n:${Math.round((x - ml) / bw)}"/>` : ''; };
    c1.setAttribute('viewBox', `0 0 ${W} ${H}`); c1.style.height = H + 'px';
    c1.innerHTML = g + DS.map((d, i) => col(cx(i) - w - 1, d.e, '#0e9fb5') + col(cx(i) + 1, d.s, '#5546e8')).join('') + lab(H) + hit(H, d => `${mesC(d.k)}|Entradas ${brl(d.e)}|Saídas ${brl(d.s)}|Sobra ${brl(d.e - d.s)}`); }
  { const H = 230, [Y, g] = eixo(Math.min(0, ...DS.map(d => d.ac)), Math.max(0, ...DS.map(d => d.ac)), H), p = DS.map((d, i) => cx(i) + ',' + Y(d.ac));
    c2.setAttribute('viewBox', `0 0 ${W} ${H}`); c2.style.height = H + 'px';
    c2.innerHTML = g + `<path d="M${p.join('L')}L${cx(11)},${Y(0)}L${cx(0)},${Y(0)}Z" fill="#5546e8" opacity=".1"/><path d="M${p.join('L')}" pathLength="1" class="tr" fill="none" stroke="#5546e8" stroke-width="2.5" stroke-linejoin="round"/>` + DS.map((d, i) => `<circle cx="${cx(i)}" cy="${Y(d.ac)}" r="4.500" fill="#5546e8" stroke="#fff" stroke-width="2"/>`).join('') + lab(H) + hit(H, d => `${mesC(d.k)}|Acumulado ${brl(d.ac)}`); }
}
let lw = 0; const ro = new ResizeObserver(() => { const w = main.clientWidth; if (w && w !== lw) { lw = w; if (S.tab === 'dashboards') graficos(); } }); ro.observe(main);
narrow.addEventListener('change', render);
const tip = $('tip');
addEventListener('pointermove', e => { const t = e.target.closest?.('[data-tip]'); if (!t) { tip.style.opacity = 0; return; } const [a, ...r] = t.dataset.tip.split('|'); tip.innerHTML = `<b>${esc(a)}</b>${r.map(esc).join('<br>')}`; const w = tip.offsetWidth / 2 + 8, y = e.clientY - 14; tip.style.left = Math.max(w, Math.min(innerWidth - w, e.clientX)) + 'px'; tip.style.top = Math.max(tip.offsetHeight + 4, y) + 'px'; tip.style.opacity = 1; });

/* ---------- empréstimos ---------- */
function telaEmp() {
  const ls = [...E].filter(([, l]) => !ehParc(l)).map(([id, l]) => ({ id, l, a: amortizar(l) })), topo = `<div class="top"><div class="sp"><h1>Empréstimos</h1></div><button class="btn p" data-a="novoemp" data-k="ne">${ic('mais')}Novo empréstimo</button></div>`;
  if (!ls.length) { main.innerHTML = topo + `<section class="panel"><div class="none"><b>Nenhum empréstimo</b><button class="btn w" data-a="novoemp">${ic('mais')}Cadastrar empréstimo</button></div></section>`; return; }
  ls.sort((x, y) => !x.a.faltam - !y.a.faltam);
  const ab = ls.filter(x => x.a.faltam > 0), fim = ab.map(x => x.a.fim).sort().pop();
  let s = ls.find(x => x.id === S.loan) || (narrow.matches ? null : ab[0] || ls[0]);
  if (!s && ls.length === 1) s = ls[0];
  const li = x => `<button class="ln ${x === s ? 'sel' : ''}" data-a="selemp" data-v="${esc(x.id)}" data-k="l${esc(x.id)}" aria-expanded="${x === s}"><span class="row"><b>${esc(x.l.nome)}</b><b>${x.a.pct}%</b></span><span class="bar" style="display:block"><i style="width:${x.a.pct}%"></i></span><small>${x.a.faltam ? `${tempo(x.a.faltam)} · ${mesC(x.a.fim)}` : 'Quitado'}</small></button>`;
  main.innerHTML = topo + `<section class="k3"><div class="card"><p class="sub">Saldo devedor</p><div class="num">${brl(ab.reduce((q, x) => q + x.a.saldo, 0))}</div></div><div class="card"><p class="sub">Parcelas por mês</p><div class="num">${brl(ab.reduce((q, x) => q + x.a.rows[x.a.pagas].pago, 0))}</div></div><div class="card"><p class="sub">${ab.length ? 'Última parcela' : 'Situação'}</p><div class="num">${ab.length ? mesC(fim) : 'Quitado'}</div></div></section>
<section class="panel"><div class="split"><div class="list">${ls.map(x => li(x) + (x === s && narrow.matches ? detEmp(x) : '')).join('')}</div>${s && !narrow.matches ? detEmp(s) : ''}</div></section>`;
}
function detEmp({ id, l, a }) {
  const at = a.rows.filter(r => r.k > a.pagas && r.data < hoje()).length, px = a.rows[a.pagas], ult = a.total;
  const max = Math.max(5000, Math.ceil(l.parcela / 5000) * 5000); S.extra = Math.min(S.extra, max);
  return `<div class="det"><div class="hd"><span class="bigic">${ic('banco')}</span><div><h2>${esc(l.nome)}</h2><p>${brl(l.valor)} · ${(+l.taxa).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% ao mês</p></div>${at ? `<span class="pill late">${at} em atraso</span>` : ''}</div>
<div class="hero"><strong>${a.pct}%</strong><div>${a.faltam ? `Tempo restante<b>${tempo(a.faltam)}</b>` : `Situação<b>Quitado</b>`}</div></div>
<div class="bar big" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a.pct}" aria-label="Parcelas pagas" style="--f:-${Date.now() % 2800}ms"><i style="width:${a.pct}%"></i></div><div class="ends"><span>${mesC(l.inicio)}</span><span>${a.pagas} de ${ult} pagas</span><span>${mesC(a.fim)}</span></div>
<div class="sq"><div><b>${brl(a.saldo)}</b>Saldo devedor</div><div><b>${brl(px ? px.pago : l.parcela)}</b>Parcela${px ? ' de ' + dataBR(px.data).slice(0, 5) : ''}</div><div><b>${brl(a.juros)}</b>Juros no total</div></div>
${a.faltam > 1 ? `<div class="sim"><label for="sx"><span>Pagamento extra por mês</span><span id="sxv"></span></label><input type="range" id="sx" min="0" max="${max}" step="${max > 100000 ? 5000 : 1000}" value="${S.extra}" data-v="${esc(id)}"><div class="cmp"><div class="cr" id="sxr" aria-live="polite"></div></div></div>` : ''}
${(l.extras || []).length ? `<div class="xs"><b>Pagamentos extras</b>${l.extras.map(e => `<div><span>${dataBR(e.data)}</span><span class="sp">${brl(e.valor)}</span><button data-a="delextra" data-v="${esc(id)}" data-e="${esc(e.id)}" aria-label="Excluir pagamento extra">${ic('x')}</button></div>`).join('')}</div>` : ''}
<div class="acts">${a.faltam ? `<button class="btn w" data-a="parcela" data-v="${esc(id)}" data-k="pp">Registrar parcela ${a.pagas + 1}</button><button class="btn g" data-a="extra" data-v="${esc(id)}" data-k="px">Pagamento extra</button>` : ''}<button class="ic g" data-a="editemp" data-v="${esc(id)}" data-k="pe" aria-label="Editar empréstimo">${ic('lapis')}</button><button class="ic g" data-a="delemp" data-v="${esc(id)}" data-k="pd" aria-label="Excluir empréstimo">${ic('lixo')}</button></div></div>`;
}
function simula() {
  const r = $('sx'); if (!r) return; const l = E.get(r.dataset.v), a = amortizar(l), b = amortizar(l, S.extra), n = a.total - b.total;
  $('sxv').textContent = brl(S.extra); r.setAttribute('aria-valuetext', brl(S.extra));
  $('sxr').innerHTML = `<div><b>${mesC(b.fim)}</b>Término</div><div><b>${n ? tempo(n) : '–'}</b>Redução do prazo</div><div><b>${brl(Math.max(0, a.juros - b.juros))}</b>Economia de juros</div>`;
}

/* ---------- parcelados ---------- */
const ehParc = l => !!(l.parc || l.cartao), somaR = p => p.rest.reduce((a, x) => a + x.valor, 0);
function parcelados() {
  const ls = [], cs = cartoes(), n = {};
  for (const [id, c] of cs) if (c.banco) ls.push(...parcelasDoBanco(id, c));
  for (const [id, l] of E) if (ehParc(l) && !cs.get(l.cartao)?.banco) {
    const a = amortizar(l), cd = cs.get(l.cartao), ym = x => cd ? l.fat1 ? iYm(ymI(l.fat1) + x.k - 1) : faturaDe(x.data, cd) : x.data.slice(0, 7), ps = a.rows.map(x => ({ k: x.k, ym: ym(x), valor: l.vals?.[x.k] ?? x.pago }));
    ls.push({ id, nome: l.nome, cat: l.cat || 'Compras', cartao: cd ? l.cartao : '', n: a.total, parcela: l.parcela, inicio: ps[0].ym, fim: ps[ps.length - 1].ym, rest: ps.slice(a.pagas), total: ps.reduce((q, x) => q + x.valor, 0) });
  }
  return ls.map(p => { const k = p.id || [p.cartao, p.nome, p.n, p.inicio, p.total].join('|'); n[k] = (n[k] || 0) + 1; return { ...p, key: k + (n[k] > 1 ? '#' + n[k] : ''), pagas: p.n - p.rest.length, pct: p.rest.length ? Math.min(99, Math.floor((p.n - p.rest.length) / p.n * 100)) : 100 }; });
}
const ORDP = { fim: ['Término mais próximo', (a, b) => a.fim < b.fim ? -1 : a.fim > b.fim ? 1 : somaR(a) - somaR(b)], saldo: ['Maior saldo', (a, b) => somaR(b) - somaR(a)], parcela: ['Maior parcela', (a, b) => b.parcela - a.parcela] };
function telaParc() {
  const all = parcelados(), cs = cartoes(), ab = all.filter(p => p.rest.length), fl = { todos: ['Em aberto', p => p.rest.length] };
  for (const [id, c] of cs) if (ab.some(p => p.cartao === id)) fl[id] = [c.nome, p => p.rest.length && p.cartao === id]; if (Object.keys(fl).length === 2) delete fl[Object.keys(fl)[1]];
  fl.quitados = ['Quitados', p => !p.rest.length]; if (!fl[S.pf]) S.pf = 'todos';
  const topo = '<div class="top"><div class="sp"><h1>Parcelados</h1></div></div>';
  if (!all.length) { main.innerHTML = topo + '<section class="panel"><div class="none"><b>Nenhuma compra parcelada</b></div></section>'; return; }
  const v = all.filter(fl[S.pf][1]).sort(ORDP[S.po][1]), m0 = ab.map(p => p.rest[0].ym).sort()[0], fim = ab.map(p => p.fim).sort().pop();
  let s = v.find(p => p.key === S.pc) || (narrow.matches ? null : v[0]);
  const li = p => `<button class="ln ${p === s ? 'sel' : ''}" data-a="selparc" data-v="${esc(p.key)}" data-k="p${esc(p.key)}" aria-expanded="${p === s}"><span class="row"><b>${esc(p.nome)}</b><b>${p.pct}%</b></span><span class="bar" style="display:block"><i style="width:${p.pct}%"></i></span><small class="row"><span>${p.pagas} de ${p.n} · ${brl(p.parcela)}</span><span>${mesC(p.fim)}</span></small></button>`;
  main.innerHTML = topo + `<section class="k4"><div class="card"><p class="sub">Saldo parcelado</p><div class="num">${brl(ab.reduce((q, p) => q + somaR(p), 0))}</div></div><div class="card"><p class="sub">Parcelas${m0 ? ' de ' + mesC(m0) : ''}</p><div class="num">${brl(ab.reduce((q, p) => q + p.rest.reduce((a, x) => a + (x.ym === m0 ? x.valor : 0), 0), 0))}</div></div><div class="card"><p class="sub">Compras em aberto</p><div class="num">${ab.length}</div></div><div class="card"><p class="sub">Última parcela</p><div class="num">${fim ? mesC(fim) : '–'}</div></div></section>
${ab.length ? `<section class="card antc"><div class="row wrap"><h2 class="sp">Parcelas por mês</h2><label class="antv"><span>Simular antecipação</span>${mny('pvl', S.pv)}</label></div><div class="mini big9 m12" id="pmeses"></div><div id="pquita"></div></section>` : ''}
<section class="panel" style="margin-top:36px"><div class="tabs">${Object.entries(fl).map(([k, [t, f]]) => `<button data-a="pfiltro" data-v="${esc(k)}" data-k="pf${esc(k)}" aria-pressed="${S.pf === k}">${esc(t)}<em>${all.filter(f).length}</em></button>`).join('')}</div>
<select class="fld ordp" id="pord" aria-label="Ordem">${Object.entries(ORDP).map(([k, [t]]) => `<option value="${k}" ${k === S.po ? 'selected' : ''}>${t}</option>`).join('')}</select>
${v.length ? `<div class="split"><div class="list">${v.map(p => li(p) + (p === s && narrow.matches ? detParc(p) : '')).join('')}</div>${s && !narrow.matches ? detParc(s) : ''}</div>` : '<div class="none"><b>Nenhuma compra</b></div>'}</section>`;
  simMes(); simAnt();
}
function detParc(p) {
  const cd = cartoes().get(p.cartao), r = p.rest, pv = new Set(r.map(x => x.ym)), meses = Array.from({ length: Math.max(p.n, 1) }, (_, i) => iYm(ymI(p.inicio) + i)); S.pq = Math.min(S.pq, r.length);
  return `<div class="det"><div class="hd"><span class="bigic">${icCat({ cat: p.cat, tipo: 'saida' })}</span><div><h2>${esc(p.nome)}</h2><p>${esc([cd?.nome, p.cat].filter(Boolean).join(' · '))}</p></div><span class="pill">${r.length ? 'Em aberto' : 'Quitado'}</span></div>
<div class="hero"><strong>${p.pct}%</strong><div>${r.length ? `Tempo restante<b>${tempo(r.length)}</b>` : `Término<b>${mesC(p.fim)}</b>`}</div></div>
<div class="bar big" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.pct}" aria-label="Parcelas pagas" style="--f:-${Date.now() % 2800}ms"><i style="width:${p.pct}%"></i></div><div class="ends"><span>${mesC(p.inicio)}</span><span>${p.pagas} de ${p.n} pagas</span><span>${mesC(p.fim)}</span></div>
<div class="sq"><div><b>${brl(somaR(p))}</b>Saldo restante</div><div><b>${brl(p.parcela)}</b>Parcela</div><div><b>${brl(p.total)}</b>Total da compra</div></div>
${r.length ? `<div class="sim"><label for="pxq"><span>Antecipar parcelas</span><span id="pxv"></span></label><input type="range" id="pxq" min="0" max="${r.length}" step="1" value="${S.pq}"><label class="desc" for="pxd"><span>Desconto</span>${mny('pxd', S.pd)}</label>
<div class="cmp" id="pres" data-v="${esc(p.key)}" aria-live="polite"></div></div>` : ''}
<div class="dots" style="margin-top:16px">${meses.map(m => `<span class="${pv.has(m) ? '' : 'ok'}">${mesC(m).replace('/20', '/')}${pv.has(m) ? '' : ' ✓'}</span>`).join('')}</div>
<div class="acts">${cd ? `<button class="btn w" data-a="verfat" data-v="${esc(p.cartao + '|f' + (r[0]?.ym || p.fim))}" data-k="pvf">Ver fatura</button>` : ''}${p.id ? `${!cd && r.length ? `<button class="btn w" data-a="parcela" data-v="${esc(p.id)}" data-k="ppg">Registrar parcela ${p.pagas + 1}</button>` : ''}<button class="ic g" data-a="editemp" data-v="${esc(p.id)}" data-k="pe" aria-label="Editar compra">${ic('lapis')}</button><button class="ic g" data-a="delemp" data-v="${esc(p.id)}" data-k="pd" aria-label="Excluir compra">${ic('lixo')}</button>` : `<button class="btn g" data-a="catparc" data-v="${esc(p.key)}" data-k="pct">${ic('tag')}Categoria</button>`}</div></div>`;
}
// antecipação da compra aberta: compara como está e como fica
function simAnt() {
  const e = $('pres'); if (!e) return; const p = parcelados().find(x => x.key === e.dataset.v); if (!p) return; const a = antecipa(p, S.pq, S.pd), t = (x, y) => `<span class="${x === y ? '' : 'mu'}">${y}</span>`, n = p.rest.length;
  $('pxv').textContent = `${S.pq} de ${n}`; $('pxq').setAttribute('aria-valuetext', `${S.pq} de ${n} parcelas`);
  const l = [['Término', mesC(p.fim), a.fim ? mesC(a.fim) : 'Quitado'], ['Parcelas restantes', n, a.rest.length], ['Saldo restante', brl(somaR(p)), brl(a.saldo)]];
  e.innerHTML = `<div class="ct"><span></span><span>Atual</span><span>Após</span></div>${l.map(([k, x, y]) => `<div><span>${k}</span><span>${x}</span>${t(x, y)}</div>`).join('')}<div class="cr"><div><b>${brl(a.pagar)}</b>Pagamento agora</div><div><b>${a.meses ? tempo(a.meses) : '–'}</b>Redução do prazo</div><div><b>${brl(a.economia)}</b>Economia</div></div>`;
}
// antecipação com um valor: quais compras dá para quitar e quanto cada mês diminui
function simMes() {
  const g = $('pmeses'); if (!g) return; const ab = parcelados().filter(p => p.rest.length), q = quitaCom(ab, S.pv), fora = new Set(q.quita.map(p => p.key)), b0 = ymI(ab.map(p => p.rest[0].ym).sort()[0]), ms = Array.from({ length: 12 }, (_, i) => iYm(b0 + i));
  const T = (k, f) => ab.reduce((s, p) => s + (f(p) ? p.rest.reduce((a, x) => a + (x.ym === k ? x.valor : 0), 0) : 0), 0), d = ms.map(k => [k, T(k, () => 1), T(k, p => !fora.has(p.key))]), mx = Math.max(1, ...d.map(x => x[1])), fim = ab.filter(p => !fora.has(p.key)).map(p => p.fim).sort().pop();
  g.innerHTML = d.map(([k, a, b]) => `<div data-tip="${mesC(k)}|${brl(a)}${q.quita.length ? `|Após: ${brl(b)}` : ''}"><em>${a ? curto(b) : ''}</em><span class="bb" style="height:${a / mx * 66}%"><i style="height:${a ? b / a * 100 : 0}%"></i></span><span>${M3[k.slice(5) - 1]}</span></div>`).join('');
  $('pquita').innerHTML = !S.pv ? '' : `<div class="qt"><div><b>${q.quita.length}</b>Compras quitadas</div><div><b>${brl(q.usado)}</b>Valor usado</div><div><b>${brl(q.sobra)}</b>Valor restante</div><div><b>${brl(d[0][1] - d[0][2])}</b>Redução em ${mesC(ms[0])}</div><div><b>${fim ? mesC(fim) : 'Quitado'}</b>Última parcela</div></div>${q.quita.length ? `<div class="qn">${q.quita.map(p => `<span>${esc(p.nome)} <b>${brl(somaR(p))}</b></span>`).join('')}</div>` : ''}`;
}

/* ---------- formulários ---------- */
const cru = i => i?.estorno ? { ...i, tipo: 'entrada', valor: -i.valor } : i;
const opCart = v => `<option value="">Pix, débito ou dinheiro</option>${[...cartoes()].filter(([, c]) => !c.banco).map(([id, c]) => `<option value="${esc(id)}" ${id === v ? 'selected' : ''}>Cartão ${esc(c.nome)}</option>`).join('')}<option value="__novoc">+ Novo cartão…</option>`;
const FORMS = { lanc: (f, v) => formLanc(f, v), emp: (f, v) => formEmp(f, v), extra: (f, v) => formExtra(f, v) };
const fechaDlg = () => { if (dlg.open) dlg.close(); };
let F = null; // { t, id, key, ... } formulário aberto
const cents = v => +String(v).replace(/\D/g, '').slice(0, 12) || 0;
const nTaxa = v => { v = String(v).trim(); return +(v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v); };
const opt = (nm, os, v) => `<div class="opt">${os.map(([k, n]) => `<label><input type="radio" name="${nm}" id="${nm}-${k}" value="${k}" ${k === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
const cab = t => `<div class="hd"><h2 id="dt">${t}</h2><button type="button" class="ic" data-a="fecha" aria-label="Fechar">${ic('x')}</button></div>`;
const mny = (id, v, cls = '') => `<input class="fld money ${cls}" id="${id}" inputmode="numeric" autocomplete="off" placeholder="R$ 0,00" value="${v ? esc(brl(v)) : ''}">`;
const fv = n => dlg.querySelector(`[name=${n}]:checked`)?.value;
function abre(f, html, vals) {
  F = { ...f, f0: f, nid: novoId(), base: new Map() };
  F.doc0 = f.t === 'lanc' ? f.key && L.get(f.key.split('|')[0]) : f.id && E.get(f.id); F.it0 = f.t === 'lanc' && f.key ? cru(acha(f.key)) : null;
  dlg.classList.remove('larga'); dlg.innerHTML = `<form novalidate>${html}</form>`; if (!dlg.open) dlg.showModal();
  if (vals) for (const [k, v] of vals) { const e = $(k); if (e) e.type === 'radio' ? e.checked = v : e.value = v; }
  aoMudar(); const vc = vals?.find(v => v[0] === 'cat'); if (vc?.[1] && $('cat')) $('cat').value = vc[1];
  F.mexeu = !!vals; estado(); dlg.querySelector('[data-foco]')?.focus();
}
function formLanc(f, vals) {
  const i = f.key ? cru(acha(f.key)) : null; if (f.key && !i) return;
  const pre = { salario: { tipo: 'entrada', desc: 'Salário', cat: 'Salário', rep: 'mes' }, fixa: { rep: 'mes' }, pago: {}, entrada: { tipo: 'entrada' } }[f.p] || {};
  const dt = S.ym === ymHoje() || f.p === 'pago' ? hoje() : S.ym + '-01', d = i || { tipo: 'saida', desc: '', valor: 0, data: dt, cat: '', rep: 'nao', pago: null, ...pre }; f.serie = !!i && i.rep !== 'nao'; f.auto = !i;
  const ok = d.pago ?? d.data <= hoje();
  abre({ t: 'lanc', ...f }, `${cab(i ? 'Editar lançamento' : 'Novo lançamento')}
${opt('tipo', [['saida', 'Saída'], ['entrada', 'Entrada']], d.tipo)}
<label>Valor <span class="hint" id="hval" hidden>da parcela</span>${mny('valor', d.valor, 'val')}</label>
<label>Descrição<input class="fld" id="desc" maxlength="80" autocomplete="off" value="${esc(d.desc)}" placeholder="Ex.: aluguel" ${d.desc ? '' : 'data-foco'}></label>
<div class="c2"><label><span id="ldata">Vencimento</span><input class="fld" type="date" id="data" value="${d.data}"></label><label>Categoria<select class="fld" id="cat" data-ini="${esc(d.cat)}"></select></label></div>
<label id="cw">Forma de pagamento<select class="fld" id="cartao" ${f.serie ? 'disabled' : ''}>${opCart(L.get((f.key || '').split('|')[0])?.cartao || f.cartao || '')}</select></label>
<fieldset id="sitf"><legend>Situação</legend><div id="sitw">${opt('pago', [['1', '<span id="s1">Pago</span>'], ['0', '<span id="s0">A pagar</span>']], ok ? '1' : '0').replaceAll('<span><span', '<span><em style="font-style:normal"').replaceAll('</span></span>', '</em></span>')}</div></fieldset>
${f.serie ? `<fieldset><legend>Aplicar em</legend>${opt('esc', [['so', 'Só este mês'], ['prox', 'Este e os próximos']], 'so')}</fieldset>` : `<fieldset><legend>Repetir</legend>${opt('rep', [['nao', 'Não'], ['mes', 'Todo mês'], ['parc', 'Parcelado'], ['ano', 'Todo ano']], d.rep)}</fieldset><label id="nw">Parcelas<input class="fld" id="n" type="number" inputmode="numeric" min="2" max="480" value="${i?.parc ? i.parc[1] : 2}"></label>`}
<p class="hint" id="hrep"></p><p class="est" id="est" role="status"></p><div class="ft"><button type="button" class="btn" data-a="descarta">Descartar</button><button class="btn p">Fechar</button></div>`, vals);
}
function formEmp(f, vals) {
  const l = f.id ? E.get(f.id) : null; if (f.id && !l) return; const prox = diaEm(ymI(ymHoje()) + 1, +hoje().slice(8));
  const a = l && amortizar(l);
  abre({ t: 'emp', ...f, auto: !l }, `${cab(l ? ehParc(l) ? 'Editar compra parcelada' : 'Editar empréstimo' : 'Novo empréstimo')}
<label>Nome<input class="fld" id="nome" maxlength="60" autocomplete="off" placeholder="Ex.: empréstimo do banco" value="${esc(l?.nome)}" data-foco></label>
${l?.cat ? `<label>Categoria<select class="fld" id="ecat">${opCat('saida', l.cat)}</select></label>` : ''}
<label>${l?.cat ? 'Valor total da compra' : 'Valor do empréstimo'}${mny('evalor', l?.valor, 'val')}</label>
<fieldset><legend>Calcular</legend>${opt('calc', [['prazo', 'Prazo'], ['parcela', 'Parcela'], ['juros', 'Juros']], l?.calc || 'prazo')}</fieldset>
<div class="c2" id="tw"><label>Juros (%)<input class="fld" id="taxa" inputmode="decimal" autocomplete="off" placeholder="1,99" value="${l ? esc(String(+(+l.taxa).toFixed(4)).replace('.', ',')) : ''}"></label><label>Período<select class="fld" id="per"><option value="m">Ao mês</option><option value="a">Ao ano</option></select></label></div>
<div class="c2"><label id="pw">Valor da parcela${mny('parcela', l?.parcela)}</label><label id="enw">Total de parcelas<input class="fld" id="en" type="number" inputmode="numeric" min="1" max="720" value="${l ? l.n || a.total : ''}"></label></div>
<div class="c2"><label>Data da 1ª parcela<input class="fld" type="date" id="inicio" value="${l?.inicio || prox}"></label><label>Parcelas já pagas<input class="fld" id="pagas" type="number" inputmode="numeric" min="0" max="720" value="${l ? l.pagas || 0 : 0}"></label></div>
<p class="prev" id="prev"></p><p class="est" id="est" role="status"></p><div class="ft"><button type="button" class="btn" data-a="descarta">Descartar</button><button class="btn p">Fechar</button></div>`, vals);
}
function formExtra(f, vals) {
  const l = E.get(f.id), a = amortizar(l);
  abre({ t: 'extra', ...f, saldo: a.saldo }, `${cab('Pagamento extra')}<label>Valor${mny('xvalor', 0, 'val').replace('<input', '<input data-foco')}</label><label>Data<input class="fld" type="date" id="xdata" value="${hoje()}"></label><p class="prev" id="prev"></p><p class="est" id="est" role="status"></p><div class="ft"><button type="button" class="btn" data-a="descarta">Descartar</button><button class="btn p">Fechar</button></div>`, vals);
}
function lerEmp() {
  const calc = fv('calc'), valor = cents($('evalor').value), inicio = $('inicio').value, pagas = Math.max(0, Math.floor(+$('pagas').value || 0)), n = Math.floor(+$('en').value || 0); let taxa = nTaxa($('taxa').value), parcela = cents($('parcela').value);
  const cur = F.doc0, extras = cur?.extras || [], falta = m => ({ falta: m });
  if (!valor) return falta('Informe o valor do empréstimo.'); if (!/^\d{4}-\d\d-\d\d$/.test(inicio) || inicio < '1990' || inicio > '2100') return falta('Data da 1ª parcela inválida.');
  if (calc !== 'juros') { if ($('taxa').value.trim() === '' || !(taxa >= 0 && taxa <= 1000)) return falta('Informe os juros.'); if ($('per').value === 'a') taxa = ((1 + taxa / 100) ** (1 / 12) - 1) * 100; }
  if (calc !== 'prazo' && !(n >= 1 && n <= 720)) return falta('Informe o total de parcelas, de 1 a 720.');
  if (calc !== 'parcela' && !parcela) return falta('Informe o valor da parcela.');
  if (calc === 'parcela') parcela = parcelaDe(valor, taxa, n);
  if (calc === 'juros') { taxa = taxaDe(valor, parcela, n); if (taxa == null) return falta(`${n} parcelas de ${brl(parcela)} não cobrem ${brl(valor)}.`); }
  const l = { calc, valor, taxa, parcela, inicio, pagas, extras, n: calc === 'prazo' ? null : n }, a = amortizar(l);
  if (!a.ok) return falta(a.min >= parcela ? `Parcela mínima para estes juros: ${brl(a.min)}.` : 'Prazo acima de 60 anos.');
  if (pagas > a.total) return falta(`Parcelas pagas acima do total, ${a.total}.`);
  return { l, a };
}
function aoMudar(alvo) {
  if (!F) return;
  if (F.t === 'lanc') {
    const en = fv('tipo') === 'entrada', c = $('cat'), at = c.value || c.dataset.ini, cs = cats(fv('tipo')); if (c.dataset.ini && !c.dataset.t && !cs.includes(c.dataset.ini)) cs.unshift(c.dataset.ini);
    if (c.dataset.t !== fv('tipo')) { const vai = cs.includes(at) ? at : en ? 'Salário' : 'Outros'; c.innerHTML = opCat(fv('tipo'), vai); c.value = vai; c.dataset.t = fv('tipo'); if (c.dataset.r) { c.value = c.dataset.r; delete c.dataset.r; } }
    dlg.querySelectorAll('#sitw em').forEach((e, k) => e.textContent = en ? ['Recebido', 'A receber'][k] : ['Pago', 'A pagar'][k]);
    $('ldata').textContent = en ? 'Data' : 'Vencimento';
    if (alvo?.name === 'pago') F.auto = false;
    if (alvo?.id === 'data' && F.auto && alvo.value) $(alvo.value <= hoje() ? 'pago-1' : 'pago-0').checked = true;
    const r = fv('rep'), v = cents($('valor').value), n = +$('n')?.value, cd = !en && cartoes().get($('cartao').value), dt = $('data').value; $('cw').hidden = en; $('sitf').hidden = !!cd;
    if ($('nw')) { $('nw').hidden = r !== 'parc'; $('hval').hidden = r !== 'parc'; }
    if (cd) { const f = dataOk(dt) && faturaDe(dt, cd); $('ldata').textContent = 'Data da compra'; $('hrep').textContent = [f && `Fatura de ${mesC(f)}`, f && `vencimento ${dataBR(diaEm(ymI(f), cd.vence))}`, r === 'parc' && v && n > 1 && `${n} parcelas de ${brl(v)}`].filter(Boolean).join(' · '); } else $('hrep').textContent = r === 'parc' && v && n > 1 ? `${n} parcelas de ${brl(v)} · total ${brl(v * n)}` : ''; $('hrep').hidden = !$('hrep').textContent;
  } else if (F.t === 'emp') {
    const c = fv('calc'); $('tw').hidden = c === 'juros'; $('pw').hidden = c === 'parcela'; $('enw').hidden = c === 'prazo';
    if (alvo?.id === 'pagas') F.auto = false;
    if (alvo?.id === 'inicio' && F.auto && alvo.value > '1990') { const h = hoje(), d = ymI(h) - ymI(alvo.value) + (h.slice(8) >= alvo.value.slice(8) ? 1 : 0); $('pagas').value = Math.max(0, d); }
    const r = lerEmp(); $('prev').textContent = r.falta || [`${r.a.total} parcelas de ${brl(r.l.parcela)}`, c === 'juros' && `${r.l.taxa.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% ao mês`, r.a.faltam ? `término em ${mesC(r.a.fim)}` : 'quitado', `juros no total ${brl(r.a.juros)}`].filter(Boolean).join(' · ');
  } else if (F.t === 'extra') {
    const l = F.doc0, v = cents($('xvalor').value), a = amortizar(l), b = v && v <= F.saldo && amortizar({ ...l, extras: [...(l.extras || []), { apos: a.pagas, valor: v }] });
    $('prev').textContent = !v ? `Saldo devedor ${brl(F.saldo)}` : !b ? `Valor acima do saldo devedor, ${brl(F.saldo)}` : b.faltam ? `Término em ${mesC(b.fim)} · restam ${tempo(b.faltam)} · economia de juros ${brl(Math.max(0, a.juros - b.juros))}` : 'Empréstimo quitado';
  }
}
// compra parcelada: um empréstimo sem juros, com as parcelas que já venceram marcadas
function parcelado({ nome, v, n, inicio, cat, cartao, pagas, parc, ext, fat1 }, cd) {
  if (pagas == null) { pagas = 0; while (pagas < n) { const d = diaEm(ymI(inicio) + pagas, +inicio.slice(8)); const f = cd && (fat1 ? iYm(ymI(fat1) + pagas) : faturaDe(d, cd)); if (cd ? cd.faturas?.[f] !== true && diaEm(ymI(f), cd.vence) >= hoje() : d >= hoje()) break; pagas++; } }
  return { nome: nome.slice(0, 60), calc: 'juros', valor: v * n, taxa: 0, parcela: v, n, inicio, pagas, extras: [], cat, ...(cartao ? { cartao } : {}), ...(parc ? { parc } : {}), ...(ext ? { ext } : {}), ...(fat1 ? { fat1 } : {}) };
}
const marca = d => d?.ext ? { ext: d.ext, ...(d.interna !== undefined ? { interna: d.interna } : {}), ...(d.conta ? { conta: d.conta } : {}) } : {};
// lê o formulário e devolve o que gravar, ou o que falta
function monta() {
  const ok = d => /^\d{4}-\d\d-\d\d$/.test(d) && d > '1990' && d < '2100';
  if (F.t === 'lanc') {
    const v = { tipo: fv('tipo'), desc: $('desc').value.trim() || $('cat').value, valor: cents($('valor').value), data: $('data').value, cat: $('cat').value }, cid = v.tipo === 'saida' ? $('cartao').value : '', cd = cartoes().get(cid), pago = cd ? dataOk(v.data) && diaEm(ymI(faturaDe(v.data, cd)), cd.vence) < hoje() : fv('pago') === '1';
    if (!v.valor) return { falta: 'Informe o valor.' }; if (!ok(v.data)) return { falta: 'Data inválida.' };
    const vm = v.data.slice(0, 7), fim = (ch, sel) => cd ? { ch, ir: 'cartoes', st: { card: cid, fat: F.doc0?.data === v.data && F.doc0?.fat || faturaDe(v.data, cd), cf: 'todas' }, msg: `${F.key ? 'Compra atualizada' : 'Compra lançada'} na fatura de ${mesC(faturaDe(v.data, cd))}` } : ({ ch, ir: 'lancamentos', st: { ym: vm, sel, f: 'todos', cat: '', q: '' }, msg: F.key ? 'Lançamento atualizado' : 'Lançado em ' + mes(vm) });
    if (!F.serie) {
      const rep = fv('rep'), n = Math.floor(+$('n').value); if (rep === 'parc' && !(n >= 2 && n <= 480)) return { falta: 'Parcelas: de 2 a 480.' };
      const id = F.key ? F.key.split('|')[0] : F.nid;
      if (cd && rep === 'parc') return fim([...(F.key ? [['lancamentos', id, null]] : []), ['emprestimos', F.nid, parcelado({ nome: v.desc, v: v.valor, n, inicio: v.data, cat: v.cat, cartao: cid }, cd)]]);
      return fim([['lancamentos', id, { ...v, ...(cd ? { cartao: cid, ...(F.doc0?.fat && F.doc0.data === v.data && F.doc0.cartao === cid ? { fat: F.doc0.fat } : {}) } : {}), rep, ...(rep === 'parc' ? { n } : {}), m: { [vm]: { pago } }, ...marca(F.doc0) }]], id + '|' + vm);
    }
    const [id, slot] = F.key.split('|'), d = F.doc0, it = F.it0, k = it.k, m = d.m || {};
    if (fv('esc') === 'so') return fim([['lancamentos', id, { ...d, m: { ...m, [slot]: { ...v, pago, ...marca(m[slot]) } } }]], F.key);
    const mv = ymI(vm) - ymI(slot), nm = {}, om = {};
    for (const [s, o] of Object.entries(m)) if (s >= slot) nm[iYm(ymI(s) + mv)] = { pago: !!o.pago, ...(o.skip ? { skip: true } : {}), ...marca(o) }; else om[s] = o;
    nm[vm] = { pago, ...marca(nm[vm]) }; const nd = { ...v, ...(d.cartao ? { cartao: d.cartao } : {}), rep: d.rep, m: nm }; if (v.data === it.data) nd.dia = d.dia || +d.data.slice(8); if (d.fim) nd.fim = iYm(ymI(d.fim) + mv);
    if (d.rep === 'parc') { nd.n = d.n - k + 1; nd.p0 = (d.p0 || 0) + k - 1; }
    const nid = k === 1 ? id : F.nid, ch = [['lancamentos', nid, nd]]; if (k > 1) ch.unshift(['lancamentos', id, corta({ ...d, m: om }, slot, k)]);
    return fim(ch, nid + '|' + vm);
  }
  if (F.t === 'emp') { const r = lerEmp(); if (r.falta) return r; const id = F.id || F.nid; return { ch: [['emprestimos', id, { ...F.doc0, nome: $('nome').value.trim() || 'Empréstimo', ...r.l, ...($('ecat') ? { cat: $('ecat').value } : {}) }]], ...(F.doc0 && ehParc(F.doc0) ? { ir: 'parcelados', st: { pc: id }, msg: 'Compra atualizada' } : { ir: 'emprestimos', st: { loan: id, extra: 0 }, msg: F.id ? 'Empréstimo atualizado' : 'Empréstimo cadastrado' }) }; }
  const l = F.doc0, v = cents($('xvalor').value), data = $('xdata').value;
  if (!v) return { falta: 'Informe o valor.' }; if (v > F.saldo) return { falta: `Valor acima do saldo devedor, ${brl(F.saldo)}.` }; if (!ok(data)) return { falta: 'Data inválida.' };
  return { ch: [['emprestimos', F.id, { ...l, extras: [...(l.extras || []), { id: F.nid, apos: amortizar(l).pagas, valor: v, data }] }]], ir: 'emprestimos', st: { loan: F.id }, msg: 'Pagamento extra registrado' };
}
// grava sozinho: sempre recalcula a partir de como estava ao abrir, então corrigir não duplica nada
let tG;
function gravaForm() {
  clearTimeout(tG); if (!F || !FORMS[F.t] || !F.mexeu) return; const r = monta(); F.falta = r.falta || '';
  if (!r.falta && (demo || live)) {
    const alvo = new Map(r.ch.map(a => [a[0] + '/' + a[1], a])), J = d => JSON.stringify(d || null);
    for (const [k, a] of F.base) if (!alvo.has(k)) alvo.set(k, a);
    let mudou = false;
    for (const [k, [c, id, d]] of alvo) { const at = col(c).get(id) || null; if (!F.base.has(k)) F.base.set(k, [c, id, at]); if (J(at) !== J(d)) { if (!mudou) erroSalvar = false; mudou = true; grava(c, id, d); } }
    F.res = r; if (mudou) render();
  }
  estado();
}
function estado() {
  const e = $('est'); if (!e || !F) return;
  const [m, c] = F.falta ? [F.mexeu ? F.falta : '', 'warn2'] : !F.res || demo ? ['', ''] : erroSalvar ? ['Falha ao gravar no arquivo.', 'warn2'] : pend.size ? ['Gravando…', ''] : ['Gravado.', 'bom'];
  e.className = 'est ' + c; if (e.textContent !== m) e.textContent = m;
}
const volta = f => { for (const a of f.base.values()) grava(...a); render(); };
function fecha() {
  const f = F; gravaForm(); const vals = f?.falta ? [...dlg.querySelectorAll('input,select')].filter(e => e.id).map(e => [e.id, e.type === 'radio' ? e.checked : e.value]) : null;
  F = null; fechaDlg(); if (!f || !FORMS[f.t]) return;
  if (f.res) { Object.assign(S, f.res.st); if (S.tab !== f.res.ir) ir(f.res.ir); else render(); }
  if (f.falta) avisa((f.res ? 'Mantido o último valor gravado. ' : 'Não gravado. ') + f.falta, () => FORMS[f.t](f.f0, vals), 'Continuar');
  else if (f.res) avisa(f.res.msg, () => volta(f));
}
function descarta() { const f = F; clearTimeout(tG); F = null; fechaDlg(); if (f.res) { volta(f); avisa('Alterações descartadas'); } }
const corta = (d, slot, k) => d.rep === 'parc' ? { ...d, n: k - 1 } : { ...d, fim: iYm(ymI(slot) - 1) };
dlg.addEventListener('close', () => { if (F) fecha(); });
dlg.addEventListener('submit', e => { e.preventDefault(); if (F?.t === 'imp') importa(); else fecha(); });
addEventListener('visibilitychange', () => { if (document.hidden) gravaForm(); });
addEventListener('beforeunload', gravaForm);
dlg.addEventListener('input', e => { if (e.target.classList.contains('money')) { const c = cents(e.target.value); e.target.value = c ? brl(c) : ''; } aoMudar(e.target); if (F && FORMS[F.t]) { F.mexeu = true; clearTimeout(tG); tG = setTimeout(gravaForm, 600); } });

/* ---------- cartões ---------- */
const CORES = ['#5b4be6,#2f2496', '#0c7a8e,#0a4558', '#c2487f,#5b1f57', '#b0560f,#6e2c17', '#2d8a62,#123f3a', '#3b3f5c,#14162a'];
function pagaFat(id, f, sim) {
  const c = cartoes().get(id), ch = [['ajustes', idC(id), { ...c, faturas: { ...c.faturas, [f]: sim } }]], e = new Map();
  for (const i of itensDet(ymI(f) + 1)) if (i.kind === 'emp' && i.cartao === id && i.ym === f) { const l = e.get(i.id) || E.get(i.id); e.set(i.id, { ...l, pagas: sim ? Math.max(l.pagas || 0, i.k) : Math.min(l.pagas || 0, i.k - 1) }); }
  for (const [k, l] of e) ch.push(['emprestimos', k, l]); return ch;
}
const atualiza = (B, X) => `<span class="upb ${X.velho ? 'al' : ''}">${X.velho ? 'Limite desatualizado no banco · ' : ''}Atualizado em ${dataBR(B.em).slice(0, 5)}${B.hora ? ', ' + B.hora : ''}</span>`;
function telaCompra(v) { const i = acha(v); catCompra(i.desc, i.cat, [i.desc], `${dataBR(i.data)} · ${brl(Math.abs(i.valor))}${i.parc ? ` · ${i.parc[0]} de ${i.parc[1]}` : ''}`); }
function catCompra(nome, atual, descs, info = '') {
  const ks = new Set(descs.map(chaveDesc));
  troca2(`<div class="hd"><h2>${esc(nome)}</h2><button type="button" class="ic" id="c2x" aria-label="Fechar">${ic('x')}</button></div>${info ? `<p class="sub">${info}</p>` : ''}<label>Categoria<select class="fld" id="kc">${cats('saida').map(x => `<option ${x === atual ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label><div class="ft"><button class="btn p">Salvar</button></div>`);
  $('c2x').onclick = () => dl2.close();
  dl2.querySelector('form').onsubmit = e => { e.preventDefault(); const cat = $('kc').value; dl2.close(); if (cat === atual) return; const tem = q => ks.has(chaveDesc(q.desc)), ch = [['ajustes', 'importacao', { ...aj(), regras: { ...aj().regras, ...Object.fromEntries([...ks].filter(Boolean).map(k => ['s:' + k, cat])) } }]]; for (const [id, x] of cartoes()) if (x.banco?.itens.some(tem)) ch.push(['ajustes', idC(id), { ...x, banco: { ...x.banco, itens: x.banco.itens.map(q => tem(q) ? { ...q, cat } : q) } }]); muda(ch, 'Categoria alterada'); };
}
function telaCart() {
  const cs = [...cartoes()], topo = b => `<div class="top"><div class="sp"><h1>Cartões</h1></div>${b}</div>`;
  if (!cs.length) { main.innerHTML = topo('') + `<section class="panel"><div class="none"><b>Nenhum cartão</b><button class="btn w" data-a="novocard">${ic('mais')}Cadastrar cartão</button> <button class="btn w" data-a="extrato">${ic('sobeArq')}Importar fatura</button></div></section>`; return; }
  const [id, c] = cs.find(x => x[0] === S.card) || cs[0], h0 = ymI(ymHoje()) + 13, lst = itens(h0), B = c.banco, X = B && espelho(c, B), aberta = B ? X.at : faturaDe(hoje(), c); S.card = id;
  const meu = lst.filter(i => i.kind === 'fat' && i.id === id); S.fat ||= meu.find(i => !i.pago || i.credito)?.slot || aberta;
  const f = S.fat, H = Math.max(h0, ymI(f) + 8), det = itensDet(H).filter(i => i.cartao === id), fat = itens(H).find(i => i.key === id + '|f' + f), its = det.filter(i => i.ym === f).sort((a, b) => a.data < b.data ? 1 : -1);
  const P = fat?.jaPago || 0, ab = x => x && (B ? !x.pago || x.credito : x.jaPago && (x.credito || !x.pago)), liq = ab(fat) ? fat.saldo : null, neg = q => (q < 0 ? '−' : '') + brl(Math.abs(q)), tot = k => det.reduce((s, i) => s + (i.ym === k ? i.valor : 0), 0), ven = diaEm(ymI(f), c.vence), fec = fechamento(f, c), T = tot(f), FS = new Map(itens(H).filter(i => i.kind === 'fat' && i.id === id).map(i => [i.slot, i])), vF = k => { const x = FS.get(k); return ab(x) ? x.saldo : B ? x?.valor ?? 0 : tot(k); }, ehP = i => i.kind === 'emp' || i.kind === 'compra' && !!i.parc, fut = det.filter(i => ehP(i) && i.ym > f).reduce((s, i) => s + i.valor, 0), px = iYm(ymI(f) + 1);
  const win = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(d => iYm(ymI(f) + d)), mx = Math.max(1, ...win.map(vF)), g = {}; its.forEach(i => g[i.cat] = (g[i.cat] || 0) + i.valor);
  const emAberto = itens(H).filter(i => i.kind === 'fat' && i.id === id && !i.pago).reduce((q, i) => q + i.jaPago, 0), cat = Object.entries(g).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), uso = B ? B.usado : c.limite ? det.filter(i => !i.pago && (i.kind === 'emp' || i.rep === 'nao' || i.ym <= aberta)).reduce((s, i) => s + i.valor, 0) - emAberto : 0, up = c.limite ? Math.round(uso / c.limite * 100) : 0;
  const FC = { todas: ['Todas', () => 1], vista: ['À vista', i => !ehP(i)], parc: ['Parceladas', ehP] }, v = its.filter(FC[S.cf][1]), st = !fat ? 'Sem gastos' : fat.credito ? 'Com crédito' : fat.pago ? 'Paga' : ven < hoje() ? 'Atrasada' : hoje() < fec ? 'Aberta' : 'Fechada', n = diasEntre(hoje(), ven);
  main.innerHTML = topo(B ? atualiza(B, X) : `<button class="btn" data-a="extrato" data-v="${esc(id)}" data-k="ci">${ic('sobeArq')}Importar fatura</button><button class="btn p" data-a="compra" data-k="cn">${ic('mais')}Nova compra</button>`) +
`<div class="ccs">${cs.map(([k, x], i) => { const ex = x.banco && espelho(x, x.banco), a = ex ? ex.fechada ? ex.ant : ex.at : faturaDe(hoje(), x), q = itens(h0).find(y => y.key === k + '|f' + a); return `<button class="cc" style="--c:linear-gradient(135deg,${CORES[i % 6]})" data-a="selcard" data-v="${esc(k)}" data-k="cc${esc(k)}" aria-pressed="${k === id}"><span class="chip"></span><b>${esc(x.nome)}</b><small>Fatura de ${mesC(a)}</small><strong>${q?.credito ? '−' + brl(q.credito) : brl(q ? (q.pago ? x.banco ? q.valor : q.compras : q.falta) : 0)}</strong></button>`; }).join('')}<button class="cc nv" data-a="novocard" data-k="ccn">${ic('mais')}Novo cartão</button></div>
<section class="k3"><div class="card"><p class="sub">${liq == null ? 'Fatura de ' : liq < 0 ? 'Crédito em ' : 'A pagar em '}${mesC(f)}</p><div class="num">${neg(vF(f))}</div></div><div class="card"><p class="sub">Fatura de ${mesC(px)}</p><div class="num">${neg(vF(px))}</div></div><div class="card"><p class="sub">Parcelas futuras</p><div class="num">${brl(fut)}</div></div></section>
<section class="card fats"><div class="row"><button class="ic" data-a="fatura" data-v="${iYm(ymI(f) - 1)}" data-k="fa" aria-label="Fatura anterior">${ic('esq')}</button><h2 class="sp" style="text-align:center">Fatura de ${mes(f)}</h2><button class="ic" data-a="fatura" data-v="${px}" data-k="fp" aria-label="Próxima fatura">${ic('dir')}</button></div><div class="mini big9">${win.map(k => `<button class="${k === f ? 'on' : k > aberta ? 'fu' : ''}" data-a="fatura" data-v="${k}" data-k="fm${k}" data-tip="${mesC(k)}|${neg(vF(k))}" aria-label="Fatura de ${mes(k)}, ${neg(vF(k))}"><i style="height:${Math.max(0, vF(k)) / mx * 74}%"></i><span>${M3[k.slice(5) - 1]}</span></button>`).join('')}</div></section>
<section class="panel" style="margin-top:18px"><div class="tabs">${Object.entries(FC).map(([k, [t, fn]]) => `<button data-a="cfiltro" data-v="${k}" data-k="cf${k}" aria-pressed="${S.cf === k}">${t}<em>${its.filter(fn).length}</em></button>`).join('')}</div>
<div class="split"><div class="list">${v.length ? v.map(i => `<div class="it"><button class="open" style="padding-left:8px" data-a="abrec" data-v="${esc(i.key)}" data-k="co${esc(i.key)}"><span class="cic">${icCat(i)}</span><span class="t"><b>${esc(i.desc)}</b><small>${dataBR(i.data).slice(0, 5)} · ${esc(i.cat)}</small></span>${i.parc ? `<span class="pill" style="display:block!important">${i.parc[0]} de ${i.parc[1]}</span>` : ''}<span class="vl ${i.valor < 0 ? 'in' : ''}">${i.valor < 0 ? '+ ' : ''}${brl(Math.abs(i.valor))}</span></button></div>`).join('') : `<div class="none"><b>Nenhuma compra</b></div>`}</div>
<div class="det"><div class="hd"><span class="bigic">${ic('cartao')}</span><div><h2>${esc(c.nome)}</h2><p>Fechamento dia ${c.fecha} · vencimento dia ${c.vence}</p></div><span class="pill ${st === 'Atrasada' ? 'late' : ''}">${st}</span></div>
<div class="hero" style="margin-bottom:18px"><strong style="font-size:clamp(34px,4.6vw,52px);line-height:1">${neg(vF(f))}</strong><div>${!fat || fat.pago && n >= 0 ? 'Vencimento' : fat.pago ? 'Venceu em' : n < 0 ? 'Venceu em' : n === 0 ? 'Vence hoje' : `Vence em ${n} dia${n > 1 ? 's' : ''}`}<b>${dataBR(ven)}</b></div></div>
${P || B && fat?.pagos.length ? `<div class="pgs"><div><span class="sp">Compras</span><b>${brl(T)}</b></div>${fat.pagos.map(p => `<div><span class="sp">${p.resto ? (p.valor > 0 ? 'Outros abatimentos' : 'Ainda não detalhado pelo banco') : p.credito ? 'Crédito da fatura anterior' : p.ajuste ? 'Ajuste' : 'Pago em ' + dataBR(p.data).slice(0, 5)}</span><b>${p.valor < 0 ? '+' : '−'} ${brl(Math.abs(p.valor))}</b>${p.mao ? `<button data-a="delpg" data-v="${esc(id)}" data-e="${esc(p.id)}" aria-label="Excluir pagamento de ${brl(p.valor)}">${ic('x')}</button>` : ''}</div>`).join('')}</div>` : ''}${c.limite ? `<div class="row" style="justify-content:space-between;margin-bottom:7px"><p>Limite usado</p><b>${up}%</b></div><div class="bar"><i style="width:${Math.min(100, Math.max(0, up))}%"></i></div><p style="margin:7px 0 18px">${brl(Math.max(0, uso))} de ${brl(c.limite)}</p>` : ''}
${cat.length ? `<p style="margin-bottom:10px">Gastos por categoria</p><div class="cbars">${cat.slice(0, 6).map(([k, q]) => `<div><div class="row"><span class="sp">${esc(k)}</span><b>${brl(q)}</b></div><div class="bar"><i style="width:${q / cat[0][1] * 100}%"></i></div></div>`).join('')}</div>` : ''}
<div class="acts">${fat && (!B || f === X.at) ? `<button class="btn w" data-a="conferir" data-v="${esc(id)}" data-k="cv">Ajustar valor</button>` : ''}${fat && !fat.credito && !B ? `<button class="btn g" data-a="pagafat" data-v="${esc(id)}" data-k="cp">${fat.pago ? 'Marcar como não paga' : 'Marcar como paga'}</button>${fat.pago ? '' : `<button class="btn g" data-a="pagoparte" data-v="${esc(id)}" data-k="cq">Pagamento parcial</button>`}` : ''}<button class="btn g" data-a="editcard" data-v="${esc(id)}" data-k="ce">${ic('lapis')}Editar cartão</button><button class="ic g" data-a="delcard" data-v="${esc(id)}" data-k="cx" aria-label="Excluir cartão">${ic('lixo')}</button></div></div></div></section>`;
}
// a pessoa diz quanto o app do cartão mostra; o gestor acha o pagamento que explica a diferença ou registra um ajuste
function telaConfere(id, f) {
  const c = cartoes().get(id), i = itens(hz()).find(x => x.key === id + '|f' + f); if (!i) return; const nosso = c.banco ? i.saldo : i.compras - i.jaPago;
  troca2(`<div class="hd"><h2>Ajustar fatura de ${mesC(f)}</h2><button type="button" class="ic" id="c2x" aria-label="Fechar">${ic('x')}</button></div><p class="sub">Valor atual: ${nosso < 0 ? '−' : ''}${brl(Math.abs(nosso))}</p>${opt('ksn', [['1', 'A pagar'], ['-1', 'Crédito']], nosso < 0 ? '-1' : '1')}<label>Valor no app do cartão${mny('kl', 0, 'val')}</label><p class="est warn2" id="c2e" role="alert"></p><div class="ft"><button class="btn p">Salvar</button></div>`);
  $('c2x').onclick = () => dl2.close(); $('kl').focus(); $('kl').oninput = e => { const q = cents(e.target.value); e.target.value = q ? brl(q) : ''; };
  dl2.querySelector('form').onsubmit = e => {
    e.preventDefault(); const t = $('kl').value; if (!t.trim()) return void ($('c2e').textContent = 'Informe o valor.'); const alvo = cents(t) * +dl2.querySelector('[name=ksn]:checked').value, dif = nosso - alvo; dl2.close();
    if (!dif) return avisa('Valor confirmado');
    if (c.banco) return void muda([['ajustes', idC(id), { ...c, banco: { ...c.banco, conf: { fat: f, valor: alvo } } }]], 'Valor ajustado');
    const ps = c.pagos || [], aqui = new Set(i.pagos.map(p => p.id)), poe = (x, m) => muda([['ajustes', idC(id), { ...c, pagos: x }]], m), f1 = k => iYm(ymI(f) + k);
    const falta = ps.find(p => !aqui.has(p.id) && p.valor === dif && !p.ajuste), sobra = ps.find(p => aqui.has(p.id) && p.valor === -dif && !p.ajuste);
    if (falta) return poe(ps.map(p => p === falta ? { ...p, fat: f } : p), `Pagamento de ${dataBR(falta.data).slice(0, 5)} movido para esta fatura`);
    if (sobra) return poe(ps.map(p => p === sobra ? { ...p, fat: f1(p.data.slice(0, 7) < f ? -1 : 1) } : p), `Pagamento de ${dataBR(sobra.data).slice(0, 5)} movido para outra fatura`);
    const sem = ps.filter(p => !(p.ajuste && p.fat === f)), velho = ps.filter(p => p.ajuste && p.fat === f).reduce((s, p) => s + p.valor, 0), v = dif + velho;
    poe(v ? [...sem, { id: novoId(), data: hoje(), valor: v, fat: f, mao: true, ajuste: true }] : sem, 'Valor ajustado');
  };
}
function telaParte(id, f) {
  const c = cartoes().get(id), i = itens(hz()).find(x => x.key === id + '|f' + f); if (!i) return;
  troca2(`<div class="hd"><h2>Pagamento da fatura</h2><button type="button" class="ic" id="c2x" aria-label="Fechar">${ic('x')}</button></div><p class="sub">${esc(c.nome)} · ${mesC(f)} · a pagar ${brl(i.falta)}</p><label>Valor pago${mny('kl', 0, 'val')}</label><label>Data<input class="fld" type="date" id="kd" value="${hoje()}"></label><p class="est warn2" id="c2e" role="alert"></p><div class="ft"><button class="btn p">Registrar pagamento</button></div>`);
  $('c2x').onclick = () => dl2.close(); $('kl').focus(); $('kl').oninput = e => { const q = cents(e.target.value); e.target.value = q ? brl(q) : ''; };
  dl2.querySelector('form').onsubmit = e => { e.preventDefault(); const v = cents($('kl').value), d = $('kd').value; if (!v) return void ($('c2e').textContent = 'Informe o valor.'); if (!dataOk(d)) return void ($('c2e').textContent = 'Data inválida.'); dl2.close(); muda([['ajustes', idC(id), { ...c, pagos: [...(c.pagos || []), { id: novoId(), data: d, valor: v, fat: f, mao: true }] }]], 'Pagamento registrado'); };
}
function telaCartao(id, pronto, r) {
  const c = id ? cartoes().get(id) : { nome: r?.info?.nome || (r?.conta !== 'Cartão' && r?.pre !== 'fat' ? r?.conta : '') || '', vence: r?.info?.vence || '', fecha: r?.info?.fecha || '', limite: r?.info?.limite || 0 };
  troca2(`<div class="hd"><h2>${id ? 'Editar cartão' : 'Novo cartão'}</h2><button type="button" class="ic" id="c2x" aria-label="Fechar">${ic('x')}</button></div><label>Nome do cartão<input class="fld" id="kn" maxlength="30" autocomplete="off" placeholder="Ex.: Mercado Pago" value="${esc(c.nome)}"></label>
<div class="c2"><label>Dia do vencimento<input class="fld" id="kv" type="number" inputmode="numeric" min="1" max="31" value="${c.vence}"></label><label>Dia do fechamento<input class="fld" id="kf" type="number" inputmode="numeric" min="1" max="31" value="${c.fecha}"></label></div>
<label>Limite${mny('kl', c.limite)}</label><p class="est warn2" id="c2e" role="alert"></p><div class="ft"><button class="btn p">${id ? 'Salvar cartão' : 'Criar cartão'}</button></div>`);
  $('c2x').onclick = () => dl2.close(); $('kn').focus(); $('kl').oninput = e => { const q = cents(e.target.value); e.target.value = q ? brl(q) : ''; };
  dl2.querySelector('form').onsubmit = e => {
    e.preventDefault(); const nome = limpa($('kn').value), v = +$('kv').value, er = m => $('c2e').textContent = m; let f = +$('kf').value; const d = x => Number.isInteger(x) && x >= 1 && x <= 31;
    if (!nome) return er('Informe o nome do cartão.'); if (!d(v)) return er('Dia do vencimento: de 1 a 31.'); if (!f) f = v > 7 ? v - 7 : v + 23; if (!d(f)) return er('Dia do fechamento: de 1 a 31.'); if (f === v) return er('Fechamento e vencimento devem ser diferentes.');
    if (!demo && !live) return; const k = id || novoId(); dl2.close(); erroSalvar = false; grava('ajustes', idC(k), { faturas: {}, contas: [], ...(id ? c : {}), nome, vence: v, fecha: f, limite: cents($('kl').value) }); pronto(k);
  };
}

/* ---------- categorias ---------- */
const dl2 = $('dlg2'), mesmo = (a, b) => semAcento(a).trim().toLowerCase() === semAcento(b).trim().toLowerCase();
const docCats = (t, l) => ['ajustes', 'categorias', { saida: minhas('saida'), entrada: minhas('entrada'), [t]: l }];
function nomeRuim(t, n, menos) { return !n ? 'Informe o nome da categoria.' : [...cats(t), 'Empréstimos'].some(k => k !== menos && mesmo(k, n)) ? `Categoria "${n}" já existe.` : ''; }
function troca2(html) { dl2.innerHTML = `<form novalidate>${html}</form>`; if (!dl2.open) dl2.showModal(); }
// cria na hora, a partir do menu, e já deixa escolhida
function novaCat(t, pronto) {
  troca2(`<div class="hd"><h2>Nova categoria</h2><button type="button" class="ic" id="c2x" aria-label="Fechar">${ic('x')}</button></div><label>Nome<input class="fld" id="c2n" maxlength="30" autocomplete="off" placeholder="Ex.: ${t === 'entrada' ? 'comissão' : 'pets'}"></label><p class="est warn2" id="c2e" role="alert"></p><div class="ft"><button class="btn p">Criar</button></div>`);
  $('c2x').onclick = () => dl2.close(); $('c2n').focus();
  dl2.querySelector('form').onsubmit = e => { e.preventDefault(); const n = limpa($('c2n').value), er = nomeRuim(t, n); if (er) { $('c2e').textContent = er; return; } if (!demo && !live) return; dl2.close(); erroSalvar = false; grava(...docCats(t, [...minhas(t), n])); pronto(n); };
}
function telaCats(t) {
  const usa = n => [...L.values()].filter(d => d.tipo === t && (d.cat === n || Object.values(d.m || {}).some(o => o.cat === n))).length;
  troca2(`<div class="hd"><h2>Categorias</h2><button type="button" class="ic" id="c2x" aria-label="Fechar">${ic('x')}</button></div>${opt('c2t', [['saida', 'Saídas'], ['entrada', 'Entradas']], t)}
<div class="nova"><input class="fld" id="c2n" maxlength="30" autocomplete="off" aria-label="Nome da nova categoria" placeholder="Nova categoria"><button class="btn p">${ic('mais')}Criar</button></div><p class="est warn2" id="c2e" role="alert"></p>
${minhas(t).length ? `<fieldset><legend>Personalizadas</legend><div class="mcats">${minhas(t).map((n, i) => `<div><input class="fld" id="c2m${i}" maxlength="30" value="${esc(n)}" aria-label="Nome da categoria ${esc(n)}"><span class="hint">${usa(n) ? usa(n) + ' em uso' : 'sem uso'}</span><button type="button" class="ic" data-x="${i}" aria-label="Excluir ${esc(n)}">${ic('lixo')}</button></div>`).join('')}</div></fieldset>` : ''}
<fieldset><legend>Padrão</legend><div class="pcats">${Object.keys(t === 'entrada' ? CE : CS).map(n => `<span>${ic((t === 'entrada' ? CE : CS)[n])}${n}</span>`).join('')}</div></fieldset>`);
  const f = dl2.querySelector('form'), er = m => $('c2e').textContent = m, vai = (ch, m) => { if (muda(ch, m)) telaCats(t); };
  $('c2x').onclick = () => dl2.close();
  f.onsubmit = e => { e.preventDefault(); const n = limpa($('c2n').value), x = nomeRuim(t, n); if (x) return er(x); vai([docCats(t, [...minhas(t), n])], `Categoria ${n} criada`); $('c2n').focus(); };
  f.onchange = e => {
    if (e.target.name === 'c2t') return telaCats(e.target.value); if (!e.target.id.startsWith('c2m')) return;
    const a = minhas(t)[+e.target.id.slice(3)], n = limpa(e.target.value); if (n === a) return; const x = nomeRuim(t, n, a); if (x) { e.target.value = a; return er(x); }
    const ch = [docCats(t, minhas(t).map(k => k === a ? n : k))];
    for (const [id, d] of L) { const tem = d.cat === a && d.tipo === t, m = {}; let mm = false; for (const [k, o] of Object.entries(d.m || {})) { const z = o.cat === a && (o.tipo || d.tipo) === t; m[k] = z ? { ...o, cat: n } : o; mm ||= z; } if (tem || mm) ch.push(['lancamentos', id, { ...d, cat: tem ? n : d.cat, m }]); }
    if (t === 'saida') for (const [id, l] of E) if (l.cat === a) ch.push(['emprestimos', id, { ...l, cat: n }]);
    const g = aj().regras || {}, p = t === 'entrada' ? 'e:' : 's:', rg = {}; for (const k in g) if (k.startsWith(p) && g[k] === a) rg[k] = n; if (Object.keys(rg).length) ch.push(ajustes({ regras: rg }));
    vai(ch, `Categoria renomeada para ${n}`);
  };
  f.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const n = minhas(t)[+b.dataset.x], q = usa(n); vai([docCats(t, minhas(t).filter(k => k !== n))], `Categoria ${n} excluída`); };
}
// opção "+ Nova categoria…" dentro de qualquer menu de categoria
dlg.addEventListener('focusin', e => { if (e.target.tagName === 'SELECT') e.target.dataset.v = e.target.value; });
for (const ev of ['input', 'change']) dlg.addEventListener(ev, e => {
  const t = e.target; if (t.tagName !== 'SELECT') return; if (t.dataset.pula && ev === 'change') { delete t.dataset.pula; e.stopImmediatePropagation(); return; }
  if (t.value === '__novoc') {
    e.stopImmediatePropagation(); t.value = t.dataset.v || ''; if (ev === 'input') t.dataset.pula = 1; const k = +t.dataset.r;
    telaCartao(null, id => { const s = $(t.id); if (!s) return; if (F?.t === 'imp') { F.c.origem(k, id); return; } s.innerHTML = opCart(id); s.dataset.v = id; delete s.dataset.pula; s.dispatchEvent(new Event('input', { bubbles: true })); }, F?.t === 'imp' ? F.c.rs[k] : null); return;
  }
  if (t.value !== '__nova') { t.dataset.v = t.value; return; }
  e.stopImmediatePropagation(); t.value = t.dataset.v || 'Outros'; if (ev === 'input') t.dataset.pula = 1;
  const imp = F?.t === 'imp' && F.c.linhas[+t.id.slice(2)], tipo = imp ? (imp.r.cartao ? 'saida' : imp.tipo) : F?.t === 'emp' ? 'saida' : fv('tipo');
  novaCat(tipo, n => {
    const id = t.id; if (imp) F.c.lista(); const s = $(id); if (!s) return; if (!imp) s.innerHTML = opCat(tipo, n); s.value = n; s.dataset.v = n; delete s.dataset.pula;
    s.dispatchEvent(new Event(imp ? 'change' : 'input', { bubbles: true })); $(id)?.focus({ preventScroll: true });
  });
}, true);

/* ---------- importar extrato ---------- */
let bancos = null;
const aj = () => C.get('importacao') || { ignorados: [], regras: {} };
const ajustes = ({ ignorados = [], regras = {}, soltos = [] }) => { const a = aj(); return ['ajustes', 'importacao', { ...(soltos.length || a.soltos ? { soltos: [...new Set([...(a.soltos || []), ...soltos])].slice(-4000) } : {}), ignorados: [...new Set([...(a.ignorados || []), ...ignorados])].slice(-4000), regras: { ...a.regras, ...regras } }]; };
const cdn = (n, h) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/' + n; s.integrity = h; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('leitura de PDF exige internet; alternativa: baixar o extrato em CSV ou Excel')); }; document.head.append(s); });
async function lePDF(buf, nome) {
  if (!window.pdfjsLib) { await cdn('pdf.min.js', 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e'); await cdn('pdf.worker.min.js', 'sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2'); }
  let d; try { d = await pdfjsLib.getDocument({ data: buf, isEvalSupported: false }).promise; } catch (e) { throw new Error(e?.name === 'PasswordException' ? 'PDF protegido por senha' : 'PDF inválido'); }
  // lê na ordem do arquivo e na ordem visual, e fica com a que fecha com o saldo
  let t = '', g = ''; const lin = []; for (let p = 1; p <= d.numPages; p++) { const its = (await (await d.getPage(p)).getTextContent()).items.filter(i => i.str.trim()); t += its.map(i => i.str).join(' ') + ' '; g += its.map(i => [Math.round(i.transform[5] / 3), i.transform[4], i.str]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(i => i[2]).join(' ') + ' '; let y = null; for (const i of [...its].sort((a, b) => b.transform[5] - a.transform[5])) { if (y === null || y - i.transform[5] > 3) { lin.push([]); y = i.transform[5]; } lin[lin.length - 1].push(i); } }
  const linhas = lin.map(l => l.sort((a, b) => a.transform[4] - b.transform[4]).map(i => i.str).join(' '));
  const A = dePDF(t), B = dePDF(g); if (!A?.its.length && !B?.its.length) return faturaPDF(linhas, nome); return A && (confere(A) !== false && A.its.length || !B) ? A : B && confere(B) ? B : A && A.its.length >= (B?.its.length || 0) ? A : B;
}
async function leArquivo(f) {
  const buf = await f.arrayBuffer(), b = new Uint8Array(buf.slice(0, 5)), sig = String.fromCharCode(...b); let r;
  if (sig.startsWith('%PDF')) r = await lePDF(buf, f.name); else if (sig.startsWith('PK')) r = await deXLSX(buf);
  else { const t = decodifica(buf); r = /<OFX>|OFXHEADER/i.test(t) ? deOFX(t) : deLinhas(linhasCSV(t), f.name); }
  if (!r?.its.length) throw new Error('nenhuma movimentação encontrada'); return comIds(r);
}
function telaExtrato(erro, cid) {
  abre({ t: 'arq' }, `${cab(cid ? 'Importar fatura do ' + esc(cartoes().get(cid)?.nome) : 'Importar extrato ou fatura')}<label class="solta" id="solta">${ic('sobeArq')}<b>Selecionar arquivos</b><span class="hint">CSV, Excel, OFX ou PDF</span><input type="file" id="farq" multiple accept=".csv,.txt,.ofx,.xlsx,.pdf"></label><p class="est warn2" role="alert" id="farqe">${esc(erro || '')}</p>`);
  const z = $('solta'), vai = async fs => { if (!fs.length) return; $('farqe').textContent = ''; z.classList.add('lendo'); const rs = [], er = []; for (const f of fs) { try { rs.push(await leArquivo(f)); } catch (e) { er.push(`${f.name}: ${e.message || 'arquivo inválido'}.`); } } if (F?.t !== 'arq') return; z.classList.remove('lendo'); if (!rs.length) { $('farqe').textContent = er.join(' '); return; } if (cid) for (const o of rs) { o.cartao = true; o.cid = cid; } const c = classifica(rs); c.avisos.push(...er); revisa(c); };
  $('farq').onchange = e => vai([...e.target.files]); z.ondragover = e => { e.preventDefault(); z.classList.add('sobre'); }; z.ondragleave = () => z.classList.remove('sobre'); z.ondrop = e => { e.preventDefault(); z.classList.remove('sobre'); vai([...e.dataTransfer.files]); };
}
// compara com o que já existe: já importado, conta em aberto que casa, ou possível repetido
function classifica(rs) {
  const vistos = new Set(aj().ignorados || []), usados = new Set(), avisos = [], linhas = [], cds = cartoes(), grupos = new Map(); let ja = 0;
  for (const d of L.values()) { d.ext?.forEach(x => vistos.add(x)); for (const o of Object.values(d.m || {})) o.ext?.forEach(x => vistos.add(x)); } for (const e of [...E.values(), ...cds.values()]) e.ext?.forEach(x => vistos.add(x)); for (const c of cds.values()) c.pagos?.forEach(p => vistos.add(p.id));
  const lista = itens(ymI(ymHoje()) + 3).filter(k => k.kind !== 'extra' && !k.banco), det = itensDet(ymI(ymHoje()) + 3);
  for (const r of rs) if (r.cartao && r.cid === undefined) r.cid = [...cds].find(([, c]) => c.contas?.includes(r.conta))?.[0] || [...cds].find(([, c]) => { const a = chaveDesc(c.nome), b = chaveDesc(r.conta.replace(/\(cart[aã]o\)/i, '')); return a.length > 3 && (b.includes(a) || a.includes(b) && b.length > 3); })?.[0] || (r.info?.vence && r.info?.fecha && ![...cds.values()].some(c => !c.contas?.length) ? 'novo' : '');
  // compras de cartão importadas antes de o cartão existir: voltam para a conferência e vão para a fatura
  const velhos = new Map(), soltos = new Set(aj().soltos || []); for (const [id, d] of L) if (d.rep === 'nao' && d.ext?.length === 1 && !soltos.has(d.ext[0])) velhos.set(d.ext[0], id);
  const temCartao = rs.some(r => r.cartao), pal = t => semAcento(t).toLowerCase().split(/[^a-z]+/).filter(p => p.length > 3);
  for (const r of rs) {
    if (r.cartao && cds.get(r.cid)?.banco) { avisos.push(`Cartão ${cds.get(r.cid).nome}: sincronizado com o banco, arquivo ignorado.`); ja += r.its.length; continue; }
    if (confere(r) === false) avisos.push(`${r.conta}: soma diferente do saldo do extrato.`);
    const cd = r.cartao ? cds.get(r.cid) || (r.cid === 'novo' ? r.info : null) : null, inv = r.cartao && r.its.filter(i => i.valor > 0).length > r.its.length / 2 ? -1 : 1;
    if (r.aprox) avisos.push(`Fatura em PDF, leitura aproximada: total ${brl(-r.its.reduce((s, i) => s + Math.min(0, i.valor * inv), 0))}.`);
    const pool = r.cartao ? det.filter(k => k.cartao && k.cartao === r.cid) : lista, ref = cd && (r.refFat || faturaDe(r.its.reduce((m, i) => i.data > m ? i.data : m, ''), cd)), tol = v => Math.max(50, v * .015);
    for (const i of r.its) {
      const vid = r.cartao && velhos.get(i.id), vd = vid && L.get(vid), velho = vd && (!vd.cartao || i.parc?.n > 1) ? vid : null; velhos.delete(i.id);
      if (vistos.has(i.id) && !velho) { ja++; continue; } vistos.add(i.id);
      const val = i.valor * inv, tipo = val > 0 ? 'entrada' : 'saida', v = Math.abs(val), s = semAcento(i.desc).toLowerCase(), x = { i, r, tipo, v, on: true, cat: categoria({ desc: i.desc, valor: r.cartao ? -1 : val }, aj().regras), rend: r.pre === 'mp' && tipo === 'entrada' && /^rendimento/.test(s) };
      if (velho) { x.velho = velho; x.cat = vd.cat; x.nota = 'Mover para a fatura'; }
      linhas.push(x); const livre = k => !usados.has(k.key), dist = k => Math.abs(diasEntre(k.data, i.data)), perto = (n, fn) => pool.filter(k => (k.estorno ? 'entrada' : k.tipo) === tipo && Math.abs(k.valor) === v && livre(k) && fn(k) && dist(k) <= n).sort((a, b) => dist(a) - dist(b))[0];
      // compra parcelada
      if (velho && tipo === 'entrada') continue;
      const p = tipo === 'saida' && (i.parc?.n > 1 ? { ...i.parc, nome: parcelaNo(i.desc, true)?.nome || i.desc } : parcelaNo(i.desc, r.cartao, i.data));
      if (p) {
        x.p = p; x.chave = chaveDesc(p.nome) + '|' + p.n; const mesmoIni = q => Math.abs(ymI(q) - (ymI(i.data) - (p.k - 1))) <= 1 || Math.abs(ymI(q) - ymI(i.data)) <= 1 && r.pre !== 'of', nu = id => !usados.has(id + ':' + p.k);
        const tem = [...E].find(([id, l]) => l.parc === x.chave && (l.cartao || '') === (r.cartao ? r.cid : '') && Math.abs(l.parcela - v) <= tol(v) && mesmoIni(l.inicio) && nu(id))?.[0] || pool.find(k => k.kind === 'emp' && k.parc[0] === p.k && k.parc[1] === p.n && Math.abs(k.valor - v) <= tol(v) && nu(k.id))?.id;
        if (tem) { usados.add(tem + ':' + p.k); x.emp = tem; x.nota = `Parcela ${p.k} de ${p.n}`; continue; }
        // data igual à da compra (o banco repete a data original em toda parcela) ou data da própria parcela
        const salto = ref ? ymI(ref) - ymI(faturaDe(i.data, cd)) : 0, daCompra = !i.parc && r.pre !== 'of' && r.cartao && p.k > 1 && salto > 0 && salto >= p.k - 1;
        x.inicio = daCompra ? i.data : diaEm(ymI(i.data) - (p.k - 1), +i.data.slice(8));
        const gs = grupos.get(r.conta + x.chave) || []; let gp = gs.find(q => !q.ks.has(p.k) && Math.abs(q.v - v) <= tol(v) && Math.abs(ymI(q.ini) - ymI(x.inicio)) <= 1); if (!gp) { gp = { ks: new Map(), v, ini: x.inicio }; gs.push(gp); grupos.set(r.conta + x.chave, gs); } gp.ks.set(p.k, x); x.grupo = gp;
        x.nota = `Parcela ${p.k} de ${p.n} · total ${brl(v * p.n)}`; continue;
      }
      if (velho) continue;
      const casa = perto(10, k => r.cartao ? k.kind === 'lanc' && k.rep !== 'nao' : !k.pago && (k.kind !== 'emp' || k.k === (E.get(k.id).pagas || 0) + 1)), rep = !casa && perto(3, k => r.cartao ? k.kind === 'lanc' : k.pago);
      // contas mensais mudam um pouco de valor (salário com desconto, luz): casa também por valor parecido
      const quase = !casa && !rep && (!r.cartao && /fatura|cartao de credito/.test(s) && lista.filter(k => k.kind === 'fat' && !k.pago && livre(k) && dist(k) <= 12).sort((a, b) => dist(a) - dist(b))[0] || pool.filter(k => k.kind === 'lanc' && k.rep === 'mes' && (r.cartao || !k.pago) && k.tipo === tipo && livre(k) && dist(k) <= 7 && (k.cat === 'Salário' && Math.abs(k.valor - v) <= k.valor * .15 || Math.abs(k.valor - v) <= k.valor * .35 && (!['Outros', 'Mercado', 'Transporte', 'Lazer', 'Compras'].includes(k.cat) && k.cat === x.cat && pal(k.desc).some(q => pal(i.desc).includes(q)) || pal(k.desc).some(q => q.length > 4 && pal(i.desc).includes(q))))).sort((a, b) => Math.abs(a.valor - v) - Math.abs(b.valor - v))[0]);
      if (casa || quase) { x.casa = casa || quase; usados.add(x.casa.key); x.nota = x.casa.kind === 'fat' ? `Pagamento da ${x.casa.desc} de ${mesC(x.casa.slot)}${v < x.casa.falta - 100 ? `; restam ${brl(x.casa.falta - v)}` : ''}` : `${r.cartao ? 'Já previsto' : (tipo === 'entrada' ? 'Recebimento' : 'Pagamento')}: ${x.casa.desc}${quase && quase.valor !== v ? ` · previsto ${brl(quase.valor)}` : ''}`; }
      else if (rep) { usados.add(rep.key); x.on = false; x.nota = `Possível repetição: ${rep.desc}, ${dataBR(rep.data).slice(0, 5)}`; }
      else if (r.cartao && tipo === 'entrada' && !/estorno|reembolso|devolu|cancel|credito de|desconto/.test(s) || (temCartao || cds.size) && !r.cartao && /fatura|cartao de credito/.test(s)) { x.on = false; x.nota = 'Pagamento de fatura'; }
      else if (/dinheiro (reservado|retirado)|reserva(do)? por|cofrinho/.test(s)) { x.on = false; x.nota = 'Reserva na própria conta'; }
      if (r.cartao && tipo === 'entrada' && x.on) x.nota ||= 'Estorno';
    }
  }
  linhas.sort((a, b) => a.i.data < b.i.data ? 1 : a.i.data > b.i.data ? -1 : 0);
  return { rs, linhas, avisos, ja, contas: [...new Set(rs.map(r => r.conta))], ok: rs.some(r => confere(r) === true) && !avisos.length, novos: linhas.filter(x => !x.velho).length, velhos: linhas.filter(x => x.velho).length, juntar: true };
}
function revisa(c) {
  const ls = () => c.juntar ? c.linhas.filter(x => !x.rend) : c.linhas, rd = c.linhas.filter(x => x.rend);
  const opts = opCat; c.lista = () => lista(); c.origem = (k, id) => { const o = c.rs[k]; o.cartao = id !== 'conta'; o.cid = o.cartao ? id : undefined; if (!o.cartao) delete o.cid; const n = classifica(c.rs); n.avisos.push(...c.avisos.filter(a => a.includes(': ') && !n.avisos.includes(a) && /\.(csv|pdf|ofx|xlsx|txt): /i.test(a))); revisa(n); };
  const orig = c.linhas.length ? c.rs.map((o, k) => !c.linhas.some(x => x.r === o) ? '' : `<label class="orig"><span>${c.rs.length > 1 ? 'Origem: ' + esc(o.conta || 'Arquivo') : 'Origem'}</span><select class="fld" id="or${k}" data-r="${k}" data-v="${esc(o.cartao ? o.cid : 'conta')}">${o.cartao && !o.cid ? '<option value="">Escolha o cartão…</option>' : ''}<option value="conta" ${o.cartao ? '' : 'selected'}>Conta (Pix, débito, saldo)</option>${o.info?.vence && o.info?.fecha ? `<option value="novo" ${o.cid === 'novo' ? 'selected' : ''}>Cartão novo: ${esc(o.info.nome || o.conta)}, vence dia ${o.info.vence}</option>` : ''}${[...cartoes()].map(([id, x]) => `<option value="${esc(id)}" ${o.cid === id ? 'selected' : ''}>Cartão ${esc(x.nome)}</option>`).join('')}<option value="__novoc">+ Novo cartão…</option></select></label>`).join('') : '';
  abre({ t: 'imp', c }, `${cab(c.linhas.length ? 'Revisar importação' : 'Nenhuma movimentação nova')}
<p class="sub">${esc(c.contas.join(', '))}${c.ok ? ' · saldo conferido' : ''}${c.ja ? ` · ${c.ja} já importad${c.ja > 1 ? 'as' : 'a'}` : ''}</p>${c.avisos.map(a => `<p class="warn" style="margin:0">${esc(a)}</p>`).join('')}
${orig}${rd.length > 1 ? `<label class="junta"><input type="checkbox" id="junta" ${c.juntar ? 'checked' : ''}><span>Juntar ${rd.length} rendimentos em um lançamento por mês <b>+ ${brl(rd.reduce((a, x) => a + x.v, 0))}</b></span></label>` : ''}
${c.linhas.length ? '<div class="imps" id="imps"></div>' : ''}<div class="ft">${c.linhas.length ? '<button type="button" class="btn" data-a="fecha">Cancelar</button><button class="btn p" id="impb"></button>' : '<button type="button" class="btn p" data-a="fecha">Fechar</button>'}</div>`);
  dlg.classList.add('larga'); if (!c.linhas.length) return; if (rd.length < 2) c.juntar = false;
  const lista = () => { $('imps').innerHTML = ls().map(x => { const n = c.linhas.indexOf(x); return `<div class="imp ${x.on ? '' : 'off'}"><input type="checkbox" id="ck${n}" ${x.on ? 'checked' : ''} aria-label="Importar ${esc(x.i.desc)}"><label for="ck${n}"><b>${esc(x.i.desc)}</b><small>${dataBR(x.i.data).slice(0, 5)}${c.contas.length > 1 ? ' · ' + esc(x.i.conta) : ''}${x.nota ? ` · <em>${esc(x.nota)}</em>` : ''}</small></label>${x.casa || x.emp ? `<select id="cs${n}" aria-label="O que é esta movimentação"><option>${esc(x.casa?.desc || E.get(x.emp)?.nome)}</option><option value="nao">Lançamento separado</option></select>` : `<select id="ct${n}" aria-label="Categoria">${opts(x.r.cartao ? 'saida' : x.tipo, x.cat)}${x.grupo ? '<option value="__avista">À vista</option>' : ''}</select>`}<span class="vl ${x.tipo === 'entrada' ? 'in' : ''}">${x.tipo === 'entrada' ? '+ ' : ''}${brl(x.v)}</span></div>`; }).join(''); };
  const bt = () => { const n = c.linhas.filter(x => x.on).length, sem = c.rs.some(o => o.cartao && !o.cid && c.linhas.some(x => x.r === o)); $('impb').disabled = !n || sem; $('impb').textContent = sem ? 'Selecione o cartão' : n && c.linhas.every(x => x.velho) ? `Mover ${n} compra${n > 1 ? 's' : ''} para o cartão` : n ? `Importar ${n} movimentaç${n > 1 ? 'ões' : 'ão'}` : 'Nenhuma seleção'; };
  lista(); bt();
  dlg.querySelector('form').onchange = e => { const t = e.target, n = +t.id.slice(2); if (t.id.startsWith('or')) return void (t.value !== '' && c.origem(n, t.value)); if (t.value === '__avista') { const x = c.linhas[n], y = $('imps').scrollTop; x.grupo.ks.delete(x.p.k); x.grupo = null; x.nota = ''; lista(); $('imps').scrollTop = y; return; } if (t.id === 'junta') { c.juntar = t.checked; lista(); } else if (t.id.startsWith('ck')) { c.linhas[n].on = t.checked; t.closest('.imp').classList.toggle('off', !t.checked); } else if (t.id.startsWith('cs')) { if (t.value === 'nao') { const x = c.linhas[n], y = $('imps').scrollTop; x.casa = x.emp = null; x.nota = ''; lista(); $('imps').scrollTop = y; $('ct' + n)?.focus({ preventScroll: true }); } } else if (t.id.startsWith('ct')) { const x = c.linhas[n], k = chaveDesc(x.i.desc); x.cat = t.value; x.mudou = true; if (k) for (const y of c.linhas) if (y !== x && !y.mudou && y.tipo === x.tipo && chaveDesc(y.i.desc) === k) y.cat = t.value; const s = $('imps').scrollTop; lista(); $('imps').scrollTop = s; $(t.id)?.focus({ preventScroll: true }); } bt(); };
}
function importa() {
  const c = F.c, ch = new Map(), pega = (co, id) => ch.get(co + '/' + id)?.[2] || col(co).get(id), poe = (co, id, d) => ch.set(co + '/' + id, [co, id, d]), regras = {}, conta = {};
  // cartões: cria o que veio do banco, lembra a origem e puxa compras antigas dela
  const deixa = new Set(c.linhas.filter(x => x.velho && !x.on).map(x => x.velho)), tira = x => x.velho && poe('lancamentos', x.velho, null);
  for (const o of c.rs) if (o.cartao && c.linhas.some(x => x.r === o)) {
    if (o.cid === 'novo') { o.cid = novoId(); poe('ajustes', idC(o.cid), { nome: o.info.nome || o.conta, vence: o.info.vence, fecha: o.info.fecha, limite: o.info.limite || 0, faturas: {}, contas: [] }); }
    const cd = pega('ajustes', idC(o.cid)); if (!cd) return; if (o.conta && o.pre !== 'fat' && !(cd.contas || []).includes(o.conta)) { poe('ajustes', idC(o.cid), { ...cd, contas: [...(cd.contas || []), o.conta] }); for (const [id, d] of L) if (d.conta === o.conta && !d.cartao && d.ext && d.tipo === 'saida' && d.rep === 'nao' && !deixa.has(id)) poe('lancamentos', id, { ...d, cartao: o.cid, m: { [d.data.slice(0, 7)]: { pago: diaEm(ymI(faturaDe(d.data, cd)), cd.vence) < hoje() } } }); }
  }
  const cdDe = x => x.r.cartao ? pega('ajustes', idC(x.r.cid)) : null, vencida = (data, cd) => diaEm(ymI(faturaDe(data, cd)), cd.vence) < hoje(), feitos = new Set(); let irC = null;
  for (const x of c.linhas) {
    if (!x.on) continue; const { i, tipo, v } = x, ym = i.data.slice(0, 7), cd = cdDe(x); if (cd) { const f = faturaDe(i.data, cd); irC ||= { card: x.r.cid, fs: {} }; if (irC.card === x.r.cid) irC.fs[f] = (irC.fs[f] || 0) + 1; } else conta[ym] = (conta[ym] || 0) + 1;
    if (x.mudou && chaveDesc(i.desc)) regras[(tipo === 'entrada' && !cd ? 'e:' : 's:') + chaveDesc(i.desc)] = x.cat;
    if (x.emp) { const l = pega('emprestimos', x.emp), k = x.p.k, d = diaEm(ymI(l.inicio) + k - 1, +l.inicio.slice(8)); poe('emprestimos', x.emp, { ...l, pagas: Math.max(l.pagas || 0, cd && !vencida(d, cd) ? k - 1 : k), parc: l.parc || x.chave, ext: [...(l.ext || []), i.id] }); tira(x); }
    else if (x.grupo) {
      if (feitos.has(x.grupo)) continue; feitos.add(x.grupo); const xs = [...x.grupo.ks.values()].filter(y => y.on), u = xs.reduce((a, b) => b.p.k > a.p.k ? b : a), d = diaEm(ymI(u.inicio) + u.p.k - 1, +u.inicio.slice(8));
      poe('emprestimos', novoId() + ch.size, parcelado({ nome: u.p.nome, v: u.v, n: u.p.n, inicio: u.inicio, cat: x.cat, cartao: cd ? x.r.cid : '', pagas: cd && !vencida(d, cd) ? u.p.k - 1 : u.p.k, parc: u.chave, ext: xs.map(y => y.i.id) }, cd)); xs.forEach(tira);
    } else if (x.casa) {
      const k = x.casa; if (k.kind === 'fat') { const a = pega('ajustes', idC(k.id)); poe('ajustes', idC(k.id), { ...a, pagos: [...(a.pagos || []), { id: i.id, data: i.data, valor: v, fat: k.slot }] }); if (v >= k.falta - 100) for (const [co, id, d] of pagaFat(k.id, k.slot, true)) { const q = pega(co, id); poe(co, id, co === 'ajustes' ? { ...q, faturas: { ...q.faturas, [k.slot]: true } } : { ...q, pagas: Math.max(q.pagas || 0, d.pagas) }); } }
      else if (k.kind === 'emp') { const l = pega('emprestimos', k.id); poe('emprestimos', k.id, { ...l, pagas: Math.max(l.pagas || 0, k.k), ext: [...(l.ext || []), i.id] }); }
      else { const d = pega('lancamentos', k.id), m = d.m || {}; poe('lancamentos', k.id, { ...d, m: { ...m, [k.slot]: { ...m[k.slot], pago: cd ? vencida(i.data, cd) : true, ...(v !== Math.abs(k.valor) ? { valor: v } : {}), ext: [...(m[k.slot]?.ext || []), i.id] } } }); }
    } else if (x.rend && c.juntar) { const id = 'rend-' + ym, d = pega('lancamentos', id); poe('lancamentos', id, d ? { ...d, valor: d.valor + v, data: d.data > i.data ? d.data : i.data, ext: [...(d.ext || []), i.id] } : { tipo, desc: 'Rendimentos ' + i.conta, valor: v, data: i.data, cat: 'Rendimentos', rep: 'nao', m: { [ym]: { pago: true } }, ext: [i.id], conta: i.conta }); }
    else if (x.velho) { const d = L.get(x.velho); poe('lancamentos', x.velho, { ...d, cat: x.cat, cartao: x.r.cid, m: { [d.data.slice(0, 7)]: { pago: vencida(d.data, cd) } } }); }
    else poe('lancamentos', novoId() + ch.size, { tipo, desc: i.desc.slice(0, 80), valor: v, data: i.data, cat: x.cat, rep: 'nao', m: { [ym]: { pago: cd ? vencida(i.data, cd) : true } }, ext: [i.id], conta: i.conta, ...(cd ? { cartao: x.r.cid } : {}) });
  }
  const n = c.linhas.filter(x => x.on).length, fora = c.linhas.filter(x => !x.on && !x.velho).map(x => x.i.id), fica = c.linhas.filter(x => !x.on && x.velho).map(x => x.i.id), alvo = Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!n) return;
  const a = ajustes({ ignorados: fora, regras, soltos: fica }); ch.set('a', a);
  F = null; fechaDlg(); bancos = null; if (alvo) S.ym = alvo; S.sel = null; S.f = 'todos'; S.cat = S.q = ''; anima = 'sobe';
  if (muda([...ch.values()], `${n} movimentaç${n > 1 ? 'ões importadas' : 'ão importada'}`)) { festa(innerWidth / 2, innerHeight * .35, 46); const vai = irC && (!alvo || c.linhas.some(x => x.velho)) ? 'cartoes' : 'lancamentos'; if (irC) { S.card = irC.card; S.fat = Object.entries(irC.fs).sort((a, b) => b[1] - a[1])[0][0]; S.cf = 'todas'; } if (S.tab !== vai) ir(vai); else render(); }
}
// em qual fatura o banco colocou a compra: pelo número da fatura; perto do fechamento, por já estar fechada ou não
function fatBanco(i, cd, confia) {
  if (i.f) return i.f; const f0 = faturaDe(i.data, cd); if (!confia || !i.s) return f0;
  const at = faturaDe(hoje(), cd), ult = iYm(ymI(at) - 1);
  for (const F of [iYm(ymI(f0) - 1), f0, iYm(ymI(f0) + 1)]) {
    const n = Math.abs(diasEntre(fechamento(F, cd), i.data)); if (n > 2) continue;
    if (i.s === 'A' && F === ult) return iYm(ymI(F) + 1); if (i.s === 'F' && (F === ult || i.k > 1 && n <= 1)) return F;
  }
  return f0;
}
// confere o que já está no gestor com o banco: fatura de cada compra, valor de cada parcela e pagamentos
function acerta(rs) {
  const ch = new Map(), pega = (co, id) => ch.has(co + '/' + id) ? ch.get(co + '/' + id)[2] : col(co).get(id), poe = (co, id, d) => ch.set(co + '/' + id, [co, id, d]), J = JSON.stringify;
  const doc = new Map(), emp = new Map(); for (const [id, d] of L) if (d.cartao && d.rep === 'nao' && d.ext?.length === 1) doc.set(d.ext[0], id); for (const [id, l] of E) if (l.cartao) l.ext?.forEach(x => emp.set(x, id));
  const solto = new Set(); for (const d of L.values()) d.ext?.forEach(x => solto.add(x));
  for (const r of rs) {
    const cid = r.cartao && [...cartoes()].find(([, c]) => c.contas?.includes(r.conta))?.[0]; if (!cid) continue;
    const cd = cartoes().get(cid), confia = r.its.some(i => i.s === 'F' && i.valor < 0), venceu = f => cd.faturas?.[f] === true || diaEm(ymI(f), cd.vence) < hoje(), porEmp = new Map(), quit = (st, n) => { let k = 0; while (k < n && venceu(iYm(st + k))) k++; return k; };
    for (const i of r.its) {
      const f = fatBanco(i, cd, confia), id = doc.get(i.id);
      if (id) { const d = pega('lancamentos', id); if (d.cartao === cid && (d.fat || faturaDe(d.data, cd)) !== f) poe('lancamentos', id, { ...d, fat: f, m: { [d.data.slice(0, 7)]: { pago: venceu(f) } } }); }
      const e = emp.get(i.id), p = i.parc; if (e && p) { const st = ymI(f) - p.k + 1, v = Math.abs(i.valor), g = porEmp.get(e) || []; let q = g.find(x => Math.abs(x.st - st) <= 1 && x.n === p.n && !x.rows.some(z => z[0] === p.k) && Math.abs(x.v - v) <= Math.max(50, v * .015)); if (!q) g.push(q = { st, v, n: p.n, rows: [] }); else if (q.rows.every(z => z[0] < p.k)) q.st = st; q.rows.push([p.k, v, i.id]); porEmp.set(e, g); }
    }
    const meus = [];
    for (const [id, g] of porEmp) g.sort((a, b) => b.rows.length - a.rows.length).forEach((q, x) => {
      const l0 = E.get(id), fora = new Set(g.slice(1).flatMap(y => y.rows.map(z => z[2]))), vals = { ...(x ? {} : l0.vals) }; q.rows.forEach(([k, v]) => vals[k] = v);
      const l = { ...l0, n: q.n, parcela: q.v, valor: q.v * q.n, fat1: iYm(q.st), vals, pagas: quit(q.st, q.n), ext: x ? q.rows.map(z => z[2]) : l0.ext.filter(z => !fora.has(z)) };
      if (x || Math.abs(ymI(l.inicio) - q.st) > 1) l.inicio = diaEm(q.st - (cd.vence > cd.fecha ? 0 : 1), +l0.inicio.slice(8)); const nid = x ? 'p' + q.rows[0][2].replace(/[^\w-]/g, '') : id; poe('emprestimos', nid, l); meus.push([nid, q.st, q.n, new Set()]);
    });
    for (const i of r.fut || []) { if (!i.parc) continue; const v = Math.abs(i.valor), st = ymI(faturaDe(i.data, cd)) - i.parc.k + 1, m = meus.filter(([id, s, n, ks]) => s === st && n === i.parc.n && !ks.has(i.parc.k) && Math.abs(pega('emprestimos', id).parcela - v) <= Math.max(50, v * .015)).sort((a, b) => Math.abs(pega('emprestimos', a[0]).parcela - v) - Math.abs(pega('emprestimos', b[0]).parcela - v))[0]; if (m) { m[3].add(i.parc.k); const l = pega('emprestimos', m[0]); poe('emprestimos', m[0], { ...l, vals: { ...l.vals, [i.parc.k]: v } }); } }
    // o mesmo pagamento aparece na conta (saiu) e no cartão (recebido): fica um só
    const ehPg = (i, re) => re.test(semAcento(i.desc).toLowerCase()) && !solto.has(i.id), daConta = rs.filter(b => !b.cartao && b.grupo && b.grupo === r.grupo).flatMap(b => b.its.filter(i => i.valor < 0 && ehPg(i, /pag.*fatura|fatura.*cart/)));
    const doCartao = r.its.filter(i => i.valor > 0 && ehPg(i, /pagamento/)), antes = new Map((cd.pagos || []).map(p => [p.id, p])), pg = [], some = new Set();
    for (const i of daConta) {
      const v = -i.valor, par = doCartao.filter(q => !some.has(q.id) && q.valor === v && Math.abs(diasEntre(q.data, i.data)) <= 4).sort((a, b) => Math.abs(diasEntre(a.data, i.data)) - Math.abs(diasEntre(b.data, i.data)))[0]; if (par) some.add(par.id);
      const f = antes.get(i.id)?.fat || par && antes.get(par.id)?.fat; pg.push({ id: i.id, data: i.data, valor: v, ...(f ? { fat: f } : {}) }); some.add(i.id);
    }
    for (const i of doCartao) if (!some.has(i.id)) { const f = antes.get(i.id)?.fat; pg.push({ id: i.id, data: i.data, valor: i.valor, ...(f ? { fat: f } : {}) }); some.add(i.id); }
    const novos = pg.filter(p => !antes.has(p.id));
    for (const p of cd.pagos || []) if (!some.has(p.id)) { const k = p.mao ? novos.findIndex(q => q.valor === p.valor && Math.abs(diasEntre(p.data, q.data)) <= (p.ajuste ? 12 : 4)) : -1; if (k >= 0) { if (p.fat) novos[k].fat = p.fat; novos.splice(k, 1); } else pg.push(p); }
    pg.sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.id < b.id ? -1 : 1);
    if (pg.length !== (cd.pagos || []).length || J(pg) !== J(cd.pagos || [])) poe('ajustes', idC(cid), { ...pega('ajustes', idC(cid)), pagos: pg });
  }
  for (const par of acheInt()) for (const id of par) poe('lancamentos', id, { ...L.get(id), interna: true });
  const mudou = [...ch.values()].filter(([co, id, d]) => J(col(co).get(id) || null) !== J(d)); if (mudou.length) muda(mudou, 'Dados do banco atualizados');
}
let doBanco = null, semCartao = [], pedeSync = false;
// arquivo deixado pelo "Sincronizar Bancos.bat": cada cartão vira um espelho do banco. Nada é somado ao que já existia, tudo é trocado.
addEventListener('bancos', e => {
  if (!live && !demo) return void setTimeout(() => dispatchEvent(new CustomEvent('bancos', { detail: e.detail })), 300);
  if (demo) return;
  try { ultimo = e.detail; ligaCartoes(); } catch (x) { console.error(x); }
});
let ultimo = null;
function ligaCartoes() {
  const o = ultimo, J = JSON.stringify, cs = cartoes(), livres = new Set(cs.keys()); if (!o) return; semCartao = []; pedeSync = false;
  for (const a of o.contas || []) {
    if (a.tipo !== 'CREDIT') continue; const nome = limpa(a.conta) || 'Cartão', curto = nome.replace(/ ?\(cart[aã]o\)/i, '');
    const vazio = !(a.itens || []).length && !a.usado; if (vazio && ![...cs.values()].some(c => c.contas?.includes(nome))) continue;
    const ch = t => chaveDesc(t), id = [...livres].find(k => cs.get(k).contas?.includes(nome)) || [...livres].find(k => !cs.get(k).contas?.length && ch(cs.get(k).nome).length > 3 && (ch(curto).includes(ch(cs.get(k).nome)) || ch(curto).length > 3 && ch(cs.get(k).nome).includes(ch(curto))));
    if (!id) { semCartao.push({ conta: nome, pre: 'of', info: { nome: curto, vence: +a.vence || '', fecha: +a.fecha && +a.fecha !== +a.vence ? +a.fecha : '', limite: +a.limite || 0 } }); continue; }
    livres.delete(id); if (!Number.isInteger(a.usado)) { pedeSync = true; continue; }
    const c = cs.get(id), b = montaBanco(o, a), rg = aj().regras; if (!dataOk(b.em)) continue; b.itens = b.itens.map(i => ({ ...i, desc: limpa(i.desc) || 'Sem descrição', cat: categoria({ desc: i.desc, valor: -1 }, rg) }));
    // o valor digitado vale até o banco mandar dados novos
    if (c.banco?.conf && c.banco.em === b.em && c.banco.hora === b.hora) b.conf = c.banco.conf;
    const nv = { ...c, contas: [...new Set([...(c.contas || []), nome])], banco: b }; if (b.limite) nv.limite = b.limite;
    const x = espelho(nv, b); nv.desde = c.desde || x.at; nv.hist = { ...c.hist }; nv.hist[x.at] = { v: Math.max(0, x.valor) };
    const pg = x.pagosAnt.reduce((q, p) => q + p.valor, 0); if (x.fechada || pg && x.ant >= nv.desde) nv.hist[x.ant] = { v: x.fechada + pg };
    if (J(nv) !== J(c)) { erroSalvar = false; grava('ajustes', idC(id), nv); }
  }
  if (!abriu && !L.size && !E.size && comBanco() && S.tab === 'lancamentos') { abriu = true; ir('cartoes'); } abriu = true;
  render(); nota();
}
let abriu = false;

/* ---------- ações ---------- */
const ir = t => { if (location.hash !== '#' + t) location.hash = t; else render(); };
const acha = k => (itens(hz()), cache.internas.find(i => i.key === k)) || itensDet(hz()).find(i => i.key === k) || itens(hz()).find(i => i.key === k);
const A = {
  mes(v) { anima = v > S.ym ? 'vai' : v < S.ym ? 'vem' : ''; S.ym = v; S.sel = null; render(); },
  irmes(v) { S.ym = v; S.sel = null; ir('lancamentos'); },
  atraso() { const i = itens(0).find(x => isS(x) && atras(x)); S.ym = i.ym; S.sel = i.key; S.f = 'pagar'; S.cat = S.q = ''; render(); },
  filtro(v) { S.f = v; S.sel = null; foco(painel); }, sel(v) { S.sel = narrow.matches && S.sel === v ? null : v; foco(painel); },
  novo(v, b) { formLanc({ p: b.dataset.p }); }, edit(v) { formLanc({ key: v }); },
  pagar(v, b) {
    const i = itens(hz()).find(x => x.key === v) || acha(v); if (!i || i.kind === 'pgf') return; if (!i.pago) { const q = b.getBoundingClientRect(); festa(q.left + Math.min(q.width / 2, 40), q.top + q.height / 2); } if (!narrow.matches) S.sel = v;
    if (i.kind === 'fat') { muda(pagaFat(i.id, i.slot, !i.pago), `${i.desc}: ${i.pago ? 'em aberto' : 'paga'}`); return; }
    if (i.kind === 'emp') { const l = E.get(i.id), n = i.pago ? i.k - 1 : i.k, q = Math.abs(n - (l.pagas || 0)); muda([['emprestimos', i.id, { ...l, pagas: n }]], q > 1 ? `${q} parcelas ${i.pago ? 'desmarcadas' : 'marcadas como pagas, até a ' + i.k}` : i.pago ? 'Parcela desmarcada' : `Parcela ${i.k} paga`); return; }
    const d = L.get(i.id), m = d.m || {}; muda([['lancamentos', i.id, { ...d, m: { ...m, [i.slot]: { ...m[i.slot], pago: !i.pago } } }]], `${i.desc}: ${i.pago ? 'em aberto' : isE(i) ? 'recebido' : 'pago'}`);
    if (!parado.matches) main.querySelector(`[data-k="c${CSS.escape(v)}"] i`)?.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], 380);
  },
  del(v) {
    const i = acha(v); if (i.rep === 'nao') { const x = L.get(i.id).ext; muda([['lancamentos', i.id, null], ...(x ? [ajustes({ ignorados: x })] : [])], 'Lançamento excluído'); return; }
    abre({ t: 'del', key: v }, `${cab('Excluir ' + esc(i.desc))}<button type="button" class="btn" data-a="delso" data-v="${esc(v)}">Só ${mes(i.ym)}</button><button type="button" class="btn d" data-a="delprox" data-v="${esc(v)}">${mes(i.ym)} e os próximos</button>`);
  },
  delso(v) { const i = acha(v), d = L.get(i.id), m = d.m || {}; if (muda([['lancamentos', i.id, { ...d, m: { ...m, [i.slot]: { skip: true, ...marca(m[i.slot]) } } }]], 'Excluído de ' + mes(i.ym))) fecha(); },
  delprox(v) { const i = acha(v), d = L.get(i.id); if (muda([['lancamentos', i.id, i.k === 1 ? null : corta(d, i.slot, i.k)]], 'Excluído deste mês em diante')) fecha(); },
  selparc(v) { antesP.clear(); S.pc = narrow.matches && S.pc === v ? '-' : v; S.pq = S.pd = 0; render(); }, pfiltro(v) { S.pf = v; S.pc = null; S.pq = S.pd = 0; render(); },
  catparc(v) { const p = parcelados().find(x => x.key === v); if (p) catCompra(p.nome, p.cat, p.chaves); },
  veremp(v) { const l = E.get(v); if (l && ehParc(l)) { S.pc = v; S.pf = 'todos'; ir('parcelados'); } else { S.loan = v; ir('emprestimos'); } }, novoemp() { formEmp({}); }, editemp(v) { formEmp({ id: v }); }, extra(v) { formExtra({ id: v }); },
  selemp(v) { antesP.clear(); S.loan = narrow.matches && S.loan === v ? '-' : v; S.extra = 0; render(); },
  parcela(v, b) { const l = E.get(v), a = amortizar(l), q = b.getBoundingClientRect(); a.faltam === 1 ? festa(innerWidth / 2, innerHeight / 2, 90) : festa(q.left + q.width / 2, q.top); if (ehParc(l)) S.pc = v; else S.loan = v; muda([['emprestimos', v, { ...l, pagas: a.pagas + 1 }]], `Parcela ${a.pagas + 1} de ${a.total} paga`); },
  delemp(v) { muda([['emprestimos', v, null]], ehParc(E.get(v)) ? 'Compra excluída' : 'Empréstimo excluído'); },
  delextra(v, b) { const l = E.get(v); muda([['emprestimos', v, { ...l, extras: l.extras.filter(e => e.id !== b.dataset.e) }]], 'Pagamento extra excluído'); },
  interna(v) { const i = acha(v), d = L.get(i.id); S.sel = null; muda([['lancamentos', i.id, { ...d, interna: !d.interna }]], d.interna ? 'Incluído nos totais' : 'Transferência entre contas'); },
  conferir(v) { telaConfere(v, S.fat); },
  ligacard() { const q = semCartao[0]; if (q) telaCartao(null, id => { const c = cartoes().get(id); grava('ajustes', idC(id), { ...c, contas: [q.conta] }); S.card = id; S.fat = null; ligaCartoes(); ir('cartoes'); }, q); },
  sinc() { window.gestor?.sincroniza(); },
  novocard() { telaCartao(null, id => { S.card = id; S.fat = null; ir('cartoes'); }); }, editcard(v) { telaCartao(v, () => { if (ultimo) ligaCartoes(); else render(); }); },
  pagoparte(v) { telaParte(v, S.fat); }, delpg(v, b) { const c = cartoes().get(v); muda([['ajustes', idC(v), { ...c, pagos: c.pagos.filter(p => p.id !== b.dataset.e) }]], 'Pagamento excluído'); },
  delcard(v) { const c = cartoes().get(v); S.card = null; muda([['ajustes', idC(v), null]], `Cartão ${c.nome} excluído`); },
  selcard(v) { anima = 'vai'; S.card = v; S.fat = null; antesP.clear(); render(); }, fatura(v) { anima = !S.fat || v > S.fat ? 'vai' : 'vem'; S.fat = v; render(); }, cfiltro(v) { S.cf = v; render(); },
  pagafat(v, b) { const f = S.fat, i = itens(hz()).find(x => x.key === v + '|f' + f), pg = !!i?.pago; if (!i) return; if (!pg) { const q = b.getBoundingClientRect(); festa(q.left + q.width / 2, q.top, 30); } muda(pagaFat(v, f, !pg), `Fatura de ${mesC(f)}: ${pg ? 'em aberto' : 'paga'}`); },
  verfat(v) { const [id, f] = v.split('|f'); S.card = id; S.fat = f; ir('cartoes'); }, vercard(v) { S.card = v; S.fat = null; ir('cartoes'); }, compra() { formLanc({ cartao: S.card }); },
  abrec(v) { const i = acha(v); if (i.kind === 'compra') telaCompra(v); else if (i.kind === 'lanc') formLanc({ key: v }); else A.veremp(i.id); },
  range(v) { anima = 'sobe'; S.range = v; render(); }, ano(v) { anima = 'sobe'; S.ano += +v; render(); }, fecha, descarta, cats() { telaCats(S.f === 'entradas' ? 'entrada' : 'saida'); }, extrato(v) { telaExtrato('', v); }, bancos() { if (bancos) revisa(classifica(bancos.rs)); }, bancosdepois() { bancos = null; nota(); },
  demo() { real = [L, E]; realC = C; C = new Map(); demo = true; anima = 'sobe'; [L, E, C] = exemplo(); cache = null; S.ym = ymHoje(); S.sel = S.loan = S.card = S.fat = null; render(); },
  sairdemo() { demo = false; [L, E] = real; C = realC; cache = null; S.sel = S.loan = S.card = S.fat = null; render(); },
};
function foco(f) { setTimeout(movimento); const k = document.activeElement?.dataset?.k, sc = main.querySelector('.list')?.scrollTop; f(); if (sc) main.querySelector('.list') && (main.querySelector('.list').scrollTop = sc); if (k) main.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v, b); });
main.addEventListener('input', e => { if (e.target.id === 'fq') { S.q = e.target.value; painel(); } if (e.target.id === 'sx') { S.extra = +e.target.value; simula(); } if (e.target.id === 'pxq') { S.pq = +e.target.value; simAnt(); } if (e.target.id === 'pxd' || e.target.id === 'pvl') { const c = cents(e.target.value); e.target.value = c ? brl(c) : ''; if (e.target.id === 'pxd') { S.pd = c; simAnt(); } else { S.pv = c; simMes(); } } });
main.addEventListener('change', e => { if (e.target.id === 'fcat') { S.cat = e.target.value; painel(); } if (e.target.id === 'ford') { S.ord = e.target.value; painel(); } if (e.target.id === 'pord') { S.po = e.target.value; render(); } });
new MutationObserver(simula).observe(main, { childList: true });
const rota = () => { const h = location.hash.slice(1), t = TABS.some(x => x[0] === h) ? h : 'lancamentos'; if (t !== S.tab) { scrollTo(0, 0); anima = 'sobe'; } S.tab = t; render(); };
addEventListener('hashchange', rota);

$('csv').innerHTML = ic('baixa');
$('csv').onclick = async () => {
  const q = s => '"' + String(s).replace(/"/g, '""') + '"', fim = ymI(ymHoje()) + 12;
  const t = [['Data', 'Tipo', 'Descrição', 'Categoria', 'Valor', 'Situação', 'Parcela'], ...itensDet(fim).filter(i => ymI(i.ym) <= fim).map(i => [dataBR(i.data), isE(i) ? 'Entrada' : 'Saída', i.desc, i.cat, (i.valor / 100).toFixed(2).replace('.', ','), sit(i), i.parc ? `${i.parc[0]} de ${i.parc[1]}` : ''])].map(l => l.map(q).join(';')).join('\r\n');
  try { await dl.save({ filename: 'lancamentos.csv', data: '\ufeff' + t }); } catch (e) { if (e?.code !== 'declined') avisa('Falha ao baixar o arquivo.'); }
};

function exemplo() {
  const h = ymI(ymHoje()), d = (o, dia) => diaEm(h + o, dia), hj = hoje(), ls = [];
  const add = (tipo, desc, valor, data, cat, rep = 'nao', x = {}) => { const m = {}, b = ymI(data); for (let k = 0; k < (rep === 'nao' ? 1 : rep === 'parc' ? x.n : 30); k++) { const s = diaEm(b + k, +data.slice(8)); if (s < hj && s !== x.aberto) m[s.slice(0, 7)] = { pago: true }; } delete x.aberto; ls.push(['x' + ls.length, { tipo, desc, valor, data, cat, rep, ...x, m }]); };
  add('entrada', 'Salário', 580000, d(-5, 5), 'Salário', 'mes'); add('saida', 'Aluguel', 145000, d(-5, 10), 'Moradia', 'mes'); add('saida', 'Energia', 19840, d(-5, 15), 'Contas da casa', 'mes'); add('saida', 'Internet', 10990, d(-5, 20), 'Contas da casa', 'mes', { aberto: d(0, 20) }); add('saida', 'Condomínio', 38000, d(-4, 31), 'Moradia', 'mes'); add('saida', 'Academia', 9990, d(-3, 8), 'Saúde', 'mes'); add('saida', 'Streaming', 5590, d(-5, 12), 'Assinaturas', 'mes'); add('saida', 'Notebook', 38990, d(-2, 18), 'Compras', 'parc', { n: 10 }); add('saida', 'IPVA', 128000, d(1, 20), 'Impostos', 'ano');
  [62340, 58120, 71015, 66480, 59930, 64270].forEach((v, k) => add('saida', 'Mercado', v, d(k - 5, 6), 'Mercado')); [18000, 24000, 15500, 31000, 21000, 26500].forEach((v, k) => add('saida', 'Combustível', v, d(k - 5, 14), 'Transporte')); [90000, 0, 45000, 120000, 0, 60000].forEach((v, k) => v && add('entrada', 'Freelance', v, d(k - 5, 22), 'Renda extra')); add('saida', 'Jantar', 18750, d(0, 3), 'Lazer'); add('saida', 'Farmácia', 8630, d(0, 2), 'Saúde');
  const e = (nome, valor, taxa, n, o, dia, pagas) => ({ nome, calc: 'parcela', valor, taxa, n, parcela: parcelaDe(valor, taxa, n), inicio: d(o, dia), pagas, extras: [] }), pg = (o, dia) => -o + (d(0, dia) < hj ? 1 : 0);
  const cc = (desc, valor, data, cat, cartao) => ls.push(['x' + ls.length, { tipo: 'saida', desc, valor, data, cat, rep: 'nao', cartao, m: {} }]), nu = { nome: 'Nubank', fecha: 3, vence: 10, limite: 600000, faturas: {}, contas: [] }, mp = { nome: 'Mercado Pago', fecha: 25, vence: 5, limite: 250000, faturas: {}, contas: [] };
  for (let o = -4; o <= 0; o++) { [['iFood', 6890, 7, 'Lazer'], ['Posto Ipiranga', 18000, 11, 'Transporte'], ['Amazon', 12990, 16, 'Compras'], ['Drogaria', 5480, 19, 'Saúde'], ['Netflix', 5590, 22, 'Assinaturas']].forEach(([a, b, q, k], j) => d(o, q) <= hj && cc(a, b + (o * o * 37 + j * 131) * 9, d(o, q), k, 'nu')); d(o, 14) <= hj && cc('Mercado Livre', 8990 + o * 210, d(o, 14), 'Compras', 'mp'); }
  for (const [c] of [[nu], [mp]]) for (let o = -5; o < 3; o++) { const f = iYm(h + o); if (diaEm(h + o, c.vence) < hj) c.faturas[f] = true; }
  const pz = (nome, v, n, data, cat, cartao, c) => parcelado({ nome, v, n, inicio: data, cat, cartao, parc: 'x' }, c);
  return [new Map(ls), new Map([['p1', pz('Geladeira', 28990, 12, d(-4, 12), 'Compras', 'nu', nu)], ['p2', pz('Tênis', 11660, 3, d(-1, 9), 'Compras', 'mp', mp)], ['e1', e('Empréstimo pessoal', 1200000, 2.2, 24, -9, 25, pg(-9, 25))], ['e2', e('Financiamento da moto', 1680000, 1.6, 48, -30, 17, pg(-30, 17))]]), new Map([[idC('nu'), nu], [idC('mp'), mp]])];
}

/* ---------- início ---------- */
async function liga() {
  const c = window.claude, off = m => { fail = m; render(); };
  if (!c?.use) return off('Visualização sem gravação de dados.');
  c.use('downloads').then(d => { dl = d; if (d) render(); }).catch(() => {});
  const t = setTimeout(() => { if (!live && !fail) { fail = 'Dados indisponíveis. Nova tentativa em andamento.'; render(); } }, 10000);
  db = await c.use('db').catch(() => null);
  if (!db) { clearTimeout(t); return off('Acesso à conta necessário para salvar.'); }
  const pronto = {};
  for (const n of ['ajustes', 'lancamentos', 'emprestimos']) db.collection(n).limit(1000).onSnapshot(s => {
    const m = new Map(s.docs.map(d => [d.id, d.data()]).filter(([, d]) => d && (n === 'ajustes' || (n === 'lancamentos' ? d.data && d.rep : d.inicio && d.parcela))));
    for (const [p, { d }] of pend) { const [cn, id] = p.split('/'); if (cn === n) d ? m.set(id, d) : m.delete(id); }
    if (n === 'ajustes') { if (demo) { realC = m; return; } const j = x => JSON.stringify([...x]); if (j(C) !== j(m)) { C = m; cache = null; render(); } return; }
    const antes = demo ? real : [L, E], k = n === 'lancamentos' ? 0 : 1, igual = antes[k].size === m.size && [...m].every(([id, d]) => JSON.stringify(antes[k].get(id)) === JSON.stringify(d));
    if (demo) real[k] = m; else if (k) E = m; else L = m;
    if (!s.metadata.fromCache) pronto[n] = 1; const virou = !live && pronto.lancamentos && pronto.emprestimos; if (virou) { live = true; fail = ''; clearTimeout(t); }
    if (!igual || virou) { cache = demo ? cache : null; if (!demo) render(); else status(); }
    if (virou && L.size && acheInt().length) setTimeout(() => acerta(doBanco || []), 400);
  }, () => { live = false; clearTimeout(t); off('Conexão com os dados perdida. Recarregue a página.'); });
}
const h = window.claude?.hot;
h?.snapshot?.(() => ({ S: { ...S }, demo, F: F && FORMS[F.t] && !F.res ? { ...F.f0, vals: [...dlg.querySelectorAll('input,select')].filter(e => e.id).map(e => [e.id, e.type === 'radio' ? e.checked : e.value]) } : null }));
const boot = d => {
  if (d?.S) Object.assign(S, d.S); if (d?.demo) { real = [L, E]; realC = C; demo = true; [L, E, C] = exemplo(); }
  rota(); liga();
  if (d?.F && !d.F.key && !d.F.id) { const { vals, t, ...f } = d.F; (t === 'emp' ? formEmp : formLanc)(f, vals); if (t === 'lanc') { const c = vals.find(x => x[0] === 'cat'); if (c) $('cat').value = c[1]; } }
};
h?.ready ? h.ready(boot) : boot(h?.data);
}
