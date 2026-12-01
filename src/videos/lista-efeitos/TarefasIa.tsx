import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {clamp, FPS, SANS} from '../../_shared/conversa';
import {apagaVarrendo, AREA, Cilindro, Exemplo, FundoLista, Gancho, Genie, Janela, LC, Legenda, NaArea, Particulas, prog, RevelaLinha, Tomba, Topo, Tunel} from '../../_shared/lista';

// lista-efeitos — "5 tarefas que a IA já faz na sua empresa", 1080x1920, sem narração (texto na tela + efeitos).
// Formato de lista numerada com demonstração, inspirado nos reels de "N efeitos de site": cada item entra com
// um efeito diferente (abertura em linha, página que tomba, partículas, cilindro, túnel) e sai em "genie".
// Todos os números, nomes e conversas são ilustração e levam o selo "exemplo".
// Para narrar: grave a sua voz, gere o dados.ts (ferramentas/palavras.py) e troque cada S(i) por q('palavra').

const q = (s: number) => Math.round(s * FPS);
const INI = 3.0; // fim do gancho
const DUR = 6.2; // cada item
const S = (i: number) => INI + i * DUR;
const CTA = S(5); // 34,0
const FIM = CTA + 6.0;
export const TOTAL = q(FIM);

const ITENS = [
  {nome: 'Atendimento no WhatsApp', frase: 'Responde cliente na hora, com os dados da sua empresa.'},
  {nome: 'Cobrança', frase: 'Manda o lembrete certo pra cada pessoa, no dia certo.'},
  {nome: 'Ata de reunião', frase: 'Você grava a reunião. Ela devolve o resumo e as tarefas.'},
  {nome: 'Agenda', frase: 'Encaixa visita e reunião sem vai e volta de mensagem.'},
  {nome: 'Relatório do mês', frase: 'Junta os números e escreve o relatório pra você revisar.'},
];

// mostra a cena do item i só durante o tempo dele e aplica a saída em genie no fim
const Item: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => {
  const f = useCurrentFrame();
  const a = S(i);
  if (f < q(a) || f >= q(a + DUR)) return null;
  const g = prog(f, a + DUR - 0.62, a + DUR - 0.02, Easing.in(Easing.cubic));
  return <NaArea><Genie g={g}>{children}</Genie></NaArea>;
};

