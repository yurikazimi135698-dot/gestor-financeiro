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
// Junta as compras de cada cartão em uma fatura por mês. `det` tem as compras abertas; `lista` tem a fatura no lugar delas.
// Pagamentos do cartão (c.pagos) abatem a fatura. Feitos em outro mês, aparecem naquele mês como pagamento antecipado.
// Nas faturas já vencidas vale o que saiu da conta. O que foi pago a mais na fatura aberta vira crédito e passa para a próxima.
// `internas`: transferências entre contas da própria pessoa, que não são entrada nem gasto.
function comFaturas(itens, cartoes, hoje = '9999') {
  const lista = [], det = [], internas = [], g = new Map(), venc = (f, c) => diaEm(ymI(f), c.vence);
  const grupo = (id, c, f) => { const k = id + '|f' + f; if (!g.has(k)) g.set(k, { c, f, id, its: [], pagos: [] }); return g.get(k); };
  for (const i of itens) {
    if (i.interna) { internas.push(i); continue; }
    const c = i.cartao && cartoes.get(i.cartao); if (!c) { const x = i.cartao ? { ...i, cartao: null } : i; lista.push(x); det.push(x); continue; }
    const f = i.fat || faturaDe(i.data, c), x = { ...i, ym: f, ...(i.tipo === 'entrada' ? { tipo: 'saida', valor: -i.valor, estorno: true } : {}) };
    det.push(x); grupo(i.cartao, c, f).its.push(x);
  }
  const tot = q => q ? q.its.reduce((s, x) => s + x.valor, 0) : 0, pg = q => q ? q.pagos.reduce((s, x) => s + x.valor, 0) : 0;
  for (const [id, c] of cartoes) for (const p of [...(c.pagos || [])].sort((a, b) => (a.fat ? 0 : 1) - (b.fat ? 0 : 1) || (a.data < b.data ? -1 : 1))) {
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
  const ord = (a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : String(a.desc).localeCompare(String(b.desc));
  return { lista: lista.sort(ord), det: det.sort(ord), internas: internas.sort(ord) };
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
if (typeof module !== 'undefined') module.exports = { paresInternos, faturaDe, fechamento, comFaturas, ymI, iYm, diaEm, diasEntre, tempo, amortizar, parcelaDe, taxaDe, gerar };
