// Cálculos puros: datas, repetições e empréstimos. Valores em centavos, meses como 'AAAA-MM'.
const pad = n => String(n).padStart(2, '0');
const ymI = s => +s.slice(0, 4) * 12 + +s.slice(5, 7) - 1;
const iYm = i => Math.floor(i / 12) + '-' + pad(i % 12 + 1);
const diaEm = (i, dia) => iYm(i) + '-' + pad(Math.min(dia, new Date(Math.floor(i / 12), i % 12 + 1, 0).getDate()));
const hojeStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const diasEntre = (a, b) => Math.round((Date.UTC(+b.slice(0, 4), b.slice(5, 7) - 1, +b.slice(8)) - Date.UTC(+a.slice(0, 4), a.slice(5, 7) - 1, +a.slice(8))) / 864e5);
const tempo = n => {
  if (n <= 0) return 'nenhum mês';
  const a = Math.floor(n / 12), m = n % 12;
  return [a && a + (a > 1 ? ' anos' : ' ano'), m && m + (m > 1 ? ' meses' : ' mês')].filter(Boolean).join(' e ');
};

// Tabela Price com parcela fixa. Pagamento extra abate o saldo e encurta o prazo.
// extraMes simula um valor a mais em toda parcela ainda não paga.
function amortizar(l, extraMes = 0) {
  const i = (l.taxa || 0) / 100, base = ymI(l.inicio), dia = +l.inicio.slice(8), rows = [], ex = l.extras || [];
  const abate = k => ex.filter(e => e.apos === k).reduce((s, e) => s + e.valor, 0);
  let saldo = l.valor - abate(0), juros = 0;
  for (let k = 1; saldo > 0.5; k++) {
    const j = saldo * i, p = l.parcela + (k > (l.pagas || 0) ? extraMes : 0);
    if (p <= j + 0.5 || k > 720) return { ok: false, min: Math.ceil(j), rows, total: rows.length };
    let pago = Math.min(p, saldo + j);
    // resto de arredondamento (até 1% da parcela) entra na última, sem criar uma parcela de centavos
    if (saldo + j - pago <= p * 0.01) pago = saldo + j;
    saldo = saldo + j - pago; juros += j;
    rows.push({ k, data: diaEm(base + k - 1, dia), pago: Math.round(pago), juros: j, saldo });
    saldo -= abate(k);
  }
  const total = rows.length, pagas = Math.min(l.pagas || 0, total);
  const ate = pagas ? rows[pagas - 1].saldo - abate(pagas) : l.valor - abate(0);
  return {
    ok: true, rows, total, pagas, faltam: total - pagas, juros: Math.round(juros),
    saldo: Math.max(0, Math.round(ate)), fim: total ? rows[total - 1].data : l.inicio,
    pct: pagas >= total ? 100 : Math.min(99, Math.floor(pagas / total * 100 + 1e-9)),
  };
}
const parcelaDe = (valor, taxa, n) => { const i = taxa / 100; return Math.ceil((i ? valor * i / (1 - (1 + i) ** -n) : valor / n) - 1e-6); };
function taxaDe(valor, parcela, n) {
  if (parcela * n < valor - n) return null;
  let a = 0, b = 100;
  for (let t = 0; t < 80; t++) { const m = (a + b) / 2; if (valor * (m / 100) / (1 - (1 + m / 100) ** -n) > parcela) b = m; else a = m; }
  return a < 1e-6 ? 0 : a;
}