// 1 — atendimento: conversa que se escreve sozinha, entra abrindo de uma linha
const Bolha: React.FC<{t: number; ia?: boolean; children: React.ReactNode}> = ({t, ia, children}) => {
  const f = useCurrentFrame();
  const p = prog(f, t, t + 0.3);
  if (p <= 0) return null;
  return (
    <div style={{alignSelf: ia ? 'flex-end' : 'flex-start', maxWidth: 640, padding: '20px 28px', borderRadius: 30, fontFamily: SANS, fontWeight: 500, fontSize: 36, lineHeight: 1.25, color: LC.tinta,
      background: ia ? '#D6F5E3' : 'white', boxShadow: '0 2px 0 rgba(20,20,19,.06)', opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.92 + 0.08 * p})`, transformOrigin: ia ? '100% 100%' : '0 100%'}}>
      {children}
    </div>
  );
};
const Digitando: React.FC<{de: number; ate: number}> = ({de, ate}) => {
  const f = useCurrentFrame();
  if (f < q(de) || f >= q(ate)) return null;
  return (
    <div style={{alignSelf: 'flex-end', background: '#D6F5E3', borderRadius: 30, padding: '24px 30px', display: 'flex', gap: 10}}>
      {[0, 1, 2].map((k) => <span key={k} style={{width: 14, height: 14, borderRadius: 7, background: LC.verde, opacity: 0.35 + 0.65 * Math.max(0, Math.sin((f - k * 4) / 3.2))}} />)}
    </div>
  );
};
const Atendimento: React.FC = () => {
  const f = useCurrentFrame();
  const a = S(0);
  return (
    <RevelaLinha p={prog(f, a + 0.1, a + 1.0, Easing.linear)}>
      <Janela titulo="Atendimento · Condomínio Exemplo" cor={LC.verde} sigla="IA" fundo={LC.papel}>
        <div style={{position: 'absolute', inset: 0, padding: '34px 34px', display: 'flex', flexDirection: 'column', gap: 22}}>
          <Bolha t={a + 1.1}>Boa tarde! Quanto fica o condomínio de dezembro?</Bolha>
          <Digitando de={a + 1.6} ate={a + 2.4} />
          <Bolha t={a + 2.4} ia>Oi, Ana! Fica R$ 480,00 e vence dia 10. Quer a segunda via do boleto?</Bolha>
          <Bolha t={a + 3.4}>Quero sim, obrigada!</Bolha>
          <Digitando de={a + 3.8} ate={a + 4.3} />
          <Bolha t={a + 4.3} ia>
            Prontinho, enviei aqui.
            <div style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, background: 'white', borderRadius: 18, padding: '14px 18px', fontSize: 28, fontWeight: 600}}>
              <span style={{width: 40, height: 48, borderRadius: 6, background: '#E5534B', color: 'white', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>PDF</span>
              boleto-dezembro.pdf
            </div>
          </Bolha>
        </div>
      </Janela>
    </RevelaLinha>
  );
};

// 2 — cobrança: a página vem deitada, rolando, levanta e os status viram "lembrete enviado"
const UNIDADES = ['101', '102', '201', '204', '302', '305', '401', '403'];
const Cobranca: React.FC = () => {
  const f = useCurrentFrame();
  const a = S(1);
  const p = prog(f, a + 0.1, a + 1.9, Easing.out(Easing.cubic));
  const rola = interpolate(p, [0, 1], [520, 0]);
  return (
    <Tomba p={p}>
      <Janela titulo="Cobrança de dezembro" cor={LC.azul} sigla="IA">
        <div style={{position: 'absolute', inset: 0, padding: '8px 36px', transform: `translateY(${rola}px)`}}>
          {UNIDADES.map((u, k) => {
            const vira = prog(f, a + 2.2 + k * 0.2, a + 2.4 + k * 0.2);
            return (
              <div key={u} style={{height: 86, display: 'flex', alignItems: 'center', borderBottom: `2px solid ${LC.linha}`, fontFamily: SANS}}>
                <div style={{flex: 1}}>
                  <div style={{fontWeight: 700, fontSize: 34, color: LC.tinta}}>Apto {u}</div>
                  <div style={{fontWeight: 500, fontSize: 24, color: LC.cinza}}>R$ 480,00 · vence 10/12</div>
                </div>
                <div style={{position: 'relative', width: 300, height: 52}}>
                  <span style={{position: 'absolute', right: 0, top: 0, padding: '10px 22px', borderRadius: 999, fontWeight: 600, fontSize: 24, background: 'rgba(20,20,19,.07)', color: LC.cinza, opacity: 1 - vira}}>pendente</span>
                  <span style={{position: 'absolute', right: 0, top: 0, padding: '10px 22px', borderRadius: 999, fontWeight: 700, fontSize: 24, background: 'rgba(47,191,113,.16)', color: '#13804A', opacity: vira, transform: `scale(${0.8 + 0.2 * vira})`}}>lembrete enviado</span>
                </div>
              </div>
            );
          })}
        </div>
      </Janela>
    </Tomba>
  );
};

// 3 — ata: a transcrição bagunçada vira partícula e se junta em três tarefas
const TRANSCRICAO = 'então, é... a gente precisa ver a questão da bomba d’água, né, que o seu João falou na outra semana, e aí também tem o orçamento da pintura que ficou de chegar e não chegou, e tipo, a festa de fim de ano, alguém tem que ver o salão, quem vai ver o salão? e a portaria pediu...';
const TAREFAS = [
  {t: 'Trocar a bomba d’água', q: 'síndico · até 15/12'},
  {t: 'Cobrar orçamento da pintura', q: 'administradora · esta semana'},
  {t: 'Reservar o salão da festa', q: 'conselho · até 10/12'},
];
const Ata: React.FC = () => {
  const f = useCurrentFrame();
  const a = S(2);
  const agora = f / FPS;
  const entra = prog(f, a + 0.1, a + 0.7);
  const t0 = a + 1.9; // começa a desmanchar
  const VARRE = 0.6;
  const texto = Math.round(interpolate(f, [q(a + 0.5), q(a + 1.8)], [0, TRANSCRICAO.length], clamp));
  return (
    <div style={{opacity: entra, transform: `translateY(${(1 - entra) * 80}px) scale(${0.94 + 0.06 * entra})`}}>
      <Janela titulo="Reunião do condomínio · 1h12min" cor="#8B5CF6" sigla="IA">
        <div style={{position: 'absolute', left: 40, top: 30, fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: 1.5, color: LC.cinza, textTransform: 'uppercase', opacity: 1 - prog(f, t0, t0 + 0.3)}}>transcrição</div>
        <div style={{position: 'absolute', left: 40, top: 80, width: 840, fontFamily: SANS, fontWeight: 500, fontSize: 33, lineHeight: 1.42, color: '#55545C', ...apagaVarrendo(agora, t0, VARRE)}}>
          {TRANSCRICAO.slice(0, texto)}
        </div>
        <div style={{position: 'absolute', left: 40, top: 30, fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: 1.5, color: '#8B5CF6', textTransform: 'uppercase', opacity: prog(f, t0 + 1.1, t0 + 1.4)}}>resumo e tarefas</div>
        {TAREFAS.map((x, k) => {
          const p = prog(f, t0 + 1.2 + k * 0.15, t0 + 1.6 + k * 0.15);
          return (
            <div key={k} style={{position: 'absolute', left: 40, top: 100 + k * 150, width: 840, display: 'flex', gap: 22, alignItems: 'flex-start', opacity: p, transform: `translateX(${(1 - p) * -20}px)`}}>
              <span style={{width: 40, height: 40, borderRadius: 10, border: '3px solid #8B5CF6', marginTop: 4, flexShrink: 0}} />
              <div style={{fontFamily: SANS}}>
                <div style={{fontWeight: 700, fontSize: 40, color: LC.tinta, letterSpacing: -0.6}}>{x.t}</div>
                <div style={{fontWeight: 500, fontSize: 28, color: LC.cinza, marginTop: 6}}>{x.q}</div>
              </div>
            </div>
          );
        })}
        <Particulas t0={t0} varre={VARRE} de={{x: 40, y: 80, w: 840, h: 420}} para={TAREFAS.map((_, k) => ({x: 100, y: 108 + k * 150, w: 600, h: 90}))} cor="#55545C" />
      </Janela>
    </div>
  );
};

// 4 — agenda: cilindro de dias que gira e para na visita marcada
const DIAS = [
  {d: 'SEG', h: '9h', o: 'Reunião do conselho'}, {d: 'TER', h: '15h', o: 'Vistoria do elevador'}, {d: 'QUA', h: '10h', o: 'Assembleia'},
  {d: 'QUI', h: '14h', o: 'Visita técnica'}, {d: 'SEX', h: '11h', o: 'Entrega da obra'}, {d: 'SÁB', h: '—', o: 'Livre'},
  {d: 'DOM', h: '—', o: 'Livre'}, {d: 'SEG', h: '16h', o: 'Ligar pro fornecedor'},
];
const ALVO = 3;
const Agenda: React.FC = () => {
  const f = useCurrentFrame();
  const a = S(3);
  const entra = prog(f, a + 0.05, a + 0.6);
  const rot = interpolate(f, [q(a + 0.05), q(a + 3.4)], [160, -ALVO * 45 - 360], {...clamp, easing: Easing.out(Easing.cubic)});
  const marca = prog(f, a + 3.6, a + 3.95);
  return (
    <div style={{opacity: entra, transform: `scale(${0.8 + 0.2 * entra})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 6, display: 'flex', justifyContent: 'center', gap: 16, alignItems: 'center'}}>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: LC.apagado}}>SEMANA DO SÍNDICO</span>
        <Exemplo escuro />
      </div>
      <Cilindro rot={rot} cartoes={DIAS.map((x, i) => {
        const eAlvo = i === ALVO;
        return (
          <div style={{width: '100%', height: '100%', borderRadius: 30, background: 'white', padding: 34, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', fontFamily: SANS,
            boxShadow: eAlvo ? `0 0 0 ${6 * marca}px ${LC.verde}, 0 30px 80px rgba(0,0,0,.5)` : '0 30px 80px rgba(0,0,0,.5)'}}>
            <span style={{fontWeight: 700, fontSize: 30, letterSpacing: 2, color: LC.cinza}}>{x.d}</span>
            <span style={{fontWeight: 700, fontSize: 96, letterSpacing: -3, color: LC.tinta, marginTop: 10}}>{x.h}</span>
            <span style={{fontWeight: 600, fontSize: 34, lineHeight: 1.15, color: LC.tinta, marginTop: 'auto'}}>{x.o}</span>
            {eAlvo && <span style={{alignSelf: 'flex-start', marginTop: 16, padding: '8px 18px', borderRadius: 999, fontWeight: 700, fontSize: 24, background: 'rgba(47,191,113,.16)', color: '#13804A', opacity: marca}}>marcada ✓</span>}
          </div>
        );
      })} />
    </div>
  );
};

