import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, FPS, mola, SANS} from './conversa';

// Kit "lista com demonstração": lista numerada fixa no topo que acende item por item, uma janela de demonstração
// no meio e legenda palavra por palavra embaixo. Os efeitos de entrada e saída vêm de sites premiados:
// abertura em linha (clip-path), página que tomba em 3D, texto que vira partícula, carrossel em cilindro,
// túnel de hiperespaço e "genie" (a janela é sugada para cima, como minimizar no Mac).
// Todos os tempos em SEGUNDOS. Exemplo de uso: src/videos/lista-efeitos/TarefasIa.tsx.

export const LC = {
  fundo: '#0D0D10', texto: '#F5F4EF', apagado: 'rgba(245,244,239,.34)', amarelo: '#F7D046', verde: '#2FBF71',
  tinta: '#141413', cinza: '#7C7B85', papel: '#F3F1EA', linha: 'rgba(20,20,19,.08)', azul: '#3B5BDB',
};
// área da demonstração (entre a lista e a legenda)
export const AREA = {x: 80, y: 560, w: 920, h: 800};

const fr = (s: number) => s * FPS;
// 0 → 1 entre os segundos a e b
export const prog = (f: number, a: number, b: number, ease: (t: number) => number = mola) =>
  interpolate(f, [fr(a), fr(b)], [0, 1], {...clamp, easing: ease});

// fundo escuro com duas manchas de luz andando devagar
export const FundoLista: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: LC.fundo, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: -520 + Math.sin(f / 90) * 80, top: 160 + Math.cos(f / 110) * 60,
        background: 'radial-gradient(circle, rgba(247,208,70,.14), rgba(247,208,70,0) 60%)'}} />
      <div style={{position: 'absolute', width: 1400, height: 1400, borderRadius: '50%', right: -620 + Math.cos(f / 100) * 80, bottom: -520 + Math.sin(f / 120) * 60,
        background: 'radial-gradient(circle, rgba(90,120,255,.16), rgba(90,120,255,0) 60%)'}} />
    </AbsoluteFill>
  );
};

// gancho grande no centro, inteiro já no quadro 0 (vira a miniatura), sobe e some em `ate`
export const Gancho: React.FC<{linhas: string[]; destaque: string; ate: number; assinatura?: string}> = ({linhas, destaque, ate, assinatura}) => {
  const f = useCurrentFrame();
  if (f >= fr(ate)) return null;
  const p = prog(f, ate - 0.4, ate, Easing.in(Easing.cubic));
  const pulso = 1 + 0.012 * Math.sin(f / 5);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - p, transform: `translateY(${-p * 380}px) scale(${1 - 0.35 * p})`}}>
      <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 700, color: LC.texto, fontSize: 112, lineHeight: 1.04, letterSpacing: -3.5, marginTop: -80}}>
        {linhas.map((l, i) => <div key={i}>{l}</div>)}
        <div style={{color: LC.amarelo, marginTop: 26, transform: `scale(${pulso})`}}>{destaque}</div>
        {assinatura && <div style={{fontWeight: 500, fontSize: 34, letterSpacing: 0, color: LC.apagado, marginTop: 60}}>{assinatura}</div>}
      </div>
    </AbsoluteFill>
  );
};

const Visto: React.FC<{cor?: string; tam?: number}> = ({cor = LC.verde, tam = 26}) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" style={{marginLeft: 14, flexShrink: 0}}>
    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={cor} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// título pequeno no topo + lista numerada. Item atual em amarelo, feitos em branco com visto, futuros só o número.
