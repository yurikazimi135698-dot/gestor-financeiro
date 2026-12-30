// Leitura de extratos: CSV, Excel, OFX e PDF viram [{ id, data, desc, valor (centavos, negativo = saída), conta }]
const semAcento = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const limpa = s => String(s ?? '').replace(/\s+/g, ' ').trim();
// "1.234,56", "-1,234.56", "R$ 10,00", "0.87" -> centavos
function dinheiro(v) {
  if (typeof v === 'number') return Math.round(v * 100);
  let s = String(v ?? '').replace(/[^\d.,()\-−]/g, ''); if (!/\d/.test(s)) return null;
  const neg = /[-−(]/.test(s); s = s.replace(/[()\-−]/g, '');
  const p = Math.max(s.lastIndexOf(','), s.lastIndexOf('.')), dec = s.length - p - 1;
  // um só ponto com 3 dígitos depois ("1.500") é milhar; vírgula é sempre decimal quando é o último separador
  const temDec = p >= 0 && !(s[p] === '.' && dec === 3 && !s.includes(','));
  const n = temDec ? +(s.slice(0, p).replace(/[.,]/g, '') + '.' + s.slice(p + 1)) : +s.replace(/[.,]/g, '');
  return isNaN(n) ? null : Math.round(n * 100) * (neg ? -1 : 1);
}
function dia(v) {
  const s = String(v ?? '').trim(); let m;
  if (/^\d{4}-\d\d-\d\dT\d\d:\d\d.*(Z|[+-]\d\d:?\d\d)$/.test(s)) { const d = new Date(s); if (!isNaN(d)) { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); } }
  if (m = s.match(/^(\d{4})[-/]?(\d\d)[-/]?(\d\d)/)) return `${m[1]}-${m[2]}-${m[3]}`;
  if (m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d\d)\b/)) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  if (/^\d{5}(\.\d+)?$/.test(s)) return new Date(Math.round((+s - 25569) * 864e5)).toISOString().slice(0, 10); // data do Excel
  return null;
}
const dataOk = d => !!d && /^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d);
function decodifica(buf) { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('windows-1252').decode(buf); } }
function linhasCSV(txt) {
  txt = txt.replace(/^\ufeff/, ''); const am = txt.split(/\r?\n/).slice(0, 30).join('\n'), sep = [';', '\t', ','].map(c => [am.split(c).length, c]).sort((a, b) => b[0] - a[0])[0][1];
  const out = []; let l = [], c = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"') { if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"' && !c.trim()) { q = true; c = ''; } else if (ch === sep) { l.push(c); c = ''; } else if (ch === '\n') { l.push(c.replace(/\r$/, '')); out.push(l); l = []; c = ''; } else c += ch;
  }
  if (c || l.length) { l.push(c); out.push(l); } return out;
}
const TIPOS_MP = { SETTLEMENT: 'Pagamento', REFUND: 'Estorno', CHARGEBACK: 'Contestação', DISPUTE: 'Contestação', WITHDRAWAL: 'Retirada para conta bancária', WITHDRAWAL_CANCEL: 'Retirada cancelada', PAYOUT: 'Saque em dinheiro' };
// acha o cabeçalho e as colunas certas, seja qual for o banco
function deLinhas(ls, nome = '') {
  const N = c => semAcento(limpa(c)).toLowerCase(), acha = (h, ...rs) => { for (const r of rs) { const i = h.findIndex(x => r.test(x)); if (i >= 0) return i; } return -1; };
  let ini = null; const k = ls.findIndex(l => /^initial_balance$/.test(N(l[0]))); if (k >= 0 && ls[k + 1]) ini = { ini: dinheiro(ls[k + 1][0]), ent: dinheiro(ls[k + 1][1]), sai: dinheiro(ls[k + 1][2]), fim: dinheiro(ls[k + 1][3]) };
  for (let i = 0; i < Math.min(ls.length, 60); i++) {
    const h = ls[i].map(N); if (h.filter(Boolean).length < 2) continue;
    const mp = h.includes('release_date') || h.includes('settlement_date') || h.includes('transaction_net_amount') || h.includes('real_amount');
    const cd = acha(h, /^release_date$/, /^transaction_date$/, /^settlement_date$/, /^data( |$)(do |da )?(lancamento|movimento|movimentacao|transacao|operacao)?/, /^date$/, /^data/, /^dt/), cv = acha(h, /^transaction_net_amount$/, /^real_amount$/, /^settlement_net_amount$/, /^valor( |$)/, /^amount$/, /^value$/, /^valor/), ce = acha(h, /^(credito|entrada)s?/), cs = acha(h, /^(debito|saida)s?/);
    if (cd < 0 || (cv < 0 && (ce < 0 || cs < 0))) continue;
    const ct = acha(h, /^transaction_type$/), cx = h.map((x, j) => /^(description|descricao|historico|title|titulo|lancamento|estabelecimento|detalhes?|memo|movimentacao)/.test(x) && j !== cd ? j : -1).filter(j => j >= 0);
    const ci = acha(h, /^reference_id$/, /^source_id$/, /^identificador$/, /^id( |$)/, /^external_reference$/, /^(n.? ?)?documento/), cb = acha(h, /^partial_balance$/), cartao = h.includes('title') && h.includes('amount') && h.includes('date');
    const its = [], saldos = [];
    for (const l of ls.slice(i + 1)) {
      const d = dia(l[cd]); let v = cv >= 0 ? dinheiro(l[cv]) : null; if (cv < 0) { const e = dinheiro(l[ce]), s = dinheiro(l[cs]); v = e ? Math.abs(e) : s ? -Math.abs(s) : null; }
      if (!dataOk(d) || !v) continue; if (cartao) v = -v;
      let t = limpa(cx.map(j => l[j]).filter(x => limpa(x)).join(' - ')); const tp = ct >= 0 ? limpa(l[ct]) : ''; if (!t || (mp && h.includes('release_date') && tp)) t = TIPOS_MP[tp] || tp || t;
      if (/^saldo( |$)/i.test(t)) continue;
      its.push({ data: d, desc: t || 'Sem descrição', valor: v, ref: ci >= 0 ? limpa(l[ci]) : '' }); if (cb >= 0) saldos.push(dinheiro(l[cb]));
    }
    return { conta: mp ? 'Mercado Pago' : cartao ? 'Nubank' : nome.replace(/\.\w+$/, '').slice(0, 30), pre: mp ? 'mp' : 'csv', cartao: cartao || !mp && /fatura|cart[aã]o|credit/i.test(nome), its, resumo: ini, saldos };
  }
  return null;
}
function deOFX(txt) {
  const g = (b, t) => limpa((b.match(new RegExp('<' + t + '>([^<\\r\\n]*)', 'i')) || [])[1]).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), its = [], ct = g(txt, 'ACCTID');
  for (const b of txt.split(/<STMTTRN>/i).slice(1)) { const v = dinheiro(g(b, 'TRNAMT')), d = dia(g(b, 'DTPOSTED')), a = g(b, 'NAME'), m = g(b, 'MEMO'); if (v && dataOk(d)) its.push({ data: d, desc: (a && m && !m.includes(a) ? a + ' - ' + m : m || a) || 'Sem descrição', valor: v, ref: ct + ':' + g(b, 'FITID') }); }
  return { conta: g(txt, 'ORG') || 'Banco', pre: 'ofx', cartao: /<CCSTMTRS>|<CREDITCARDMSGSRSV1>/i.test(txt), its, saldos: [] };
}
// texto do PDF "Extrato de conta" do Mercado Pago
function dePDF(txt) {
  const t = limpa(txt), R = 'R\\$\\s*([-−]?\\s?[\\d.]+,\\d\\d)'; if (!/mercado ?pago|extrato de conta/i.test(t)) return null;
  const um = r => { const m = t.match(new RegExp(r + '\\s*:?\\s*' + R, 'i')); return m ? dinheiro(m[1]) : null; }, its = [], saldos = [];
  for (const m of t.matchAll(new RegExp('(\\d\\d-\\d\\d-\\d{4})((?:(?!R\\$).)*?)\\s(\\d{8,})\\s*' + R + '\\s*' + R, 'g'))) {
    let d = m[1], x = m[2]; const o = [...x.matchAll(/\d\d-\d\d-\d{4}/g)].pop(); if (o) { d = o[0]; x = x.slice(o.index + 10); }
    x = limpa(x.replace(/Data\s+Descri[cç][aã]o\s+ID da opera[cç][aã]o\s+Valor\s+Saldo/gi, ' ').replace(/\b\d+\/\d+\b/g, ' ').replace(/DETALHE DOS MOVIMENTOS/gi, ' '));
    const v = dinheiro(m[4]); if (v) { its.push({ data: dia(d), desc: x || 'Sem descrição', valor: v, ref: m[3] }); saldos.push(dinheiro(m[5])); }
  }
  return { conta: 'Mercado Pago', pre: 'mp', its, saldos, resumo: { ini: um('Saldo inicial'), ent: um('Entradas'), sai: um('Sa[ií]das'), fim: um('Saldo final') } };
}
// fatura de cartão em PDF: linhas "12/12 LOJA 03/10 45,90" ou "12 DEZ Loja R$ 45,90"
const MESES = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
function faturaPDF(linhas, nome = '') {
  const tudo = linhas.join(' '), v = tudo.match(/venc\w*\W{0,30}(\d\d)[\/ ]+(\d\d|[a-zç]{3})\w*[\/ ]+(?:de )?(\d{4})/i), mm = x => /\d/.test(x) ? +x : MESES.indexOf(x.toLowerCase()) + 1, hj = new Date();
  const ref = v && mm(v[2]) ? +v[3] * 12 + mm(v[2]) - 1 : hj.getFullYear() * 12 + hj.getMonth(), its = [];
  for (const l of linhas) {
    const m = limpa(l).match(/^(\d{1,2})(?:\/(\d{2})(?:\/(\d{2,4}))?|\s+(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?)\s+(.+?)\s+([-−+]?)\s*(?:R\$)?\s*([-−]?\s?[\d.]*\d,\d{2})\s*([-−]|CR?)?$/i); if (!m) continue;
    const me = m[2] ? +m[2] : mm(m[4]), d = +m[1]; if (!(me >= 1 && me <= 12 && d >= 1 && d <= 31)) continue; const t = limpa(m[5]);
    if (/^(saldo|total|limite|valor|vencimento|pagamento m[ií]nimo|juros|encargos? (de|do)|iof (de|di[aá]rio))/i.test(t) || !/[a-z]{2}/i.test(t)) continue;
    let ano = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : Math.floor(ref / 12); if (!m[3] && ano * 12 + me - 1 > ref) ano--;
    const neg = /[-−]/.test(m[6] + m[7]) || m[8], q = dinheiro(m[7].replace(/[-−]/, '')); if (q) its.push({ data: `${ano}-${String(me).padStart(2, '0')}-${String(d).padStart(2, '0')}`, desc: t, valor: neg ? q : -q, ref: '' });
  }
  return its.length ? { conta: limpa(nome.replace(/\.\w+$/, '')).slice(0, 30), pre: 'fat', cartao: true, aprox: true, its, saldos: [], refFat: v ? `${Math.floor(ref / 12)}-${String(ref % 12 + 1).padStart(2, '0')}` : null } : null;
}
// "LOJA - Parcela 3/10", "LOJA PARC 03/10", "LOJA 03/10" (este último só em cartão)
function parcelaNo(desc, cartao, data = '') {
  const m = desc.match(/^(.*?)[\s(\-–*]*\bparc(?:ela)?\.?\s*:?\s*(\d{1,2})\s*(?:\/|de|-)\s*(\d{1,2})\)?(.*)$/i) || cartao && desc.match(/^(.*?\D)[\s(\-–]*\b(\d{1,2})\s*(?:\/|\sde\s)\s*(\d{1,2})\)?()$/); if (!m) return null;
  const k = +m[2], n = +m[3], nome = limpa(m[1] + ' ' + m[4]).replace(/[\s\-–*]+$/, ''); if (!(k >= 1 && n >= 2 && k <= n && n <= 72) || !nome) return null;
  if (!/parc/i.test(desc) && data.slice(8) + '/' + data.slice(5, 7) === String(k).padStart(2, '0') + '/' + String(n).padStart(2, '0')) return null;
  return { k, n, nome };
}
// Excel sem biblioteca: abre o zip e lê a primeira planilha com movimentos
async function deXLSX(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('não consegui abrir esta planilha');
  const arq = {}; let p = dv.getUint32(e + 16, true);
  for (let n = dv.getUint16(e + 10, true); n--;) { const nl = dv.getUint16(p + 28, true), nome = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); arq[nome] = [dv.getUint16(p + 10, true), dv.getUint32(p + 20, true), dv.getUint32(p + 42, true)]; p += 46 + nl + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true); }
  const le = async n => { const a = arq[n]; if (!a) return null; const o = a[2] + 30 + dv.getUint16(a[2] + 26, true) + dv.getUint16(a[2] + 28, true), c = u8.slice(o, o + a[1]); const txt = a[0] === 0 ? new TextDecoder().decode(c) : await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); return new DOMParser().parseFromString(txt, 'application/xml'); };
  const tg = (x, n) => [...x.getElementsByTagNameNS('*', n)], ss = await le('xl/sharedStrings.xml'), st = ss ? tg(ss, 'si').map(s => tg(s, 't').map(t => t.textContent).join('')) : [];
  for (const n of Object.keys(arq).filter(x => /^xl\/worksheets\/[^/]+\.xml$/.test(x)).sort()) {
    const ls = tg(await le(n), 'row').map(r => { const l = []; for (const c of tg(r, 'c')) { const k = (c.getAttribute('r') || '').replace(/\d/g, ''), i = k ? [...k].reduce((a, q) => a * 26 + q.charCodeAt(0) - 64, 0) - 1 : l.length, t = c.getAttribute('t'), v = tg(c, 'v')[0]?.textContent ?? ''; l[i] = t === 's' ? st[+v] : t === 'inlineStr' ? tg(c, 't').map(q => q.textContent).join('') : t === 'str' || !v || isNaN(+v) ? v : +v; } return Array.from(l, q => q ?? ''); });
    const r = deLinhas(ls); if (r?.its.length) return r;
  }
  return null;
}
// saldo de cada linha tem que fechar com o anterior; assim dá para saber se faltou algo na leitura
function confere(r) {
  const s = r.resumo, tot = r.its.reduce((a, i) => a + i.valor, 0); if (s?.ini == null) return null;
  if (s.fim != null) return s.ini + tot === s.fim;
  if (s.ent != null && s.sai != null) return s.ent - Math.abs(s.sai) === tot; return null;
}
const comIds = r => { const v = {}; r.its.forEach(i => { const b = `${r.pre}:${i.ref || i.desc}:${i.data}:${i.valor}`, n = v[b] = (v[b] || 0) + 1; i.id = n > 1 ? b + '#' + n : b; i.conta ||= r.conta; }); return r; };

