// Hero 2: o traco se desenha, a linha laranja abre do meio e revela a ilustracao. Depois, o mapa de desgaste e os pontos.
import { criarCena, REG, perfilEm, mediaEm, NP, COMP } from './peca2.js';
import { casos } from './dados.js';
const $ = s => document.querySelector(s), folha = $('#folha'), mesa = $('#mesa'), [A, B] = casos, N = n => Math.round(n).toLocaleString('pt-BR'), toque = matchMedia('(hover: none)').matches;
const pc = n => A.partes.find(p => p[0] === n)[1] + '%', em = (s, z = .5) => { const p = perfilEm(s); return [p.x - p.nx * .04, p.y - p.ny * .04, z]; }, pico = (a, b) => { let m = 0, k = a; for (let i = Math.ceil(a / COMP * NP); i <= b / COMP * NP; i++) if (mediaEm(i) > m) { m = mediaEm(i); k = i / NP * COMP; } return k; };
const PONTOS = [
  { p: [-.72, 4.12, .5], c: 'Entrada do minério', n: N(A.q) + ' t/h', x: `A conta usa os dados da sua operação. Com ${N(B.q)} t/h, o índice de desgaste sobe ${B.indice - A.indice}%.` },
  { p: em(pico(REG[0], REG[1])), c: 'Capô, primeiro impacto', n: pc('Capô'), x: 'do desgaste. O minério sai da correia e bate primeiro aqui.', r: 0 },
  { p: em((REG[1] + REG[2]) / 2), c: 'Parede', n: pc('Parede'), x: 'do desgaste. Aqui não precisa gastar com reforço primeiro.', r: 1 },
  { p: em(pico(REG[2], REG[3])), c: 'Colher, ponto crítico', n: pc('Colher'), x: 'do desgaste. É o primeiro lugar para reforçar.', r: 2 }];
$('#pts').innerHTML = PONTOS.map((p, i) => `<button type="button" data-i="${i}" aria-expanded="false" aria-label="${p.c}"></button>`).join('');
const F = ['Mapa de desgaste', 'Ponto crítico', 'Compara condições de operação', 'Relatório em PDF', 'Conversa direto com a equipe']; $('#fita').innerHTML = [...F, ...F].map((x, i) => `<span${i >= F.length ? ' aria-hidden="true"' : ''}>${x}</span>`).join(''); $('#fita').innerHTML += $('#fita').innerHTML.replaceAll('<span>', '<span aria-hidden="true">');

let c = null, agora = 0, ult = 0, vista = true, fila = [], aberto = -1, vez = 0, lado = '', cresce = 1; const suave = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, anda = (ms, fn) => new Promise(ok => fila.push({ t0: agora, ms, fn, ok }));
function tique(t) { requestAnimationFrame(tique); const dt = Math.min(50, t - ult); ult = t; if (!vista) return; agora += dt; for (const f of [...fila]) { const k = Math.min(1, (agora - f.t0) / f.ms); f.fn?.(k); if (k >= 1) { fila = fila.filter(x => x !== f); f.ok(); } } if (c.quadro() && folha.dataset.t !== c.largo + 'x' + c.alto) { folha.dataset.t = c.largo + 'x' + c.alto; lado = ''; coloca(); mapa(); } }
const coloca = () => { for (const b of $('#pts').children) { const [x, y] = c.naTela(...PONTOS[b.dataset.i].p); b.style.transform = `translate(${x}px,${y}px)`; } if (aberto >= 0) ficha(); };
const ficha = () => { const [x, y] = c.naTela(...PONTOS[aberto].p), q = $('#ficha'), w = q.offsetWidth, h = q.offsetHeight, dir = aberto && x + w + 40 < c.largo; q.classList.toggle('cima', y > c.alto * .5); q.style.transform = `translate(${dir || x < w + 34 ? x + 20 : x - w - 20}px,${Math.max(14, Math.min(c.alto - h - 14, y + 16))}px)`; };
// diagrama de desgaste ao longo do perfil: quanto mais largo, mais gasta
function mapa() { const g = [0, 1, 2].map(k => { const a = [], b = [], i0 = Math.round(REG[k] / COMP * NP), i1 = Math.round(REG[k + 1] / COMP * NP); for (let i = i0; i <= i1; i++) { const p = perfilEm(i / NP * COMP), o = .012 + mediaEm(i) ** .8 * .62 * cresce, f = d => c.naTela(p.x + p.nx * d, p.y + p.ny * d, .6).map(v => v.toFixed(1)).join(' '); a.push(f(0)); b.push(f(o)); } return `<path data-r="${k}" d="M${a.join('L')}L${b.reverse().join('L')}Z"/>`; }); $('#mapa').innerHTML = cresce ? g.join('') : ''; }
// linhas de chamada com as medidas do modelo, do lado em que o mouse esta
function guias(esq) { const l = esq ? 'e' : 'd'; if (l === lado) return; lado = l; const Q = c.naTela, z = .65, X = esq ? 34 : c.largo - 34, Y = 34, ys = [.6, 2.6, 4.4].map(y => Q(1, y, z)[1]), xs = [0, 2.2].map(x => Q(x, 3, z)[0]), x0 = esq ? xs[0] + 40 : xs[1], m = c.largo < 760; $('#guias').innerHTML = (m ? '' : ys.map(y => `<path class="tr" d="M${x0} ${y}H${X}"/>`).join('') + `<path class="ct" d="M${X} ${ys[0]}V${ys[2]}"/><text x="${X + (esq ? 9 : -9)}" y="${(ys[0] + ys[1]) / 2}" text-anchor="${esq ? 'start' : 'end'}">3.800 mm</text>`) + xs.map(x => `<path class="tr" d="M${x} ${Y}V${ys[2]}"/>`).join('') + `<path class="ct" d="M${xs[0]} ${Y}H${xs[1]}"/><text x="${(xs[0] + xs[1]) / 2}" y="${Y + 19}" text-anchor="middle">2.200 mm</text>`; }

