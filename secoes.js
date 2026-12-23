// Secoes do site: revelacao na rolagem, vazao interativa, conta da parada e contato.
import { perfil, regioes, vazoes } from './vazoes.js';
const $ = s => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches && location.hash !== '#teste', num = n => Math.round(n).toLocaleString('pt-BR');
/* ---------- onde esta a plataforma: neste PC, no endereco fixo da meta ou no link da demonstracao (plataforma.json) ---------- */
async function descobre() {
  const fixo = document.querySelector('meta[name=plataforma]').content; if (fixo) return fixo; if (['localhost', '127.0.0.1'].includes(location.hostname)) return `${location.protocol}//${location.hostname}:4400`;
  try { const { url } = await (await fetch('plataforma.json', { cache: 'no-store' })).json(); if (!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url)) return ''; const r = await fetch(url + '/api/contato', { credentials: 'omit', signal: AbortSignal.timeout(8000) }); return r.ok ? url : ''; } catch { return ''; }
}
const plataforma = descobre();
for (const a of document.querySelectorAll('[data-entrar]')) { a.removeAttribute('href'); a.setAttribute('role', 'button'); a.tabIndex = 0; plataforma.then(u => { if (u) { a.href = u + '/'; a.removeAttribute('role'); a.removeAttribute('tabindex'); } }); const vai = async e => { if (a.href) return; e.preventDefault(); const u = await plataforma; if (u) location.href = u + '/'; else abre($('#fora')); }; a.addEventListener('click', vai); a.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') vai(e); }); }

/* ---------- traco vira nanquim com a rolagem, borda rasgada ---------- */
const prob = $('#problema'), tinta = $('#tinta'), frases = [...document.querySelectorAll('.revela span')], dente = Array.from({ length: 45 }, (_, i) => Math.sin(i * 12.9) * 1.1 + Math.sin(i * 5.3) * 1.6); let visto = -1;
function rola() { const q = prob.getBoundingClientRect(), k = calmo ? 1 : Math.max(0, Math.min(1, (innerHeight * .45 - q.top) / (q.height - innerHeight * .72))); if (k === visto) return; visto = k; const y = k * 108 - 4; tinta.style.clipPath = k >= 1 ? 'none' : `polygon(0 0,100% 0,${dente.map((d, i) => `${100 - i / 44 * 100}% ${Math.max(0, y + d).toFixed(2)}%`).join(',')})`; frases.forEach((f, i) => f.classList.toggle('ok', k > i / frases.length * .82 + .02)); }
if (calmo) prob.style.height = 'auto'; let pede = 0; addEventListener('scroll', () => { pede ||= requestAnimationFrame(() => { pede = 0; rola(); }); }, { passive: true }); addEventListener('resize', () => { visto = -1; rola(); }); rola();

/* ---------- peca 3D balancando nos passos 3 e 4 (folha de 25 quadros) ---------- */
{ const G = [...document.querySelectorAll('.giro')], pos = (g, i) => { g.style.backgroundPosition = `${i % 5 * 25}% ${Math.floor(i / 5) * 25}%`; }; let q = 0, ult = -1; const move = t => { q = requestAnimationFrame(move); const i = Math.round((1 - Math.cos(t / 1500)) / 2 * 24); if (i !== ult) { ult = i; for (const g of G) pos(g, i); } }; for (const g of G) pos(g, 9);
  new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) for (const g of G) g.style.backgroundImage ||= `url(${g.dataset.img})`; }, { rootMargin: '900px' }).observe($('.passos')); if (!calmo) new IntersectionObserver(e => { cancelAnimationFrame(q); if (e.at(-1).isIntersecting) q = requestAnimationFrame(move); }).observe($('.passos')); }