// 5 — relatório: túnel de hiperespaço e o relatório sai lá do fundo
const BARRAS = [{m: 'AGO', v: 12}, {m: 'SET', v: 10}, {m: 'OUT', v: 9}, {m: 'NOV', v: 7}];
const Relatorio: React.FC = () => {
  const f = useCurrentFrame();
  const a = S(4);
  const sai = prog(f, a + 2.0, a + 2.9, Easing.inOut(Easing.cubic));
  const tunel = 1 - prog(f, a + 2.5, a + 3.0, Easing.linear);
  const entra = prog(f, a, a + 0.3);
  return (
    <div style={{width: AREA.w, height: AREA.h, position: 'relative', opacity: entra}}>
      {tunel > 0 && <Tunel t0={a} opacidade={tunel} />}
      {sai > 0 && (
        <div style={{position: 'absolute', inset: 0, transform: `scale(${0.05 + 0.95 * sai})`, opacity: Math.min(1, sai * 3)}}>
          <Janela titulo="Relatório de novembro" cor={LC.amarelo} sigla="IA">
            <div style={{position: 'absolute', left: 50, top: 34, fontFamily: SANS}}>
              <div style={{fontWeight: 600, fontSize: 28, color: LC.cinza}}>Inadimplência por mês</div>
              <div style={{fontWeight: 700, fontSize: 56, color: LC.tinta, letterSpacing: -1.5, marginTop: 6}}>caiu de 12% para 7%</div>
            </div>
            <div style={{position: 'absolute', left: 60, right: 60, bottom: 150, height: 330, display: 'flex', alignItems: 'flex-end', gap: 50}}>
              {BARRAS.map((b, k) => {
                const p = prog(f, a + 3.0 + k * 0.15, a + 3.6 + k * 0.15);
                const ult = k === BARRAS.length - 1;
                return (
                  <div key={b.m} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', fontFamily: SANS}}>
                    <span style={{fontWeight: 700, fontSize: 32, color: ult ? '#13804A' : LC.tinta, opacity: p, marginBottom: 10}}>{b.v}%</span>
                    <div style={{width: '100%', height: b.v * 22 * p, borderRadius: 14, background: ult ? LC.verde : '#D9D7CF'}} />
                    <span style={{fontWeight: 700, fontSize: 24, color: LC.cinza, letterSpacing: 1.5, marginTop: 14}}>{b.m}</span>
                  </div>
                );
              })}
            </div>
            <div style={{position: 'absolute', left: 50, right: 50, bottom: 40, padding: '20px 26px', borderRadius: 20, background: 'rgba(247,208,70,.22)', fontFamily: SANS, fontWeight: 600, fontSize: 30, color: LC.tinta,
              opacity: prog(f, a + 4.0, a + 4.4)}}>
              3 pontos pra você revisar antes de enviar
            </div>
          </Janela>
        </div>
      )}
    </div>
  );
};

