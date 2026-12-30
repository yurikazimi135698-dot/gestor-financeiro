const c=require('./core.js'),A=require('assert');
let l={valor:1200000,taxa:2.2,inicio:'2026-01-31',pagas:9};l.parcela=c.parcelaDe(l.valor,2.2,24);
let r=c.amortizar(l);console.log(l.parcela,r.total,r.pct,r.saldo,r.juros,r.fim,r.rows[1].data);
A.equal(r.total,24);A.equal(r.pct,37);
A(Math.abs(r.rows.reduce((s,x)=>s+x.pago,0)-l.valor-r.juros)<24);
// saldo fechado: PV das parcelas restantes
A(Math.abs(r.saldo-l.parcela*(1-1.022**-15)/0.022)<30);
for(const [v,t,n] of [[1000000,0,10],[1000000,0,3],[5000000,1.99,48],[30000000,0.8,360],[99999,5,7]]){const p=c.parcelaDe(v,t,n);A.equal(c.amortizar({valor:v,taxa:t,parcela:p,inicio:'2026-05-10'}).total,n);const pr=Math.round(p*1);const tx=c.taxaDe(v,pr,n);A(Math.abs(tx-t)<0.01,tx+' '+t);A.equal(c.amortizar({valor:v,taxa:tx,parcela:pr,inicio:'2026-05-10'}).total,n)}
A.equal(c.amortizar({valor:1e6,taxa:5,parcela:50000,inicio:'2026-05-10'}).ok,false);
A.equal(c.taxaDe(1e6,1000,3),null);
let x=c.amortizar({...l,extras:[{id:'a',apos:9,valor:200000,data:'2026-10-01'}]});A.equal(x.saldo,r.saldo-200000);A(x.total<24);
A(c.amortizar({...l,extras:[{id:'a',apos:9,valor:r.saldo,data:'2026-10-01'}]}).pct===100);
const g=c.gerar([['a',{tipo:'saida',desc:'x',valor:1,data:'2026-12-31',rep:'mes',cat:'O',m:{'2027-01':{skip:true}}}],['b',{tipo:'saida',desc:'p',valor:1,data:'2026-12-31',rep:'parc',n:3,cat:'O'}]],[['e',l]],c.ymI('2027-03'));
console.log(g.filter(i=>i.id!='e').map(i=>i.id+i.data+(i.parc||'')).join(' '));
A.equal(c.tempo(16),'1 ano e 4 meses');console.log('ok');
{const N={fecha:3,vence:10},I={fecha:28,vence:5};
A.equal(c.faturaDe('2026-12-02',N),'2026-12');A.equal(c.faturaDe('2026-12-03',N),'2027-01');A.equal(c.faturaDe('2026-12-27',I),'2027-01');A.equal(c.faturaDe('2026-12-28',I),'2027-02');A.equal(c.faturaDe('2026-02-28',{fecha:31,vence:10}),'2026-04');
A.equal(c.fechamento('2027-01',N),'2027-01-03');A.equal(c.fechamento('2027-01',I),'2026-12-28');
const g=c.gerar([['a',{tipo:'saida',desc:'x',valor:1000,data:'2026-12-10',rep:'nao',cat:'L',cartao:'n',m:{}}],['r',{tipo:'entrada',desc:'est',valor:300,data:'2026-12-11',rep:'nao',cat:'L',cartao:'n',m:{}}],['z',{tipo:'saida',desc:'solto',valor:5,data:'2026-12-10',rep:'nao',cat:'L',cartao:'apagado',m:{}}]],[['e',{nome:'TV',valor:30000,taxa:0,parcela:3000,inicio:'2026-11-20',pagas:0,cartao:'n',cat:'Compras'}]],c.ymI('2027-03'));
let f=c.comFaturas(g,new Map([['n',{nome:'Nu',...N,faturas:{'2026-12':true}}]]));
const j=f.lista.find(i=>i.key==='n|f2027-01');A.equal(j.valor,1000-300+3000);A.equal(j.data,'2027-01-10');A.equal(j.pago,false);A.equal(f.lista.find(i=>i.key==='n|f2026-12').pago,true);A.equal(f.lista.filter(i=>i.id==='z').length,1);
A.equal(f.det.filter(i=>i.ym==='2027-01').reduce((s,i)=>s+i.valor,0),j.valor);console.log('cartao ok')}