const PALAVRAS = [['Mercado', /mercado(?! ?(pago|livre))|supermerc|atacad|assai|carrefour|hortifrut|padaria|acougue|sacolao|mercearia|pao de acucar/], ['Transporte', /uber|\b99\b|99 ?(app|pop|tax)|posto|combust|gasolina|estaciona|pedagio|sem parar|metro|bilhete|ipiranga|shell/], ['Saúde', /farmac|droga|raia|hospital|clinica|laborat|dentist|odonto|psicolog|unimed|academia|smart ?fit/], ['Assinaturas', /netflix|spotify|prime video|amazon prime|disney|hbo|max\.com|youtube|google (one|play)|icloud|apple\.com|chatgpt|openai|anthropic|claude|globoplay|canva/], ['Contas da casa', /energia|enel|cemig|copel|cpfl|light\b|sabesp|agua|saneament|internet|vivo|claro|\btim\b|telefon|gas\b|comgas|\boi\b/], ['Moradia', /aluguel|condomin|imobiliar/], ['Lazer', /ifood|\bifd\b|rappi|restaurant|lanch|burger|pizza|mc ?donald|bar\b|cinema|ingresso|steam|playstation|xbox|hotel|airbnb|cafe\b/], ['Educação', /escola|faculdade|curso|udemy|alura|livraria|univers/], ['Impostos', /\bdas\b|imposto|ipva|iptu|receita federal|darf|detran|\biof\b|tarifa/], ['Cartão de crédito', /fatura|cartao de credito/], ['Compras', /mercado ?livre|shopee|shein|amazon|magalu|magazine|aliexpress|americanas|loja|renner|riachuelo|casas bahia/]];
const PAL_E = [['Rendimentos', /rendiment|juros|cdb|dividend/], ['Salário', /salario|folha|provento/], ['Reembolso', /estorno|reembolso|devoluc|cashback/], ['Vendas', /venda|liberacao de dinheiro/]];
const chaveDesc = s => semAcento(s).toLowerCase().replace(/\d+/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
function categoria(i, regras = {}) { const k = chaveDesc(i.desc), e = i.valor > 0; const r = regras[(e ? 'e:' : 's:') + k]; if (r) return r; const s = semAcento(i.desc).toLowerCase(); return ((e ? PAL_E : PALAVRAS).find(([, x]) => x.test(s)) || ['Outros'])[0]; }
if (typeof module !== 'undefined') module.exports = { dinheiro, dia, linhasCSV, deLinhas, deOFX, dePDF, faturaPDF, parcelaNo, deXLSX, confere, comIds, categoria };