// fecho: caixa de comentário digitando a palavra e a assinatura
const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const a = CTA;
  if (f < q(a)) return null;
  const caixa = prog(f, a + 0.2, a + 0.6);
  const palavra = 'IA';
  const n = Math.round(interpolate(f, [q(a + 0.8), q(a + 1.2)], [0, palavra.length], clamp));
  const envia = prog(f, a + 1.7, a + 1.9);
  const assina = prog(f, a + 2.2, a + 2.7);
  return (
    <NaArea>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, opacity: caixa, transform: `translateY(${(1 - caixa) * 40}px)`}}>
        <div style={{background: 'white', borderRadius: 40, padding: '28px 30px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 40px 120px rgba(0,0,0,.45)'}}>
          <span style={{flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 64, color: LC.tinta, paddingLeft: 14}}>
            {palavra.slice(0, n)}
            <span style={{display: 'inline-block', width: 5, height: 60, background: LC.tinta, marginLeft: 6, verticalAlign: 'middle', opacity: envia > 0 ? 0 : f % 16 < 9 ? 1 : 0}} />
          </span>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: LC.tinta, background: LC.amarelo, borderRadius: 999, padding: '18px 34px', transform: `scale(${1 + 0.1 * Math.sin(envia * Math.PI)})`}}>
            {envia >= 1 ? 'enviado ✓' : 'comentar'}
          </span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: assina, transform: `translateY(${(1 - assina) * 30}px)`}}>
        <div style={{width: 200, height: 200, borderRadius: 100, overflow: 'hidden', background: LC.amarelo, border: `6px solid ${LC.texto}`}}>
          <Img src={staticFile('_apresentador/carlos.png')} style={{width: 200, height: 250, objectFit: 'cover', objectPosition: '50% 0%', marginTop: 8}} />
        </div>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, color: LC.texto, marginTop: 26, letterSpacing: -1}}>@co.evolv</div>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: LC.apagado, marginTop: 8}}>IA aplicada ao seu negócio</div>
      </div>
    </NaArea>
  );
};

