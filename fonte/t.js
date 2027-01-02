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
{ // pagamentos: pagamento maior que a fatura, parcial e antecipado (valores inventados)
const S=(id,v,data,cartao)=>[id,{tipo:'saida',desc:id,valor:v,data,rep:'nao',cat:'O',cartao,m:{}}],cs=(id,o)=>new Map([[id,{nome:id,faturas:{},...o}]]),fat=(L,k,h='2026-12-30')=>{const f=c.comFaturas(c.gerar(L,[],c.ymI('2027-03')),k,h);for(const m of ['2026-11','2026-12','2027-01','2027-02'])for(const t of ['entrada','saida']){const z=l=>l.filter(i=>i.ym===m&&i.tipo===t).reduce((a,i)=>a+i.valor,0);A.equal(z(f.lista),z(f.det),m+t)}return m=>f.lista.find(i=>i.kind==='fat'&&i.ym===m)};
let q=fat([S('a',190000,'2026-12-01','n'),S('b',150000,'2026-12-20','n'),S('d',50000,'2027-01-15','n')],cs('n',{fecha:10,vence:18,pagos:[{id:'1',data:'2026-12-07',valor:140000},{id:'2',data:'2026-12-14',valor:175000}]}));
A.equal(q('2027-01').saldo,-25000);A.equal(q('2027-01').credito,25000);A.equal(q('2027-01').falta,0);A.equal(q('2027-01').valor,0);A.equal(q('2027-02').falta,50000-25000);A.equal(q('2026-12').pago,true);
q=fat([S('a',300000,'2026-12-01','m'),S('b',400000,'2026-12-20','m')],cs('m',{fecha:8,vence:13,pagos:[{id:'1',data:'2026-12-07',valor:220000},{id:'2',data:'2026-12-13',valor:80000},{id:'3',data:'2026-12-27',valor:30000}]}));
A.equal(q('2027-01').falta,370000);A.equal(q('2027-01').credito,0);
q=fat([S('a',100000,'2026-12-01','n')],cs('n',{fecha:10,vence:18,pagos:[{id:'1',data:'2026-12-14',valor:100000}]}));A.equal(q('2026-12').pago,true);
const P=(id,tipo,valor,data,conta,desc)=>({id,tipo,valor,data,conta,desc});
A.deepEqual(c.paresInternos([P('s','saida',100,'2026-12-01','A','Pix enviado Fulano Teste'),P('e','entrada',100,'2026-12-01','B','Transferência Recebida|FULANO TESTE'),P('x','entrada',100,'2026-12-01','C','Pix recebido Maria'),P('y','saida',100,'2026-12-01','C','Pix enviado Fulano Teste')]).length,1);console.log('pagamentos ok')}
{ // cartão ligado ao banco (valores inventados): limite usado − parcelas futuras
const cd={nome:'X',fecha:8,vence:13},p=(id,data,valor,o={})=>({id,data,desc:id,valor:-valor,...o}),mk=(at,usado,itens,conta=[],o={})=>{const a={conta:'X (cartao)',tipo:'CREDIT',grupo:1,atualizado:at+'T10:00',usado,itens,...o};return c.montaBanco({contas:[a,{conta:'X',tipo:'BANK',grupo:1,itens:conta}]},a)};
const T=[p('ant','2026-11-20',90000,{s:'F'}),p('tv1','2026-12-20',10000,{k:1,n:3,s:'A'}),p('merc','2026-12-22',25000,{s:'A'}),p('fecha','2026-12-08',5000,{s:'A'}),p('tv2','2027-02-04',10000,{k:2,n:3,fut:1}),p('tv3','2027-03-04',10000,{k:3,n:3,fut:1})],pgA={id:'c1',data:'2026-12-13',valor:-90000,desc:'Pagamento de fatura'};
const ver=(b,h)=>{const e=c.espelho(cd,b),f=c.comFaturas([],new Map([['x',{...cd,banco:b,desde:'2027-01'}]]),h||b.em),z=(l,m)=>l.filter(i=>i.ym===m).reduce((s,i)=>s+i.valor,0);for(const m of ['2026-12','2027-01','2027-02','2027-03'])A.equal(z(f.lista,m),z(f.det,m),m);return {e,f,g:m=>f.lista.find(i=>i.kind==='fat'&&i.ym===m)}};
let x=ver(mk('2026-12-30',60000,T,[pgA]));A.equal(x.e.valor,40000);A.equal(x.e.certo,true);A.equal(x.e.resto,0);A.equal(x.g('2027-01').falta,40000);A.equal(x.g('2027-02').falta,10000);
// o mesmo pagamento na conta e no cartão conta uma vez; desconto que o banco não detalha aparece como resto
const adi={id:'c2',data:'2026-12-27',valor:-8000,desc:'Pagamento de fatura'},rec={id:'k2',data:'2026-12-27',valor:8000,desc:'Pagamento recebido'};
x=ver(mk('2026-12-30',52000,[...T,rec],[pgA,adi]));A.equal(x.e.valor,32000);A.equal(x.e.pagos.length,1);A.equal(x.e.certo,true);
x=ver(mk('2026-12-30',49000,[...T,rec],[pgA,adi]));A.equal(x.e.valor,29000);A.equal(x.e.resto,3000);A.equal(x.g('2027-01').falta,29000);
// crédito: pagou mais que a fatura; abate a próxima
x=ver(mk('2026-12-30',15000,T,[pgA,{id:'c3',data:'2026-12-12',valor:-45000,desc:'Pagamento de fatura'}]));A.equal(x.e.valor,-5000);A.equal(x.g('2027-01').credito,5000);A.equal(x.g('2027-01').valor,0);A.equal(x.g('2027-02').falta,5000);
// fatura fechada e ainda não paga, com compra nova na seguinte; depois, paga
const N=[...T.map(i=>i.id==='tv2'?i:i),p('nova','2027-01-09',7000,{s:'A'})];
x=ver(mk('2027-01-10',67000,N,[pgA]));A.equal(x.e.at,'2027-02');A.equal(x.e.fechada,40000);A.equal(x.g('2027-01').falta,40000);A.equal(x.g('2027-02').falta,17000);
x=ver(mk('2027-01-13',27000,N,[pgA,{id:'c4',data:'2027-01-12',valor:-40000,desc:'Pagamento de fatura'}]));A.equal(x.e.fechada,0);A.equal(x.g('2027-01').pago,true);A.equal(x.g('2027-01').valor,40000);A.equal(x.g('2027-02').falta,17000);
// limite velho que não fecha: usa as compras e avisa; valor digitado manda
x=ver(mk('2026-12-30',58000,T,[pgA],{velho:true}));A.equal(x.e.valor,40000);A.equal(x.e.velho,true);
let b=mk('2026-12-30',60000,T,[pgA]);b.conf={fat:'2027-01',valor:41234};x=ver(b);A.equal(x.g('2027-01').falta,41234);
x=ver(mk('2026-12-30',undefined,T,[pgA]));A.equal(x.e.valor,40000);
// antes do limite de 5 anos as parcelas longas também saem da fatura atual
// limite usado a mais que as compras, com fatura fechada: o excesso é da aberta; a menos: abate a fechada
x=ver(mk('2027-01-10',70000,N,[pgA]));A.equal(x.e.fechada,40000);A.equal(x.e.valor,20000);A.equal(x.e.resto,-3000);A.equal(x.g('2027-01').falta,40000);
x=ver(mk('2027-01-10',63000,N,[pgA]));A.equal(x.e.fechada,36000);A.equal(x.e.valor,17000);
// fechada já paga e gasto novo sem detalhe não vira atraso
x=ver(mk('2027-01-12',30000,N,[pgA,{id:'c4',data:'2027-01-11',valor:-40000,desc:'Pagamento de fatura'}]));A.equal(x.e.fechada,0);A.equal(x.e.valor,20000);A.equal(x.g('2027-01').pago,true);
// total da fatura fechada vindo do banco: igual às compras (bruto ou líquido) não muda nada; diferente, vale o do banco
const pre={id:'c5',data:'2026-12-28',valor:-10000,desc:'Pagamento de fatura'};
for(const t of [40000,30000]){x=ver(mk('2027-01-10',57000,N,[pgA,pre],{faturas:[{f:'2027-01',total:t}]}));A.equal(x.e.fechada,30000);A.equal(x.e.valor,17000)}
A.deepEqual(x.g('2027-01').pagos.map(p=>p.valor),[10000]);A.equal(x.g('2027-01').compras-x.g('2027-01').jaPago,x.g('2027-01').falta);
x=ver(mk('2027-01-10',63000,N,[pgA],{faturas:[{f:'2027-01',total:35500}]}));A.equal(x.e.fechada,35500);A.equal(x.e.valor,17500);
console.log('espelho ok')}
{ // compras parceladas (valores inventados)
const cd={nome:'X',fecha:8,vence:13},p=(id,data,valor,k,n,o={})=>({id,data,desc:o.desc||'LOJA A',valor:-valor,k,n,...o});
const its=[p('a1','2026-12-20',10000,1,3),p('a2','2027-02-04',10000,2,3,{fut:1}),p('a3','2027-03-04',10002,3,3,{fut:1}),p('b1','2026-12-20',10000,1,3),p('b2','2027-02-04',10000,2,3,{fut:1}),p('b3','2027-03-04',10000,3,3,{fut:1}),p('c4','2027-01-04',5000,4,5,{fut:1,desc:'MOVEIS IMPORT'}),p('c5','2027-02-04',5000,5,5,{fut:1,desc:'Moveis*IMP'}),p('d2','2026-12-04',7000,2,2,{desc:'FIM'})];
const a={conta:'X (cartao)',tipo:'CREDIT',grupo:1,atualizado:'2026-12-30T10:00',usado:70002,itens:its},c1={...cd,banco:c.montaBanco({contas:[a]},a)},l=c.parcelasDoBanco('x',c1),s=q=>q.rest.reduce((t,x)=>t+x.valor,0);
A.equal(l.length,4);A.equal(l.reduce((t,q)=>t+s(q),0),70002);const m=l.find(q=>q.n===5);A.equal(m.rest.length,2);A.equal(m.inicio,'2026-10');A.equal(m.fim,'2027-02');A.equal(m.total,25000);A.equal(l.find(q=>q.n===2).rest.length,0);
const q=l.filter(x=>x.n===3)[0];let z=c.antecipa(q,0);A.equal(z.pagar,0);A.equal(z.meses,0);A.equal(z.saldo,s(q));z=c.antecipa(q,1,500);A.equal(z.pagar,q.rest[2].valor-500);A.equal(z.economia,500);A.equal(z.meses,1);A.equal(z.fim,'2027-02');z=c.antecipa(q,3);A.equal(z.saldo,0);A.equal(z.meses,3);A.equal(z.fim,null);A.equal(z.pagar,s(q));
let k=c.quitaCom(l,12000);A.equal(k.quita.length,1);A.equal(k.quita[0],m);A.equal(k.sobra,2000);A.equal(k.mensal,5000);k=c.quitaCom(l,70002);A.equal(k.quita.length,3);A.equal(k.sobra,0);A.equal(c.quitaCom(l,100).quita.length,0);console.log('parcelados ok')}