/* ---------- vazao ---------- */
const E = 134, X = x => 150 + (x + .05) * E, Y = y => 598 - (y - .32) * E, P = (o, i) => { const p = perfil[i]; return X(p[0] + p[2] * o).toFixed(1) + ' ' + Y(p[1] + p[3] * o).toFixed(1); }, I = perfil.map((_, i) => i), NOMES = ['Capô', 'Parede', 'Colher'], svg = $('#corte'), linha = o => 'M' + I.map(i => P(o, i)).join('L');
svg.innerHTML = `<path class="lv" d="M${X(.24)} ${Y(4.42)}V${Y(3.42)}L${X(.72)} ${Y(2.9)}V${Y(.53)}M0 ${Y(4)}H${X(0)}M0 ${Y(.32)}H640"/><circle class="lv" cx="${X(0)}" cy="${Y(3.58)}" r="${.4 * E}"/><g id="faixa"></g><path class="ch" d="${linha(0)}"/><path class="ch" d="${linha(-.075)}"/>${regioes.slice(0, 3).map((a, k) => { const i = Math.round((a + regioes[k + 1]) / 2 - (k === 0 ? 8 : 0)), p = perfil[i]; return `<text x="${X(p[0] - p[2] * .22)}" y="${Y(p[1] - p[3] * .3) + 5}">${NOMES[k]}</text>`; }).join('')}<path class="al" id="alvo"/>`;
$('#barras').innerHTML = '<p>Quanto do desgaste cai em cada parte</p>' + NOMES.map(n => `<div><span>${n}</span><i></i><b></b></div>`).join(''); let atual = null, anim = 0;
function pinta(m) { $('#faixa').innerHTML = `<path class="dg" d="M${I.map(i => P(0, i)).join('L')}L${I.map(i => P(m[i] ** .8 * .95, i)).reverse().join('L')}Z"/>`; }
function vaz() { const v = vazoes[$('#vaz').value], de = atual || v, t0 = performance.now(), n0 = +$('#ind').textContent; $('#vazN').textContent = num(v.q) + ' t/h'; $('#vaz').setAttribute('aria-valuetext', num(v.q) + ' toneladas por hora'); $('#crit').textContent = v.c; [...$('#barras').querySelectorAll('div')].forEach((d, i) => { d.children[1].style.transform = `scaleX(${v.p[i] / 100})`; d.children[2].textContent = v.p[i] + '%'; });
  const k = Math.round(v.s / vazoes.S), p = perfil[Math.min(perfil.length - 1, k)], x = X(p[0] + p[2] * .02), y = Y(p[1] + p[3] * .02); $('#alvo').setAttribute('d', `M${x - 11} ${y - 11}h22v22h-22z`); cancelAnimationFrame(anim); const passo = t => { const k = calmo ? 1 : Math.min(1, (t - t0) / 380), s = 1 - (1 - Math.max(0, k)) ** 3; atual = { m: v.m.map((b, i) => de.m[i] + (b - de.m[i]) * s) }; pinta(atual.m); $('#ind').textContent = Math.round(n0 + (v.i - n0) * s); if (k < 1) anim = requestAnimationFrame(passo); }; anim = requestAnimationFrame(passo); }
{ let L = 0; for (let i = 1; i < perfil.length; i++) L += Math.hypot(perfil[i][0] - perfil[i - 1][0], perfil[i][1] - perfil[i - 1][1]); vazoes.S = L / (perfil.length - 1); } $('#vaz').addEventListener('input', vaz); vaz();

/* ---------- conta da parada: so os numeros do visitante ---------- */
const le = i => { const n = Number(i.value.trim().replace(/\./g, '').replace(',', '.')), ok = i.value.trim() !== '' && Number.isFinite(n) && n >= 0; i.setAttribute('aria-invalid', !ok); return ok ? n : NaN; }, reais = n => 'R$ ' + num(n);
function conta() { const f = $('#calc').elements, [h, c, m, n] = ['h', 'c', 'm', 'n'].map(k => le(f[k])), cada = h * c + m, ok = Number.isFinite(cada) && Number.isFinite(n); $('#cada').textContent = Number.isFinite(cada) ? reais(cada) : 'R$ ...'; $('#ano').textContent = ok ? reais(cada * n) : 'R$ ...'; $('#frase').textContent = !ok ? 'Preencha os quatro campos só com números.' : n >= 1 ? `Com uma troca a menos por ano, ${reais(cada)} ficam na operação.` : 'Com menos de uma troca por ano, compare com o custo de uma troca só.'; }
$('#calc').addEventListener('input', conta); $('#calc').addEventListener('focusout', e => { const n = le(e.target); if (Number.isFinite(n)) e.target.value = n.toLocaleString('pt-BR'); }); conta();