// efeitos sonoros: public/_comum/sfx (domínio público). Sem trilha: o repositório não traz música.
const SONS: [number, string, number][] = [
  [0.0, 'pop-ui-1', 0.5], [INI - 0.4, 'whoosh-3', 0.45],
  ...ITENS.map((_, i): [number, string, number] => [S(i) + 0.05, 'whoosh-2', 0.5]),
  ...[1.1, 2.4, 3.4, 4.3].map((t): [number, string, number] => [S(0) + t, 'pop-ui-1', 0.45]),
  ...[0, 2, 4, 6].map((k): [number, string, number] => [S(1) + 2.2 + k * 0.2, 'ding-3', 0.22]),
  [S(2) + 0.5, 'digitacao-2', 0.35], [S(2) + 1.9, 'whoosh-3', 0.45], [S(2) + 3.1, 'brilho-1', 0.4],
  [S(3) + 3.6, 'certo-1', 0.45],
  [S(4) + 0.1, 'riser-2', 0.45], [S(4) + 2.2, 'whoosh-3', 0.5], [S(4) + 3.0, 'brilho-1', 0.35],
  ...ITENS.map((_, i): [number, string, number] => [S(i) + DUR - 0.6, 'whoosh-2', 0.3]),
  [CTA + 0.8, 'digitacao-2', 0.3], [CTA + 1.7, 'mensagem-1', 0.5],
];
const Sons: React.FC = () => (
  <>
    {SONS.map(([t, arq, vol], i) => (
      <Sequence key={i} from={q(t)} durationInFrames={75} layout="none">
        <Audio src={staticFile(`_comum/sfx/${arq}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </>
);

export const TarefasIa: React.FC = () => {
  const f = useCurrentFrame();
  const fimGeral = interpolate(f, [TOTAL - 12, TOTAL], [1, 0], clamp);
  return (
    <AbsoluteFill style={{background: LC.fundo}}>
      <FundoLista />
      <div style={{position: 'absolute', inset: 0, opacity: fimGeral}}>
        <Gancho linhas={['5 tarefas que', 'a IA já faz na', 'sua empresa']} destaque="sem cara de robô" ate={INI} assinatura="@co.evolv" />
        <Topo titulo="5 tarefas que a IA já faz na sua empresa" itens={ITENS.map((x) => x.nome)} inicios={ITENS.map((_, i) => S(i))} entra={INI - 0.25} fim={CTA} />
        <Item i={0}><Atendimento /></Item>
        <Item i={1}><Cobranca /></Item>
        <Item i={2}><Ata /></Item>
        <Item i={3}><Agenda /></Item>
        <Item i={4}><Relatorio /></Item>
        {ITENS.map((x, i) => <Legenda key={i} t={S(i)} ate={S(i) + DUR} nome={x.nome} frase={x.frase} />)}
        <Fecho />
        <Legenda t={CTA} ate={FIM + 1} nome="Quer montar uma dessas?" frase="Comenta IA que eu te mando o passo a passo de cada uma." />
      </div>
      <Sons />
    </AbsoluteFill>
  );
};