export const Topo: React.FC<{titulo: string; itens: string[]; inicios: number[]; entra: number; fim: number}> = ({titulo, itens, inicios, entra, fim}) => {
  const f = useCurrentFrame();
  if (f < fr(entra)) return null;
  const pe = prog(f, entra, entra + 0.5);
  const agora = f / FPS;
  const atual = inicios.filter((t) => agora >= t).length - 1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, opacity: pe, transform: `translateY(${(1 - pe) * 30}px)`}}>
      <div style={{position: 'absolute', left: 90, right: 90, top: 92, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 50, lineHeight: 1.1, letterSpacing: -1.2, color: LC.texto, textWrap: 'balance'} as React.CSSProperties}>{titulo}</div>
      <div style={{position: 'absolute', left: 190, top: 248}}>
        {itens.map((nome, i) => {
          const comecou = agora >= inicios[i];
          const eAtual = i === atual && agora < fim;
          const n = Math.round(interpolate(f, [fr(inicios[i]), fr(inicios[i]) + nome.length * 0.8], [0, nome.length], clamp));
          const cor = eAtual ? LC.amarelo : comecou ? LC.texto : LC.apagado;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', height: 48, fontFamily: SANS, fontWeight: eAtual ? 700 : 500, fontSize: 34, color: cor}}>
              <span style={{width: 46}}>{i + 1}.</span>
              <span>{comecou ? nome.slice(0, n) : ''}</span>
              {comecou && !eAtual && <Visto />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// legenda: nome em amarelo + frase palavra por palavra, entre t e ate
export const Legenda: React.FC<{t: number; ate: number; nome: string; frase: string; passo?: number}> = ({t, ate, nome, frase, passo = 0.19}) => {
  const f = useCurrentFrame();
  if (f < fr(t) || f >= fr(ate)) return null;
  const pn = prog(f, t, t + 0.3);
  const sai = 1 - prog(f, ate - 0.3, ate, Easing.linear);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 1418, textAlign: 'center', fontFamily: SANS, opacity: sai}}>
      <div style={{fontWeight: 700, fontSize: 62, letterSpacing: -1.5, color: LC.amarelo, opacity: pn, transform: `scale(${0.85 + 0.15 * pn})`}}>{nome}</div>
      <div style={{marginTop: 18, fontWeight: 600, fontSize: 48, lineHeight: 1.22, letterSpacing: -0.6, color: LC.texto}}>
        {frase.split(' ').map((w, i) => {
          const p = prog(f, t + 0.35 + i * passo, t + 0.35 + i * passo + 0.18);
          return <span key={i} style={{display: 'inline-block', marginRight: '.27em', opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.9 + 0.1 * p})`}}>{w}</span>;
        })}
      </div>
    </div>
  );
};

// selo "exemplo" (dado inventado na tela leva essa palavra)
export const Exemplo: React.FC<{escuro?: boolean}> = ({escuro}) => (
  <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: 1.5, textTransform: 'uppercase', color: escuro ? LC.texto : LC.tinta,
    background: escuro ? 'rgba(255,255,255,.14)' : 'rgba(247,208,70,.9)', borderRadius: 999, padding: '7px 16px'}}>exemplo</span>
);

// janela branca com barra de título, do tamanho da AREA
export const Janela: React.FC<{titulo: string; cor: string; sigla: string; children: React.ReactNode; fundo?: string}> = ({titulo, cor, sigla, children, fundo = 'white'}) => (
  <div style={{width: AREA.w, height: AREA.h, borderRadius: 36, background: fundo, overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,.45)', display: 'flex', flexDirection: 'column'}}>
    <div style={{height: 96, flexShrink: 0, background: 'white', borderBottom: `2px solid ${LC.linha}`, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 18}}>
      <span style={{width: 54, height: 54, borderRadius: 27, background: cor, color: 'white', fontFamily: SANS, fontWeight: 700, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{sigla}</span>
      <span style={{flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: LC.tinta, letterSpacing: -0.5}}>{titulo}</span>
      <Exemplo />
    </div>
    <div style={{flex: 1, position: 'relative'}}>{children}</div>
  </div>
);

// posiciona algo na AREA
export const NaArea: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', left: AREA.x, top: AREA.y, width: AREA.w, height: AREA.h, ...style}}>{children}</div>
);

// ENTRADA 1 — abertura em linha: nasce um traço vertical no meio e ele abre até ocupar a janela (clip-path)
export const RevelaLinha: React.FC<{p: number; children: React.ReactNode}> = ({p, children}) => {
  const a = Easing.out(Easing.cubic)(Math.min(1, p / 0.35));
  const b = Easing.inOut(Easing.cubic)(Math.max(0, (p - 0.35) / 0.65));
  const topo = 50 * (1 - a);
  const lado = 49.6 * (1 - b);
  return <div style={{clipPath: `inset(${topo}% ${lado}% ${topo}% ${lado}% round 36px)`, opacity: p > 0 ? 1 : 0}}>{children}</div>;
};

// ENTRADA 2 — página que tomba: a janela vem deitada para trás, como uma pista, e se levanta
export const Tomba: React.FC<{p: number; children: React.ReactNode}> = ({p, children}) => {
  const ang = 64 * (1 - p);
  return (
    <div style={{perspective: 1300, perspectiveOrigin: '50% 10%', width: AREA.w, height: AREA.h}}>
      <div style={{transformOrigin: '50% 100%', transform: `translateY(${(1 - p) * 260}px) rotateX(${ang}deg) scale(${0.92 + 0.08 * p})`, opacity: Math.min(1, p * 4)}}>{children}</div>
    </div>
  );
};

// SAÍDA — genie: a janela afina no topo e é sugada para cima, de volta para a lista
export const Genie: React.FC<{g: number; children: React.ReactNode}> = ({g, children}) => {
  if (g <= 0) return <>{children}</>;
  const a = g * 44;
  return (
    <div style={{transformOrigin: '50% 0%', transform: `translateY(${-g * 430}px) scaleX(${1 - 0.86 * g}) scaleY(${1 - 0.93 * g})`,
      clipPath: `polygon(${a}% 0, ${100 - a}% 0, 100% 100%, 0 100%)`, opacity: interpolate(g, [0.7, 1], [1, 0], clamp)}}>
      {children}
    </div>
  );
};

type Caixa = {x: number; y: number; w: number; h: number};
// EFEITO — texto que vira partícula. `t0`: começa a varredura da esquerda para a direita (dura `varre` s);
// as partículas se espalham e depois se juntam nas linhas de `para`, onde o texto novo aparece.
export const Particulas: React.FC<{t0: number; de: Caixa; para: Caixa[]; cols?: number; linhas?: number; varre?: number; cor?: string}> = ({t0, de, para, cols = 32, linhas = 12, varre = 0.6, cor = LC.tinta}) => {
  const f = useCurrentFrame();
  const agora = f / FPS;
  if (agora < t0 || agora > t0 + varre + 2.0) return null;
  const n = cols * linhas;
  return (
    <>
      {Array.from({length: n}, (_, k) => {
        const c = k % cols;
        const r = Math.floor(k / cols);
        const nasce = t0 + (c / cols) * varre;
        if (agora < nasce) return null;
        const sx = de.x + ((c + 0.5) / cols) * de.w + (random(`jx${k}`) - 0.5) * 10;
        const sy = de.y + ((r + 0.5) / linhas) * de.h + (random(`jy${k}`) - 0.5) * 10;
        const mx = sx + 60 + random(`dx${k}`) * 260;
        const my = sy - 160 + random(`dy${k}`) * 320;
        const alvo = para[k % para.length];
        const tx = alvo.x + random(`tx${k}`) * alvo.w;
        const ty = alvo.y + random(`ty${k}`) * alvo.h;
        const p1 = interpolate(agora, [nasce, nasce + 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const junta = t0 + varre + 0.35 + random(`jt${k}`) * 0.25;
        const p2 = interpolate(agora, [junta, junta + 0.6], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
        const x = interpolate(p2, [0, 1], [interpolate(p1, [0, 1], [sx, mx]), tx]);
        const y = interpolate(p2, [0, 1], [interpolate(p1, [0, 1], [sy, my]), ty]);
        const tam = 5 + random(`s${k}`) * 6;
        const op = interpolate(agora, [junta + 0.45, junta + 0.85], [1, 0], clamp);
        return <div key={k} style={{position: 'absolute', left: x, top: y, width: tam, height: tam, borderRadius: 2, background: k % 7 === 0 ? LC.amarelo : cor, opacity: op * (0.55 + 0.45 * random(`o${k}`))}} />;
      })}
    </>
  );
};

// máscara que apaga um bloco da esquerda para a direita (casa com a varredura das partículas)
export const apagaVarrendo = (agora: number, t0: number, varre: number): React.CSSProperties => {
  const pos = interpolate(agora, [t0, t0 + varre], [0, 108], clamp);
  const m = `linear-gradient(90deg, rgba(0,0,0,0) ${pos - 4}%, #000 ${pos + 2}%)`;
  return {maskImage: m, WebkitMaskImage: m};
};

// EFEITO — carrossel em cilindro: cartões em volta de um eixo vertical; `rot` em graus gira o cilindro
export const Cilindro: React.FC<{rot: number; cartoes: React.ReactNode[]; w?: number; h?: number; raio?: number}> = ({rot, cartoes, w = 300, h = 430, raio = 400}) => {
  const passo = 360 / cartoes.length;
  return (
    <div style={{width: AREA.w, height: AREA.h, perspective: 1700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d', transform: `translateZ(${-raio}px) rotateX(-7deg) rotateY(${rot}deg)`}}>
        {cartoes.map((c, i) => {
          const ef = ((((i * passo + rot) % 360) + 540) % 360) - 180; // -180..180, 0 = de frente
          const luz = 0.35 + 0.65 * Math.max(0, Math.cos((ef * Math.PI) / 180));
          return (
            <div key={i} style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: `rotateY(${i * passo}deg) translateZ(${raio}px)`, filter: `brightness(${luz})`}}>{c}</div>
          );
        })}
      </div>
    </div>
  );
};

// EFEITO — túnel de hiperespaço: anéis de peças que correm na direção da câmera. `vel` em voltas por segundo.
export const Tunel: React.FC<{t0: number; opacidade: number; aneis?: number; pecas?: number; vel?: number}> = ({t0, opacidade, aneis = 10, pecas = 16, vel = 0.5}) => {
  const f = useCurrentFrame();
  const s = Math.max(0, f / FPS - t0);
  const cores = ['#FFFFFF', '#E9E7E0', '#1C1C22', LC.amarelo, LC.azul, '#C9C6BD', '#2A2A33', '#FFFFFF'];
  const cx = AREA.w / 2;
  const cy = AREA.h / 2;
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 36, overflow: 'hidden', background: '#060608', opacity: opacidade}}>
      {Array.from({length: aneis}, (_, k) => {
        const u = (k / aneis + s * vel * (1 + s * 0.35)) % 1;
        const r = 26 * Math.pow(30, u);
        const larg = ((2 * Math.PI * r) / pecas) * 0.9;
        const alt = r * 0.42;
        const op = interpolate(u, [0, 0.12], [0, 1], clamp);
        return Array.from({length: pecas}, (_, m) => {
          const ang = m * (360 / pecas) + k * 13;
          return (
            <div key={`${k}-${m}`} style={{position: 'absolute', left: cx - larg / 2, top: cy - alt / 2, width: larg, height: alt, opacity: op,
              background: cores[Math.floor(random(`c${k}-${m}`) * cores.length)], borderRadius: Math.max(2, r * 0.02),
              transform: `rotate(${ang}deg) translateY(${-r}px)`}} />
          );
        });
      })}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,.85) 0, rgba(255,255,255,0) 9%)'}} />
    </div>
  );
};