/* ---------- popup: a linha laranja cruza a tela e abre a folha, como no hero ---------- */
function abre(d) { if (d.open) return; d.classList.remove('sai'); d.showModal(); if (d.id === 'pop' && matchMedia('(hover: hover)').matches) (d.querySelector('input:enabled') || d.querySelector('.foi'))?.focus({ preventScroll: true }); }
function fechaPop(d) { if (!d.open || d.classList.contains('sai')) return; d.classList.add('sai'); setTimeout(() => { d.close(); d.classList.remove('sai'); }, 300); }
for (const d of document.querySelectorAll('.pop')) { d.addEventListener('cancel', e => { e.preventDefault(); fechaPop(d); }); d.addEventListener('pointerdown', e => { if (e.target === d) fechaPop(d); }); d.querySelector('.fx').addEventListener('click', () => fechaPop(d)); }
// as gravuras do popup carregam depois da pagina, para nao atrasar a abertura
{ const traz = () => { for (const g of document.querySelectorAll('#pop img[data-src]')) { g.src = g.dataset.src; g.removeAttribute('data-src'); } }; document.readyState === 'complete' ? setTimeout(traz, 1500) : addEventListener('load', () => setTimeout(traz, 1500)); for (const a of document.querySelectorAll('a[href="#contato"]')) for (const e of ['pointerenter', 'focus', 'click']) a.addEventListener(e, traz, { once: true }); }

/* ---------- contato: o mesmo formulario no rodape e no popup, cai no CRM da plataforma ---------- */
const F1 = $('#fale'), F2 = F1.cloneNode(true); F2.id = 'falePop'; $('#pop .cp').append(F2); for (const F of [F1, F2]) liga(F);
for (const a of document.querySelectorAll('a[href="#contato"]')) { a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); abre($('#pop')); }); }
function liga(F) {
  const av = F.querySelector('.aviso'), b = F.querySelector('button'); let base = '';
  plataforma.then(u => { base = u; if (u) b.disabled = false; else { for (const x of F.elements) x.disabled = true; F.querySelector('small').textContent = 'O envio está desligado agora. Tente de novo mais tarde.'; } });
  F.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); av.textContent = ''; });
  F.addEventListener('submit', async e => {
    e.preventDefault(); if (b.disabled) return; const ruim = [...F.elements].filter(x => x.name && x.name !== 'site' && (!x.checkValidity() || (x.required && !x.value.trim()))); for (const x of ruim) x.setAttribute('aria-invalid', 'true'); if (ruim.length) { av.textContent = ruim[0].name === 'email' && ruim[0].value.trim() ? 'Confira o e-mail.' : 'Preencha os campos marcados.'; ruim[0].focus(); return; }
    b.disabled = true; b.textContent = 'Enviando'; try { const r = await fetch(base + '/api/contato', { method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(F))) }), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.erro || 'Não deu para enviar agora. Tente de novo.'), { nosso: true }); F.innerHTML = '<div class="foi" tabindex="-1"><h3>Recebemos o seu pedido</h3><p>A gente vai ler e responder no endereço que você deixou.</p></div>'; F.firstChild.focus({ preventScroll: true }); }
    catch (x) { av.textContent = x.nosso ? x.message : 'Não deu para enviar agora. O que você escreveu continua aqui: tente de novo em alguns minutos.'; b.disabled = false; b.textContent = 'Pedir análise'; }
  });
}
