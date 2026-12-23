// Hero 2: a mesma calha generica dentro de uma torre de transferencia, em dois estados: traco e ilustracao a nanquim. A cena e parada: so desenha quando algo muda. (A versao com 3D esta em versoes/hero2-3d.)
import { makeCore, casos } from './dados.js';
const FIM = -8.5, C = new Function(makeCore.toString().replace('p.x < -2.2', `p.x < ${FIM}`) + ';return makeCore()')(), G = C.shape(C.BASE), { W, NS, NZ } = C, PI = Math.PI;
export const REG = [0, G.S1, G.S2, G.S3], perfilEm = s => C.prof(G, s), mediaEm = i => { let m = 0; for (let j = 0; j <= NZ; j++) m += casos[0].v[i * (NZ + 1) + j]; return m / (NZ + 1); }, NP = NS, COMP = G.S3;
export function criarCena(cv, papel) {
  const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), K = c => new T.Color(c).convertSRGBToLinear(), v2 = (x, y) => new T.Vector2(x, y);
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 1, 90);
  s.add(new T.HemisphereLight(0xffffff, 0xcdb29e, .6)); const l = new T.DirectionalLight(0xfff6ea, .9); l.position.set(-6, 8.5, 6.5); l.target.position.set(0, 2, 0); l.castShadow = true; l.shadow.mapSize.set(4096, 2048); Object.assign(l.shadow.camera, { left: -9, right: 9, top: 5, bottom: -5, near: 1, far: 26 }); l.shadow.bias = -.0008; l.shadow.normalBias = .018; l.shadow.radius = 3; s.add(l, l.target);
  const est = new T.Scene(), luz = (c, x, y, z, w, h) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: 2 })); q.position.set(x, y, z); q.lookAt(0, 0, 0); est.add(q); }; est.background = K('#a48f80'); luz(0xffffff, 0, 5, 0, 7, 5); luz(0xffffff, -4, 2, 5, 4, 5); luz('#ffd9bb', 5, 3, 2, 4, 5); luz('#5b4a3f', 0, -5, 0, 12, 12);
  const pm = new T.PMREMGenerator(r), env = pm.fromScene(est, .03).texture; pm.dispose();

  /* ---------- tres estados no mesmo material ---------- */
  const Z = { uPapel: { value: new T.Color(papel) }, uTinta: { value: new T.Color('#2d1e16') }, uInk: { value: 0 }, uMeio: { value: 0 }, uPx: { value: 1 }, uTr: { value: 0 }, uDesg: { value: 0 } };
  const RUIDO = `uniform vec3 uPapel, uTinta; uniform float uInk, uMeio, uPx, uTr, uDesg;
    float rd(vec2 p){ return fract(sin(dot(floor(p), vec2(127.1, 311.7)))*43758.5453); } float rs(vec2 p){ vec2 f = fract(p); f = f*f*(3.-2.*f); return mix(mix(rd(p), rd(p+vec2(1,0)), f.x), mix(rd(p+vec2(0,1)), rd(p+vec2(1,1)), f.x), f.y); }
    float aberto(float v){ vec2 q = gl_FragCoord.xy/uPx; float borda = (rs(q/26.)*22.+rs(q/7.)*9.)*smoothstep(0., 60., v); return step(abs(gl_FragCoord.y-uMeio)/uPx+borda, v); }\n`;
  const NANQUIM = `
    { vec2 q = gl_FragCoord.xy/uPx; float L = dot(gl_FragColor.rgb, vec3(.3,.59,.11)), nq = aberto(uInk);
      #ifdef GRAO
        if (nq < .5) discard;
      #endif
      #ifdef TAMPA
        if (nq > .5) discard;
      #endif
      float esc = 1.-clamp((L-.12)/.6, 0., 1.), d1 = abs(fract((q.x+q.y)/3.6+rs(q/30.)*.6)-.5)*2., d2 = abs(fract((q.x-q.y*.9)/4.+rs(q/24.)*.6)-.5)*2., man = rs(q/38.)*.5+rs(q/11.)*.3+rs(q/4.)*.2, g = rd(q*1.7);
      float t = step(1.-esc*esc*.62-(man-.5)*.12, g+.0) + smoothstep(.0, .3, esc*1.12-d1*.8-.3) + smoothstep(.0, .3, esc*1.16-d2*.75-.52) + smoothstep(.8, .97, esc);
      #ifdef LONGE
        t *= .62;
      #endif
      vec3 des = mix(mix(uPapel, vec3(.83,.79,.73), smoothstep(.15, .85, esc)*.75), uTinta, clamp(t, 0., 1.)*.9); 
      #ifdef FACE
        vec2 fp = fract(vPl/.3), ep = min(fp, 1.-fp)*.3; float wp2 = max(length(fwidth(vPl)), 1e-5), jt = 1.-smoothstep(wp2*.5, wp2*1.3, min(ep.x, ep.y)), pf3 = 1.-smoothstep(.013, .013+wp2, length((fp-.5)*.3)); des = mix(des, uTinta, max(jt*.7, pf3*.75)*step(.001, uDesg));
        float ds = pow(clamp(vDes, 0., 1.), .6)*uDesg; des = mix(des, mix(vec3(1., .353, .122), vec3(.62, .12, .02), smoothstep(.55, 1., ds)), step(rd(q*1.1)*.8+.06, ds*1.25)*.94);
      #endif
      gl_FragColor.rgb = mix(uPapel, des, nq);
      #ifdef LONGE
        if (nq < .5) discard;
      #endif
    }`;
  const junta = (m, antes) => { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 1; m.onBeforeCompile = h => { Object.assign(h.uniforms, Z); antes?.(h); h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\n' + RUIDO).replace('#include <dithering_fragment>', '#include <dithering_fragment>' + NANQUIM); }; return m; };
  const mat = (c, ro = .42, me = .12, o = {}) => junta(new T.MeshStandardMaterial({ color: K(c), roughness: ro, metalness: me, envMap: env, envMapIntensity: .6, ...o }));
  const aco = mat('#cfcac3', .8, 0), claro = mat('#8d867f', .8, 0), paraf = mat('#eeeae4', .8, 0), borr = mat('#2a2522', .95, 0), tambor = mat('#7d766f', .7, 0), estr = mat('#dcd7d0', .85, 0), escura = mat('#4a443f', .9, 0), motor = mat('#8b857e', .8, 0), acoT = mat('#cfcac3', .8, 0), fundo = mat('#6f6963', .95, 0); acoT.defines = { ...acoT.defines, TAMPA: 1 };

  /* ---------- linhas que se tracam sozinhas ---------- */
  const lin = { p: [], a: [], o: [], c: [] }, X0 = -7.5, X1 = 5.2, vA = V(0, 0, 0), vB = V(0, 0, 0);
  const risco = (g, tampa = 0) => { const e = new T.EdgesGeometry(g, 34).attributes.position.array; for (let i = 0; i < e.length; i += 6) { vA.fromArray(e, i); vB.fromArray(e, i + 3); if (vA.x > vB.x) vA.toArray(e, i + 3), vB.toArray(e, i); const m = (e[i] + e[i + 3]) / 2, o = Math.min(1, Math.max(0, (m - X0) / (X1 - X0))) * .85 + ((i * 37) % 60) / 400; lin.p.push(...e.slice(i, i + 6)); lin.a.push(0, vA.distanceTo(vB) < .25 ? .04 : 1); lin.o.push(o, o); lin.c.push(tampa, tampa); } };
  const add = (g, m, risca = true, tampa = 0) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; s.add(q); if (risca) risco(g, tampa); return q; };
  const perfil = o => Array.from({ length: 81 }, (_, i) => { const p = C.prof(G, i / 80 * G.S3); return v2(p.x - p.nx * o, p.y - p.ny * o); });
  const prisma = (P, z0, z1, m, furo, tampa) => { const f = new T.Shape(P); if (furo) f.holes.push(new T.Path(furo)); const g = new T.ExtrudeGeometry(f, { depth: z1 - z0, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, z0); return add(g, m, true, tampa); };
  const cx = (x0, x1, y0, y1, z0, z1, m = aco) => { const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return add(g, m); };
  const barra = (a, b, e = .06, m = estr) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new T.BoxGeometry(e, d.length(), e); g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return add(g, m); };

  // a calha
  const E = .075, B = W / 2, L = .05; prisma([...perfil(.012), ...perfil(E).reverse()], -B - L, B + L, aco);
  const lado = [...perfil(E), v2(.72, .6 - E), v2(.72, 2.9), v2(.24, 3.42), v2(.24, 4.42)]; prisma(lado, -B - L, -B, fundo);
  const c0 = v2(1.42, 2.55), dentro = lado.map(p => p.clone().sub(c0).multiplyScalar(.87).add(c0)); prisma(lado, B, B + L, acoT, dentro, 1);
  for (const z of [-.36, 0, .36]) { const a = perfil(E).slice(4, 78), b = perfil(E + .11).slice(4, 78); prisma([...a, ...b.reverse()], z - .016, z + .016, claro); }
  const furos = []; for (const y of [2.62, G.y1]) for (const k of [0, 1]) { const y0 = y + k * .034, y1 = y0 + .028, xi = G.wx + E, a = .14; cx(xi, xi + a, y0, y1, -B - L - a, B + L + a, claro); cx(.72, xi, y0, y1, -B - L - a, -B - L, claro); cx(1.92, xi, y0, y1, B + L, B + L + a, claro); if (k) { for (let i = -3; i <= 3; i++) furos.push([xi + a / 2, y1, i * .21]); furos.push([2.06, y1, B + L + a / 2]); } }
  const pf = new T.InstancedMesh(new T.CylinderGeometry(.024, .024, .03, 6), paraf, furos.length); furos.forEach((p, i) => pf.setMatrixAt(i, new T.Matrix4().makeTranslation(p[0], p[1] + .014, p[2]))); pf.castShadow = true; s.add(pf);
  const nCalha = s.children.length, lCalha = lin.p.length / 3;
  // correias
  const bz = .52, R = .4, y0 = 4 - R - .02, XE = -9, volta = (o, xa, xb, yy, ra) => { const q = [v2(xa, yy + ra + o)]; for (let i = 0; i <= 24; i++) { const a = PI / 2 - i / 24 * PI; q.push(v2(xb + Math.cos(a) * (ra + o), yy + Math.sin(a) * (ra + o))); } q.push(v2(xa, yy - ra - o)); return q; }, cinta = (xa, xb, yy, ra, z) => prisma([...volta(.03, xa, xb, yy, ra), ...volta(0, xa, xb, yy, ra).reverse()], -z, z, borr);
  const cil = (x, y, ra, z, m = tambor, zc = 0) => { const g = new T.CylinderGeometry(ra, ra, z, 40); g.rotateX(PI / 2); g.translate(x, y, zc); return add(g, m); };
  cinta(XE, 0, y0, R, bz); cil(0, y0, R - .005, 1); cil(0, y0, .08, 1.6, paraf); cinta(XE, 3.05, .17, .12, .62); cil(3.05, .17, .118, 1.22); cil(3.05, .17, .04, 1.5, paraf);
  for (let x = -.9; x > XE; x -= .9) cil(x, y0 + R - .07, .065, 1); for (let x = -8.7; x < 2.8; x += .75) cil(x, .23, .055, 1.2);
  for (const z of [-.7, .7]) { cx(XE, 3.2, .1, .2, z - .03, z + .03, estr); for (let x = -8; x < 3; x += 1.5) cx(x - .035, x + .035, 0, .1, z - .035, z + .035, estr); }
  cx(-.32, .32, y0 - .3, y0 + .3, -1.2, -.82, motor); cil(0, y0, .24, .5, motor, -1.45);
  // galeria da correia de cima: trelica, passarela e apoio
  const Yb = 2.72, Yt = 3.86; for (const z of [-.74, .74]) { barra([XE, Yb, z], [-.55, Yb, z], .1, escura); barra([XE, Yt, z], [-.55, Yt, z], .1, escura); for (let i = 0; i < 8; i++) { const x = -.6 - i * 1.1; barra([x, Yb, z], [x, Yt, z], .06); barra([x, i % 2 ? Yt : Yb, z], [x - 1.1, i % 2 ? Yb : Yt, z], .05); } barra([XE, 4.95, z * 1.0], [-.55, 4.95, z], .035); for (let i = 0; i < 8; i++) if (z < 0) barra([-.6 - i * 1.1, Yt, z], [-.6 - i * 1.1, 4.95, z], .035); }
  for (const z of [-1, 1]) { barra([-4.1, Yb, z * .7], [-4.5, 0, z * 1.05], .13, escura); barra([-4.1, Yb, z * .7], [-3.7, 0, z * 1.05], .13, escura); barra([-4.32, 1.3, z * .88], [-3.88, 1.3, z * .88], .06); } cx(-4.75, -3.45, 0, .08, -1.2, 1.2, estr);
  // torre
  const xs = [2.75, 4.35]; for (const x of xs) for (const z of [-1.05, 1.05]) { cx(x - .075, x + .075, 0, 5.05, z - .075, z + .075, escura); cx(x - .16, x + .16, 0, .05, z - .16, z + .16, estr); } for (const z of [-1.05, 1.05]) { for (const y of [2.3, 5.05]) cx(xs[0] - .3, xs[1] + .3, y - .07, y + .07, z - .05, z + .05, escura); barra([xs[0], .1, z], [xs[1], 2.24, z], .05); barra([xs[1], 2.36, z], [xs[0], 5, z], .05); barra([xs[0], 3.3, z], [xs[1] + .3, 3.3, z], .035); for (let x = xs[0] + .53; x < 4.7; x += .53) barra([x, 2.36, z], [x, 3.3, z], .03); }
  cx(xs[0] - .25, xs[1] + .3, 2.36, 2.4, -1.05, 1.05, estr); cx(-.3, xs[0], 4.99, 5.11, -1.1, -1, escura); for (const x of [.6, 1.7]) barra([x, 5, -1.05], [x, 4.3, -.68], .04); cx(xs[0] - .4, xs[0], 2.5, 2.62, -.1, .1, claro);
  for (const x of [4.85, 5.2]) barra([x, 0, 1.0], [x, 3.4, 1.0], .035); for (let y = .25; y < 3.3; y += .27) barra([4.85, y, 1], [5.2, y, 1], .025);
  lin.p.push(-30, .001, 0, 30, .001, 0); lin.a.push(0, 1); lin.o.push(0, 0); lin.c.push(0, 0);
  // pilhas de minerio ao fundo, em tinta mais clara
  const longe = mat('#5f5850', 1, 0); longe.defines = { ...longe.defines, LONGE: 1 }; const pilha = (x, z, R, H, sm) => { const g = new T.ConeGeometry(R, H, 90, 26), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Q = a.getZ(i), n = Math.sin(X * 9 + sm) * Math.cos(Q * 8 + Y * 7) * .05 + Math.sin(X * 23 + Y * 19 + sm) * .03; a.setXYZ(i, X * (1 + n), Y - Math.max(0, Y - H * .36) * .5 + n * .8, Q * (1 + n)); } g.computeVertexNormals(); g.translate(x, H / 2, z); const m = new T.Mesh(g, longe); m.receiveShadow = false; s.add(m); }; pilha(-1.7, -5, 2.5, 2.3, 1); pilha(7.6, -4.5, 2.6, 2.5, 4); pilha(-7.6, -6, 3, 2.4, 7);
  const ch = new T.Mesh(new T.PlaneGeometry(60, 16), new T.ShadowMaterial({ color: K('#4a2f20'), opacity: 0 })); ch.rotation.x = -PI / 2; ch.receiveShadow = true; s.add(ch);
  const lg = new T.BufferGeometry(), at = (g, m, v, t) => g.setAttribute(m, new T.Float32BufferAttribute(v, t)); at(lg, 'position', lin.p, 3); at(lg, 'aT', lin.a, 1); at(lg, 'aO', lin.o, 1); at(lg, 'aC', lin.c, 1);
  const linhas = new T.LineSegments(lg, new T.ShaderMaterial({ uniforms: Z, transparent: true, depthWrite: false, vertexShader: 'attribute float aT, aO, aC; varying float vT, vO, vC; void main(){ vT = aT; vO = aO; vC = aC; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: RUIDO + 'varying float vT, vO, vC; void main(){ float p = clamp((uTr*1.32-vO)/.3, 0., 1.); if (p <= 0. || vT >= p) discard; if (vC > .5 && aberto(uInk) > .5) discard; gl_FragColor = vec4(uTinta, .92); }' })); linhas.frustumCulled = false; s.add(linhas);

  /* ---------- face que desgasta ---------- */
  const gf = new T.PlaneGeometry(1, 1, NS, NZ), pf2 = gf.attributes.position, wd = new Float32Array((NS + 1) * (NZ + 1)), wp = new Float32Array(wd.length * 2); for (let i = 0; i <= NS; i++) for (let j = 0; j <= NZ; j++) { const q = C.prof(G, i / NS * G.S3), k = j * (NS + 1) + i; pf2.setXYZ(k, q.x + q.nx * .004, q.y + q.ny * .004, (j / NZ - .5) * W); wp[k * 2] = i / NS * G.S3; wp[k * 2 + 1] = j / NZ * W; wd[k] = casos[0].v[i * (NZ + 1) + j]; } gf.setAttribute('aPl', new T.BufferAttribute(wp, 2)); gf.setAttribute('aDes', new T.BufferAttribute(wd, 1)); gf.computeVertexNormals();
  const mf = junta(new T.MeshStandardMaterial({ color: K('#f0ede8'), roughness: .9, side: 2, envMap: env, envMapIntensity: .6 }), h => { h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDes; attribute vec2 aPl; varying float vDes; varying vec2 vPl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDes = aDes; vPl = aPl;'); h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDes; varying vec2 vPl;'); }); mf.defines = { ...mf.defines, FACE: 1 }; const fm = new T.Mesh(gf, mf); fm.receiveShadow = true; s.add(fm);

  /* ---------- minerio ---------- */
  const MAX = 3200, gm = junta(new T.MeshStandardMaterial({ roughness: .85, flatShading: true })); gm.defines = { ...gm.defines, GRAO: 1 }; const pd = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), gm, MAX), m4 = new T.Matrix4(), q4 = new T.Quaternion(), eu = new T.Euler(), ps = V(0, 0, 0), es = V(1, 1, 1), c1 = K('#35302c'), c2 = K('#aaa49c'), tc = new T.Color(); pd.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); pd.castShadow = true; pd.frustumCulled = false; pd.count = 0; s.add(pd);
  const S = C.sim({ ...C.DEF, off: 0 }, C.BASE, 3, -FIM); for (let i = 0; i < 2000; i++) C.step(S, 1 / 300);
  let nG = 0; for (const o of S.ps) { if (nG >= MAX || o.k > .62) continue; const id = o.k * 1000; eu.set(id + o.age * 5, id * 2, o.age * 4); m4.compose(ps.set(o.x, o.y, o.z), q4.setFromEuler(eu), es.setScalar(o.r * (.6 + .6 * ((id * 7) % 1)))); pd.setMatrixAt(nG, m4); pd.setColorAt(nG, tc.copy(c1).lerp(c2, (id * 3) % 1)); nG++; } pd.count = nG;
  const e = { traco: 0, ink: 0 }; let w = 0, h = 0, antes = '';
  // desenha so quando muda o tamanho ou a fase; devolve true quando desenhou
  function quadro() {
    const A = cv.clientWidth, H = cv.clientHeight, px = Math.min(devicePixelRatio, 2), k = [A, H, px, e.traco, e.ink].join(); if (!A || !H || k === antes) return false; antes = k;
    if (A !== w || H !== h || px !== Z.uPx.value) { w = A; h = H; r.setPixelRatio(px); r.setSize(w, h, false); cam.aspect = w / h; Z.uPx.value = px; Z.uMeio.value = h * px / 2; r.shadowMap.needsUpdate = true; const larg = w < 640 ? 4.7 : 10.6, d = Math.max(6.5 / 2, larg / 2 / cam.aspect) / Math.tan(cam.fov * PI / 360), X = w < 640 ? 1.3 : .1; cam.position.set(X, 2.62, d); cam.lookAt(X, 2.62, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
    Z.uTr.value = e.traco; Z.uInk.value = e.ink; pd.visible = e.ink > 0; r.render(s, cam); return true;
  }
  const naTela = (x, y, z) => { ps.set(x, y, z).project(cam); return [(ps.x + 1) / 2 * w, (1 - ps.y) / 2 * h]; };
  // ponto do mouse no plano da calha, em metros
  const noPlano = (x, y) => { ps.set(x / w * 2 - 1, 1 - y / h * 2, .5).unproject(cam).sub(cam.position); const k = -cam.position.z / ps.z; return [cam.position.x + ps.x * k, cam.position.y + ps.y * k]; };
  // gravura parada de outro angulo, para as secoes do site (usada so por gerar-gravuras.mjs)
  const foto = ({ lar, alt, pos, alvo, fov = 20, traco = 1, ink = 9999, so = false, desg = 0, grao = true, px = 1 }) => { const vis = s.children.map(o => o.visible); if (so) s.children.forEach((o, i) => { if (i >= nCalha && o.isMesh && o !== fm) o.visible = false; }); linhas.geometry.setDrawRange(0, so ? lCalha : Infinity); pd.visible = grao; Z.uTr.value = traco; Z.uInk.value = ink; Z.uDesg.value = desg; Z.uPx.value = px; Z.uMeio.value = alt / 2; r.setPixelRatio(1); r.setSize(lar, alt, false); cam.fov = fov; cam.aspect = lar / alt; cam.position.set(...pos); cam.lookAt(...alvo); cam.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; r.render(s, cam); const u = cv.toDataURL('image/webp', .86); s.children.forEach((o, i) => { o.visible = vis[i]; }); linhas.geometry.setDrawRange(0, Infinity); return u; };
  return { e, foto, quadro, naTela, noPlano, get alto() { return h; }, get largo() { return w; } };
}
