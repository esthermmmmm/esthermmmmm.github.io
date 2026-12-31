{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Letras do nome como traçados soltos, para animar uma a uma */
$$('.nome,footer .w').forEach(s => {
  s.innerHTML = $('#word').innerHTML;
  [...s.children].forEach((p, i) => p.style.setProperty('--i', i));
});

/* Menu no celular */
const topo = $('header'), botao = $('.abre-menu');
const menu = abre => { topo.classList.toggle('aberto', abre); botao.setAttribute('aria-expanded', abre); botao.textContent = abre ? 'Fechar' : 'Menu'; };
botao.addEventListener('click', () => menu(!topo.classList.contains('aberto')));
topo.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && topo.classList.contains('aberto')) { menu(false); botao.focus(); } });

/* Etapas: cada uma acrescenta um anel, como no tronco */
const aneis = [[129,182,598,627,152,160,615],[75,255,553,674,135,180,613],[48,293,529,698,125,185,612],[0,369,484,745,120,190,608]];
const anel = ([l,r,t,b,tx,bx,ly]) => {
  const ry = ly + (b - t) * .12, k = .56;
  return `M${tx} ${t}C${tx+(r-tx)*k} ${t} ${r} ${ry-(ry-t)*k} ${r} ${ry}S${bx+(r-bx)*k} ${b} ${bx} ${b}S${l} ${ly+(b-ly)*k} ${l} ${ly}S${tx-(tx-l)*k} ${t} ${tx} ${t}Z`;
};
$$('.etapas li').forEach((li, i) => li.insertAdjacentHTML('afterbegin',
  `<svg viewBox="-3 481 375 267" aria-hidden="true">${aneis.map((a, n) => `<path pathLength="1" style="--n:${n}" class="${n > i ? 'v' : ''}" d="${anel(a)}"/>`).join('')}</svg>`));
$('.veios').innerHTML = aneis.map(a => `<path d="${anel(a)}"/>`).join('');

/* Ao rolar: monograma se desenha, fotos se abrem, anéis crescem, nome sobe no rodapé */
if (!calmo) {
  const olho = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach((e, i) => {
      olho.unobserve(e.target);
      setTimeout(() => e.target.classList.remove('espera'), i * 110);
    });
  }, {rootMargin: '0px 0px -8% 0px'});
  $$('.madeira svg,.peca .f,.etapas svg,footer .w').forEach(x => {
    if (x.getBoundingClientRect().top > innerHeight) { x.classList.add('espera'); olho.observe(x); }
  });
}

/* Ampliar fotos */
const pecas = $$('.peca'), dlg = $('dialog'), tira = $('.tira');
tira.innerHTML = pecas.map(p => { const i = p.querySelector('img'); return `<figure><img loading="lazy" src="${i.getAttribute('src')}" alt="${i.alt}"></figure>`; }).join('');
let atual = 0;
const legenda = () => { $('#leg').textContent = pecas[atual].dataset.nome; };
const vai = (n, suave = true) => { atual = (n + pecas.length) % pecas.length; tira.scrollTo({left: atual * tira.clientWidth, behavior: suave ? 'smooth' : 'instant'}); legenda(); };
pecas.forEach((p, n) => p.addEventListener('click', () => { dlg.showModal(); vai(n, false); }));
tira.addEventListener('scrollend', () => { atual = Math.round(tira.scrollLeft / tira.clientWidth); legenda(); });
$('#ant').addEventListener('click', () => vai(atual - 1));
$('#prox').addEventListener('click', () => vai(atual + 1));
$('#fecha').addEventListener('click', () => dlg.close());
dlg.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); vai(atual - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); vai(atual + 1); }
});

/* Pedido de orçamento: monta a mensagem e abre o WhatsApp */
const zap = m => `https://wa.me/${CONTATO.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(m)}`;
const form = $('.orc form'), campos = [...form.elements], CH = 'dimogano-pedido';
try { const d = JSON.parse(localStorage.getItem(CH) || '{}'); campos.forEach(c => { if (d[c.id]) c.value = d[c.id]; }); } catch {}
const monta = () => {
  const v = Object.fromEntries(campos.map(c => [c.id, c.value.trim()]));
  const m = [
    `Olá! ${v.nome ? `Meu nome é ${v.nome} e gostaria` : 'Gostaria'} de um orçamento com a Di Mogano.\n`,
    v.peca && `Peça: ${v.peca}`, v.ambiente && `Ambiente: ${v.ambiente}`,
    v.medidas && `Medidas: ${v.medidas}`, v.cidade && `Cidade: ${v.cidade}`, v.ideia && `\n${v.ideia}`,
  ].filter(x => x).join('\n').trim();
  $('#msg').textContent = m;
  $('#zap').href = $('#zap-rapido').href = zap(m);
  try { localStorage.setItem(CH, JSON.stringify(v)); } catch {}
};
/* O formulário curto da abertura e o completo guardam as mesmas respostas */
$('#r-ambiente').innerHTML = $('#ambiente').innerHTML;
const curtos = $$('[data-par]'), par = c => $('#' + c.dataset.par);
const espelha = () => curtos.forEach(c => { c.value = par(c).value; });
curtos.forEach(c => c.addEventListener('input', () => { par(c).value = c.value; monta(); }));
$('#rapido').addEventListener('submit', e => e.preventDefault());
espelha();
form.addEventListener('input', () => { monta(); espelha(); }); form.addEventListener('submit', e => e.preventDefault()); monta();
$('#copia').addEventListener('click', async e => {
  let ok = true;
  try { await navigator.clipboard.writeText($('#msg').textContent); }
  catch { ok = false; getSelection().selectAllChildren($('#msg')); }
  e.target.textContent = ok ? 'Copiada' : 'Texto selecionado';
  setTimeout(() => { e.target.textContent = 'Copiar mensagem'; }, 2200);
});

/* Guia de medidas: o pedido chega como mensagem para a marcenaria */
const pede = $('#pede-guia');
const pedeGuia = () => {
  const nome = $('#guia-nome').value.trim(), movel = $('#guia-peca').value.trim();
  $('#zap-guia').href = zap(`Olá! ${nome ? `Meu nome é ${nome} e quero` : 'Quero'} receber o guia de medidas da Di Mogano.${movel ? ` Estou pensando em: ${movel}.` : ''}`);
};
pede.addEventListener('input', pedeGuia); pede.addEventListener('submit', e => e.preventDefault()); pedeGuia();

/* Contatos vindos de config.js */
$('#aviso').hidden = !!CONTATO.whatsapp;
const elo = (href, txt) => { const a = document.createElement('a'); a.href = href; a.textContent = txt; $('#contatos').append(a); };
if (CONTATO.whatsapp) {
  const [, ddd, p1, p2] = CONTATO.whatsapp.match(/^55(\d{2})(\d{4,5})(\d{4})$/) || [];
  elo(zap('Olá! Vim pelo site da Di Mogano.'), ddd ? `WhatsApp\n(${ddd}) ${p1}-${p2}` : 'WhatsApp');
}
if (CONTATO.instagram) elo(`https://www.instagram.com/${CONTATO.instagram}/`, `@${CONTATO.instagram}`);
if (CONTATO.email) elo(`mailto:${CONTATO.email}`, CONTATO.email);
$('#onde').textContent = CONTATO.endereco;
}