// Transforma cada lançamento (único, mensal, anual ou parcelado) e cada empréstimo em itens por mês, até o mês `ate`.
function gerar(lancs, emps, ate) {
  const out = [];
  for (const [id, d] of lancs) {
    const b = ymI(d.data), dia = d.dia || +d.data.slice(8), passo = d.rep === 'ano' ? 12 : 1;
    const max = d.rep === 'nao' ? 1 : d.rep === 'parc' ? d.n : Infinity, fim = d.fim ? ymI(d.fim) : Infinity;
    for (let k = 1; k <= max; k++) {
      const s = b + (k - 1) * passo; if (s > ate || s > fim) break;
      const slot = iYm(s), o = (d.m || {})[slot] || {}; if (o.skip) continue;
      const data = o.data || diaEm(s, dia);
      out.push({ key: id + '|' + slot, id, slot, k, kind: 'lanc', rep: d.rep, data, ym: data.slice(0, 7), tipo: o.tipo || d.tipo, desc: o.desc ?? d.desc,
        valor: o.valor ?? d.valor, cat: o.cat || d.cat, pago: !!o.pago, parc: d.rep === 'parc' ? [(d.p0 || 0) + k, (d.p0 || 0) + d.n] : null, cartao: d.cartao, fat: d.fat, conta: d.conta, interna: !!d.interna });
    }
  }
  for (const [id, l] of emps) {
    const a = amortizar(l);
    for (const r of a.rows) {
      if (ymI(r.data) > ate) break;
      out.push({ key: id + '|p' + r.k, id, k: r.k, kind: 'emp', rep: 'emp', data: r.data, ym: r.data.slice(0, 7), tipo: 'saida', desc: l.nome, valor: l.vals?.[r.k] || r.pago, cat: l.cat || 'Empréstimos', pago: r.k <= (l.pagas || 0), parc: [r.k, a.total], cartao: l.cartao, fat: l.fat1 && iYm(ymI(l.fat1) + r.k - 1) });
    }
    for (const e of l.extras || []) out.push({ key: id + '|x' + e.id, id, kind: 'extra', rep: 'nao', data: e.data, ym: e.data.slice(0, 7), tipo: 'saida', desc: 'Pagamento extra: ' + l.nome, valor: e.valor, cat: 'Empréstimos', pago: true, parc: null });
  }
  return out.sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : String(a.desc).localeCompare(String(b.desc)));
}
// Mês (de vencimento) da fatura em que uma compra cai. Compra no dia do fechamento já vai para a próxima.
function faturaDe(data, c) {
  const i = ymI(data), f = +diaEm(i, c.fecha).slice(8), fecha = +data.slice(8) >= f ? i + 1 : i;
  return iYm(c.vence > c.fecha ? fecha : fecha + 1);
}
const fechamento = (ym, c) => diaEm(ymI(ym) - (c.vence > c.fecha ? 0 : 1), c.fecha);
// ---------- cartão ligado ao banco ----------
// O gestor não soma compras importadas: a cada sincronização troca tudo pelo que o banco mostra.
// Valor exato da fatura = limite usado (informado pelo banco) − parcelas que só caem nas próximas faturas.
const semAc = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function montaBanco(o, conta) {
  const ok = i => i && i.id && /^\d{4}-\d\d-\d\d$/.test(i.data) && Number.isInteger(i.valor) && i.valor, vistos = new Set(), unico = i => ok(i) && !vistos.has(i.id) && vistos.add(i.id);
  const its = (conta.itens || []).filter(unico), ehPg = i => i.valor > 0 && /pagamento/.test(semAc(i.desc)) && !/estorno/.test(semAc(i.desc));
  // o mesmo pagamento aparece na conta (saiu) e no cartão (recebido): conta uma vez
  const daConta = (o.contas || []).filter(b => b.tipo !== 'CREDIT' && b.grupo && b.grupo === conta.grupo).flatMap(b => (b.itens || []).filter(i => ok(i) && i.valor < 0 && /pag.*fatura|fatura.*cart/.test(semAc(i.desc))));
  const doCartao = its.filter(ehPg), usados = new Set(), pags = [];
  for (const i of daConta) { const par = doCartao.filter(q => !usados.has(q.id) && q.valor === -i.valor && Math.abs(diasEntre(q.data, i.data)) <= 4).sort((a, b) => Math.abs(diasEntre(a.data, i.data)) - Math.abs(diasEntre(b.data, i.data)))[0]; if (par) usados.add(par.id); pags.push({ id: i.id, data: i.data, valor: -i.valor }); }
  for (const i of doCartao) if (!usados.has(i.id)) pags.push({ id: i.id, data: i.data, valor: i.valor });
  const quando = String(conta.atualizado || o.geradoEm || ''), b = { em: quando.slice(0, 10), hora: quando.slice(11, 16), usado: Number.isInteger(conta.usado) ? conta.usado : null, pags: pags.sort((x, y) => x.data < y.data ? -1 : 1) };
  if (conta.velho) b.velho = true; const fs = (conta.faturas || []).filter(x => /^\d{4}-\d\d$/.test(x?.f) && Number.isInteger(x.total)); if (fs.length) b.faturas = fs.map(x => ({ f: x.f, total: x.total })); if (conta.limite) b.limite = conta.limite;
  b.itens = its.filter(i => !ehPg(i)).map(i => ({ id: i.id, data: i.data, desc: String(i.desc || 'Sem descrição').replace(/\s+\d+\/\d+$/, '').slice(0, 80), valor: -i.valor, ...(i.n > 1 && i.k >= 1 && i.k <= i.n ? { k: i.k, n: i.n } : {}), ...(/^\d{4}-\d\d$/.test(i.f || '') ? { f: i.f } : {}), ...(i.s ? { s: i.s } : {}), ...(i.fut ? { fut: 1 } : {}) }));
  return b;
}
function espelho(c, b) {
  const at = faturaDe(b.em, c), mais = (f, n) => iYm(ymI(f) + n), ant = mais(at, -1), fut = b.itens.filter(i => i.fut), confia = b.itens.some(i => i.s === 'F' && i.valor > 0), g = new Map();
  const faturaDoItem = i => {
    if (i.f) return i.f; const f0 = faturaDe(i.data, c); if (i.fut) return f0 > at || f0 === at ? f0 : at;
    // perto do fechamento o banco diz se a compra já entrou na fatura fechada
    if (confia && i.s && Math.abs(diasEntre(fechamento(ant, c), i.data)) <= 2) return i.s === 'A' ? at : ant;
    // parcela: a próxima, que o banco já agendou, mostra em qual fatura esta está
    if (i.k) { const p = fut.filter(q => q.n === i.n && q.k > i.k && Math.abs(q.valor - i.valor) <= Math.max(50, i.valor * .015)).sort((a, z) => a.k - z.k)[0]; if (p) { const f = mais(faturaDe(p.data, c), i.k - p.k); if (Math.abs(ymI(f) - ymI(f0)) <= 1 && f <= at) return f; } }
    return f0 > at ? at : f0;
  };
  for (const i of b.itens) { const f = faturaDoItem(i); if (!g.has(f)) g.set(f, []); g.get(f).push(i); }
  const soma = f => (g.get(f) || []).reduce((s, i) => s + i.valor, 0), futuras = [...g.keys()].filter(f => f > at).reduce((s, f) => s + soma(f), 0), compras = soma(at);
  const v0 = diaEm(ymI(ant), c.vence), emCobranca = v0 >= b.em, cand = b.pags.filter(p => p.data >= fechamento(ant, c)), S = l => l.reduce((s, p) => s + p.valor, 0);
  // pelas compras: o que foi pago depois do fechamento quita primeiro a fatura fechada
  // antes disso, os pagamentos feitos até o vencimento da retrasada são dela
  const f2 = mais(ant, -1), v2 = diaEm(ymI(f2), c.vence); const doPre = [], c2 = fechamento(f2, c), v3 = diaEm(ymI(f2) - 1, c.vence); let falta2 = soma(f2) - S(b.pags.filter(p => p.data < c2 && p.data > v3)), falta = soma(ant);
  for (const p of b.pags.filter(p => p.data < fechamento(ant, c) && p.data >= fechamento(f2, c))) if (p.data <= v2 && falta2 > 0 && p.valor <= falta2 + Math.max(100, soma(f2) * .02)) falta2 -= p.valor; else { falta -= p.valor; doPre.push(p); }
  const noFecho = falta, doAnt = [], doAt = [];
  for (const p of cand) if (p.data <= v0 && falta > 100 && p.valor <= falta + Math.max(100, soma(ant) * .02)) { falta -= p.valor; doAnt.push(p); } else doAt.push(p);
  const conta = compras - S(doAt); let contaAnt = emCobranca && !doAnt.length && !doAt.length ? Math.max(0, falta) : emCobranca && falta > 100 && !doAt.length ? falta : 0;
  // total da fatura fechada informado pelo banco: vale quando não é o mesmo que as compras já mostram
  const bt = b.faturas?.find(x => x.f === ant)?.total, doBanco = emCobranca && bt != null && Math.abs(bt - noFecho) > 1 && Math.abs(bt - soma(ant)) > 1; if (doBanco) contaAnt = Math.max(0, bt - S(doAnt));
  const total = b.usado == null ? null : b.usado - futuras; let pagos = doAt, fechada = 0, valor = conta, certo = false;
  if (total != null) {
    fechada = emCobranca ? Math.max(0, total - conta) : 0; if (fechada && !contaAnt && !doAt.length && fechada <= 100) fechada = 0;
    // limite usado a mais que as compras é gasto recente ainda sem detalhe: fica na fatura aberta. A menos, é pagamento que ainda não apareceu: abate a fechada.
    if (doBanco || fechada > contaAnt && soma(ant) > 0 && !doAt.length) fechada = Math.min(contaAnt, Math.max(0, total)); valor = total - fechada; certo = total === conta + contaAnt;
    // procura o conjunto de pagamentos que explica o valor do banco no centavo
    if (!fechada && compras - S(pagos) !== valor && cand.length <= 12) for (let m = 0; m < 1 << cand.length; m++) { const l = cand.filter((_, k) => m >> k & 1); if (compras - S(l) === valor) { pagos = l; certo = true; break; } }
    // limite que o banco não atualizou e que não fecha com as compras: vale a soma das compras
    if (b.velho && !certo) { valor = conta; fechada = contaAnt; pagos = doAt; }
  } else fechada = contaAnt;
  const digitado = b.conf && b.conf.fat === at ? b.conf.valor : null; if (digitado != null) valor = digitado;
  return { at, ant, g, compras, valor, fechada, pagosAnt: doAnt, pagosPre: doPre, pagos, futuras, resto: compras - S(pagos) - valor, certo, digitado: digitado != null, semLimite: total == null, velho: !!b.velho && !certo };
}
// Junta as compras de cada cartão em uma fatura por mês. `det` tem as compras abertas; `lista` tem a fatura no lugar delas.
// Pagamentos do cartão (c.pagos) abatem a fatura. Feitos em outro mês, aparecem naquele mês como pagamento antecipado.
// Nas faturas já vencidas vale o que saiu da conta. O que foi pago a mais na fatura aberta vira crédito e passa para a próxima.
// `internas`: transferências entre contas da própria pessoa, que não são entrada nem gasto.
function comFaturas(itens, cartoes, hoje = '9999') {
  const lista = [], det = [], internas = [], g = new Map(), venc = (f, c) => diaEm(ymI(f), c.vence);
  const grupo = (id, c, f) => { const k = id + '|f' + f; if (!g.has(k)) g.set(k, { c, f, id, its: [], pagos: [] }); return g.get(k); };
  for (const i of itens) {
    if (i.interna) { internas.push(i); continue; }
    const c = i.cartao && cartoes.get(i.cartao); if (c?.banco) continue; if (!c) { const x = i.cartao ? { ...i, cartao: null } : i; lista.push(x); det.push(x); continue; }
    const f = i.fat || faturaDe(i.data, c), x = { ...i, ym: f, ...(i.tipo === 'entrada' ? { tipo: 'saida', valor: -i.valor, estorno: true } : {}) };
    det.push(x); grupo(i.cartao, c, f).its.push(x);
  }
  const tot = q => q ? q.its.reduce((s, x) => s + x.valor, 0) : 0, pg = q => q ? q.pagos.reduce((s, x) => s + x.valor, 0) : 0;
  for (const [id, c] of cartoes) if (!c.banco) for (const p of [...(c.pagos || [])].sort((a, b) => (a.fat ? 0 : 1) - (b.fat ? 0 : 1) || (a.data < b.data ? -1 : 1))) {
    const f0 = faturaDe(p.data, c), ant = iYm(ymI(f0) - 1), q = g.get(id + '|f' + ant), T = tot(q), falta = T - pg(q), dias = diasEntre(venc(ant, c), p.data);
    // depois do fechamento paga a fatura anterior, menos quando ela já teve pagamento e este é maior do que faltava
    const naAnt = dias <= 0 ? !(pg(q) > 0 && p.valor > falta + Math.max(100, T * .02)) : dias <= 7 && falta > T * .02 && p.valor >= falta / 2 && p.valor <= falta + Math.max(100, T * .02);
    if (dias <= 0 && !naAnt && !p.fat && !p.ajuste) q.quite = true; // sobrou dinheiro para a seguinte: a anterior está quitada
    grupo(id, c, p.fat || (naAnt ? ant : f0)).pagos.push(p);
  }
  const credito = {};
  for (const [key, q] of [...g].sort((a, b) => a[1].f < b[1].f ? -1 : 1)) {
    const { c, f, id, its, pagos } = q, total = tot(q), vencida = venc(f, c) < hoje, herda = vencida ? 0 : credito[id] || 0; credito[id] = 0; if (herda) pagos.push({ id: 'credito', data: venc(iYm(ymI(f) - 1), c), valor: herda, credito: true });
    const P = pg(q), pago = c.faturas?.[f] ?? (q.quite || its.length > 0 && its.every(x => x.pago) || total > 0 && P >= total - 100); its.forEach(x => x.pago = pago);
    const real = pagos.filter(p => !p.ajuste && !p.credito), aj = P - real.reduce((s, p) => s + p.valor, 0), fora = its.length ? real.filter(p => p.data.slice(0, 7) !== f) : [], sf = fora.reduce((s, p) => s + p.valor, 0), base = { id, slot: f, tipo: 'saida', cat: 'Cartão de crédito', parc: null, rep: 'nao' };
    for (const p of fora) { const x = { ...base, key: id + '|p' + p.id, kind: 'pgf', data: p.data, ym: p.data.slice(0, 7), desc: 'Pagamento antecipado ' + c.nome, valor: p.valor, pago: true }; lista.push(x); det.push(x); }
    const sobra = !vencida && P > total ? P - total : 0; if (sobra) credito[id] = sobra;
    const valor = vencida && pago && real.length ? P - aj - sf : Math.max(0, total - sf - aj); if (!its.length && !valor) continue;
    if (valor !== total) det.push({ ...base, key: key + '|a', kind: 'pgf', data: venc(f, c), ym: f, desc: valor < total ? 'Já pago antes' : 'Compras não detalhadas', valor: valor - total, pago: true });
    if (valor > 0 || total > 0) lista.push({ ...base, key, kind: 'fat', rep: 'fat', data: venc(f, c), ym: f, desc: 'Fatura ' + c.nome, valor, compras: total, jaPago: P, falta: pago ? 0 : Math.max(0, total - P), credito: sobra, saldo: vencida && pago ? 0 : total - P, pagos, pago, n: its.length });
  }
  for (const [id, c] of cartoes) if (c.banco) {
    const e = espelho(c, c.banco), base = { id, tipo: 'saida', cat: 'Cartão de crédito', parc: null, banco: true }; let cred = 0;
    const poe = (f, x, its) => {
      const key = id + '|f' + f, data = venc(f, c);
      for (const i of its) det.push({ key: id + '|b' + i.id, id, slot: f, kind: 'compra', rep: 'nao', banco: true, data: i.data, ym: f, tipo: 'saida', desc: i.desc, valor: i.valor, cat: i.cat || 'Outros', pago: x.pago, parc: i.k ? [i.k, i.n] : null, cartao: id, estorno: i.valor < 0 });
      const t = its.reduce((s, i) => s + i.valor, 0), v = Math.max(0, x.valor); if (v !== t) det.push({ ...base, key: key + '|a', slot: f, kind: 'pgf', rep: 'nao', data, ym: f, desc: v < t ? 'Já pago antes' : 'Compras não detalhadas', cat: v < t ? 'Já pago antes' : 'Não detalhado', valor: v - t, pago: true });
      lista.push({ ...base, key, slot: f, kind: 'fat', rep: 'fat', data, ym: f, desc: 'Fatura ' + c.nome, valor: v, compras: t, jaPago: 0, falta: x.pago ? 0 : v, credito: 0, saldo: x.pago ? 0 : x.valor, pagos: [], n: its.length, ...x, valor: v });
    };
    for (const [f, h] of Object.entries(c.hist || {})) if (f < e.ant && h.v > 0) poe(f, { valor: h.v, pago: true }, []);
    if (e.ant >= (c.desde || e.at) || e.fechada) { const its = e.g.get(e.ant) || [], T = its.reduce((s, i) => s + i.valor, 0), pg = e.pagosAnt.reduce((s, p) => s + p.valor, 0), falta0 = t => t - e.pagosPre.reduce((s, p) => s + p.valor, 0) - pg - e.fechada, v = e.fechada ? e.fechada + pg : pg || c.hist?.[e.ant]?.v || T; if (v > 0) poe(e.ant, { valor: v, pago: !e.fechada, falta: e.fechada, saldo: e.fechada, jaPago: its.length ? T - e.fechada : pg, pagos: [...e.pagosPre, ...e.pagosAnt, ...(e.fechada && its.length && falta0(T) ? [{ id: 'resto', data: c.banco.em, valor: falta0(T), resto: true }] : [])] }, its); }
    const resto = e.resto ? [{ id: 'resto', data: c.banco.em, valor: e.resto, resto: true }] : [], ats = e.g.get(e.at) || [];
    if (ats.length || e.valor) { poe(e.at, { valor: e.valor, pago: e.valor <= 0, falta: Math.max(0, e.valor), saldo: e.valor, credito: Math.max(0, -e.valor), jaPago: e.compras - e.valor, pagos: [...e.pagos, ...resto], aberta: true }, ats); cred = Math.max(0, -e.valor); }
    for (const f of [...e.g.keys()].filter(f => f > e.at).sort()) { const its = e.g.get(f), T = its.reduce((s, i) => s + i.valor, 0), u = Math.min(cred, Math.max(0, T)); cred -= u; poe(f, { valor: T - u, pago: false, saldo: T - u, jaPago: u, pagos: u ? [{ id: 'credito', data: venc(e.at, c), valor: u, credito: true }] : [] }, its); }
  }
  const ord = (a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : String(a.desc).localeCompare(String(b.desc));
  return { lista: lista.sort(ord), det: det.sort(ord), internas: internas.sort(ord) };
}
// ---------- compras parceladas ----------
// Junta as parcelas de cada compra do cartão ligado ao banco: mesmo total de parcelas, mesmo início, valor e nome parecidos.
function parcelasDoBanco(id, c) {
  const e = espelho(c, c.banco), ps = [], cs = [], nome = s => semAc(s).replace(/[^a-z]/g, '');
  for (const [f, its] of e.g) for (const i of its) if (i.k && i.valor > 0) ps.push({ ...i, f, base: ymI(f) - i.k, nm: nome(i.desc) });
  const igual = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
  for (const p of ps.sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : a.k - b.k || (a.id < b.id ? -1 : 1))) {
    const perto = q => { const n = igual(q.nm, p.nm), min = Math.min(q.nm.length, p.nm.length); return n >= Math.min(6, min) ? 2 : n >= 2 ? 1 : 0; };
    const q = cs.filter(q => q.n === p.n && !q.its.has(p.k) && Math.abs(q.v - p.valor) <= Math.max(50, p.valor * .015) && (q.base === p.base || Math.abs(q.base - p.base) === 1 && perto(q) === 2)).sort((a, b) => (b.base === p.base) - (a.base === p.base) || perto(b) - perto(a) || Math.abs(a.v - p.valor) - Math.abs(b.v - p.valor))[0];
    if (q) { q.its.set(p.k, p); if (p.desc.length > q.nome.length) q.nome = p.desc; } else cs.push({ n: p.n, v: p.valor, base: p.base, nm: p.nm, nome: p.desc, cat: p.cat, its: new Map([[p.k, p]]) });
  }
  const pago = f => f < e.ant || f === e.ant && !e.fechada || f === e.at && e.valor <= 0;
  return cs.map(q => {
    const l = [...q.its.values()].sort((a, b) => a.k - b.k), rest = l.filter(p => !pago(p.f)).map(p => ({ k: p.k, ym: p.f, valor: p.valor })), v = (rest[0] || l[l.length - 1]).valor, k0 = l[0], ini = iYm(ymI(k0.f) - k0.k + 1);
    return { nome: q.nome, cat: q.cat || 'Outros', cartao: id, n: q.n, parcela: v, inicio: ini, fim: l[l.length - 1].f, rest, total: l.reduce((s, p) => s + p.valor, 0) + v * (q.n - l.length), chaves: [...new Set(l.map(p => p.desc))], banco: true };
  });
}
// Antecipar paga primeiro as últimas parcelas: o prazo encurta e o valor de cada mês continua igual até acabar.
function antecipa(p, q, desconto = 0) {
  const r = p.rest.slice(0, Math.max(0, p.rest.length - q)), fora = p.rest.slice(p.rest.length - Math.min(q, p.rest.length)), s = l => l.reduce((a, x) => a + x.valor, 0), bruto = q ? s(fora) : 0, d = Math.min(Math.max(0, desconto), bruto);
  return { pagar: bruto - d, economia: q ? d : 0, rest: r, saldo: s(r), fim: r.length ? r[r.length - 1].ym : null, meses: p.rest.length && q ? ymI(p.rest[p.rest.length - 1].ym) - (r.length ? ymI(r[r.length - 1].ym) : ymI(p.rest[0].ym) - 1) : 0 };
}
// Com um valor na mão, quita as compras que mais aliviam o mês para cada real pago.
function quitaCom(ps, valor) {
  const s = p => p.rest.reduce((a, x) => a + x.valor, 0), ok = []; let sobra = valor;
  for (const p of ps.filter(p => p.rest.length).sort((a, b) => b.parcela / s(b) - a.parcela / s(a) || s(a) - s(b))) if (s(p) <= sobra) { sobra -= s(p); ok.push(p); }
  return { quita: ok, sobra, usado: valor - sobra, mensal: ok.reduce((a, p) => a + p.parcela, 0) };
}
// Pares "saiu de uma conta, entrou em outra": mesmo valor, até 2 dias de diferença, contas diferentes.
// Se o texto não fala em transferência dos dois lados, não arrisca.
function paresInternos(ls) {
  const T = /pix|transf|ted\b|doc\b|enviad|recebid/i, used = new Set(), out = [], es = ls.filter(x => x.tipo === 'entrada' && T.test(x.desc));
  const nome = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/transferencia|enviad[oa]|recebid[oa]|pelo|pela|pix|ted|doc/g, ' ').replace(/[^a-z]+/g, ' ').trim();
  for (const s of ls.filter(x => x.tipo === 'saida' && T.test(x.desc)).sort((a, b) => a.data < b.data ? -1 : 1)) {
    const m = es.filter(e => !used.has(e.id) && e.valor === s.valor && e.conta !== s.conta && Math.abs(diasEntre(e.data, s.data)) <= 2 && nome(e.desc) && nome(e.desc) === nome(s.desc)).sort((a, b) => Math.abs(diasEntre(a.data, s.data)) - Math.abs(diasEntre(b.data, s.data)))[0];
    if (m) { used.add(m.id); out.push([s.id, m.id]); }
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { parcelasDoBanco, antecipa, quitaCom, montaBanco, espelho, paresInternos, faturaDe, fechamento, comFaturas, ymI, iYm, diaEm, diasEntre, tempo, amortizar, parcelaDe, taxaDe, gerar };