/* ---------- abertura ---------- */
const r1 = $('#r1'), r2 = $('#r2'), regua = (k, y, o = 1) => { r1.style.transform = `translateY(${-y}px) scaleX(${k})`; r2.style.transform = `translateY(${y}px) scaleX(${y ? k : 0})`; r1.style.opacity = r2.style.opacity = o; $('#pc').style.transform = `scaleX(${1 / Math.max(.001, k)})`; $('#pc').style.visibility = y ? 'hidden' : ''; };
const fim = () => { Object.assign(c.e, { traco: 1, ink: 9999 }); regua(0, 0, 0); cresce = 1; folha.classList.remove('abrindo'); mesa.classList.add('pronta'); if (c.largo) mapa(); };
async function monta() {
  const eu = ++vez; fecha(); fila = []; mesa.classList.remove('pronta', 'com-mira'); folha.classList.add('abrindo'); Object.assign(c.e, { traco: 0, ink: 0 }); cresce = 0; $('#mapa').innerHTML = ''; regua(0, 0);
  await anda(2900, k => { const t = 1 - (1 - k) ** 1.5; c.e.traco = t; regua(t, 0); $('#pc').textContent = Math.round(t * 99) + '%'; }); if (eu !== vez) return; await anda(380); if (eu !== vez) return;
  folha.classList.remove('abrindo');   // menu, titulo e texto entram junto com o desenho abrindo
  await anda(1150, k => { const y = suave(k) * (c.alto / 2 + 40); c.e.ink = y; regua(1, y); }); if (eu !== vez) return; c.e.ink = 9999; regua(0, 0, 0); await anda(300); if (eu !== vez) return; await anda(900, k => { cresce = suave(k); mapa(); }); if (eu === vez) fim();
}

/* ---------- pontos ---------- */
let sai; const fecha = () => { aberto = -1; $('#ficha').hidden = true; mesa.classList.remove('aberta'); $('#mapa').classList.remove('um'); for (const b of $('#pts').children) b.setAttribute('aria-expanded', 'false'); };
const mostra = i => { clearTimeout(sai); if (aberto === i) return; fecha(); aberto = i; const p = PONTOS[i], q = $('#ficha'); q.innerHTML = `<span>${p.c}</span><b>${p.n}</b>${p.x}`; q.hidden = false; ficha(); mesa.classList.add('aberta'); $('#pts').children[i].setAttribute('aria-expanded', 'true'); if (p.r != null) { $('#mapa').classList.add('um'); $(`#mapa [data-r="${p.r}"]`)?.classList.add('on'); for (const x of $('#mapa').children) x.classList.toggle('on', x.dataset.r === String(p.r)); } };
const P = $('#pts'), alvo = e => e.target.closest('button'); P.addEventListener('pointerover', e => { if (alvo(e) && e.pointerType === 'mouse') mostra(+alvo(e).dataset.i); }); P.addEventListener('pointerout', e => { if (e.pointerType === 'mouse') { clearTimeout(sai); sai = setTimeout(fecha, 160); } });
P.addEventListener('click', e => { const b = alvo(e); if (b) { if (toque && aberto === +b.dataset.i) fecha(); else mostra(+b.dataset.i); } }); P.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) mostra(+e.target.dataset.i); }); P.addEventListener('focusout', () => { sai = setTimeout(fecha, 100); }); mesa.addEventListener('click', e => { if (!alvo(e)) fecha(); }); addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
mesa.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !mesa.classList.contains('pronta')) return; const q = mesa.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top, [mx, my] = c.noPlano(x, y), t = $('#xy'); $('#mv').style.transform = `translateX(${x}px)`; $('#mh').style.transform = `translateY(${y}px)`; t.textContent = `X ${N(mx * 1000)} mm\nY ${N(my * 1000)} mm`; t.style.transform = `translate(${x > 130 ? x - t.offsetWidth - 10 : x + 12}px,${y > 60 ? y - 40 : y + 10}px)`; guias(x < c.largo / 2); mesa.classList.add('com-mira'); }); mesa.addEventListener('pointerleave', () => mesa.classList.remove('com-mira'));
$('#repete').addEventListener('click', () => monta());

(async () => {
  folha.classList.add('abrindo');   // a abertura e curta e toca uma vez: vale tambem com as animacoes do sistema desligadas
  try { if (!window.THREE) await new Promise((ok, no) => { const v = () => window.THREE ? ok() : no(new Error('three.js não carregou')); document.readyState === 'complete' ? v() : addEventListener('load', v); }); c = criarCena($('#cv'), '#f6f2ea'); } catch (x) { console.warn('Hero sem desenho:', x.message); folha.classList.remove('abrindo'); return; }
  new IntersectionObserver(e => { vista = e.at(-1).isIntersecting; }, { threshold: .05 }).observe(mesa); await document.fonts?.ready; monta(); requestAnimationFrame(t => { ult = t; tique(t); });
})();
