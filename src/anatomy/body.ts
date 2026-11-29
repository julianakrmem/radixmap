import type { RootId } from '../data/types.ts';
import {
  ellipsePolygon,
  mirrorHalfOutline,
  roundedRect,
  type Point,
  type Polygon,
  type Transform,
} from '../lib/geom.ts';

/**
 * Modelo geométrico do corpo, independente de DOM.
 *
 * Cada parte do corpo tem um sistema de coordenadas local. Nos membros, x < 0 é medial
 * e x > 0 é lateral, e o eixo y desce do proximal para o distal. Os membros são desenhados
 * à direita da linha média e espelhados para o outro lado.
 *
 * As regiões de dermátomo podem "transbordar" a silhueta: na renderização elas são
 * recortadas pela silhueta da própria parte (clipPath). Regiões `overlay` (dedos, artelhos,
 * área perianal) são desenhadas por cima, sem recorte.
 *
 * O mapa é esquemático, baseado na figura do ISNCSCI. Dermátomos variam entre pessoas
 * e se sobrepõem; os pontos-chave são a referência do exame.
 */

export type ViewId = 'anterior' | 'posterior';
export type RegionRoot = RootId | 'V';

export interface Region {
  root: RegionRoot;
  poly: Polygon;
  /** Desenhada sem recorte, acima das demais. */
  overlay?: boolean;
}

export interface KeyPoint {
  root: RootId;
  at: Point;
  /** Posição do rótulo em relação ao ponto (padrão: à direita). */
  label?: 'right' | 'below' | 'left';
}

export interface Decoration {
  kind: 'path' | 'circle';
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
}

export interface BodyPart {
  id: string;
  label: string;
  transform: Transform;
  /** Se verdadeiro, a parte é desenhada nos dois lados (espelhada). */
  bilateral: boolean;
  silhouette: Polygon;
  regions: Region[];
  keyPoints: KeyPoint[];
  decorations: Decoration[];
}

export interface BodyView {
  id: ViewId;
  label: string;
  /** Rótulos de lateralidade do paciente: [lado esquerdo da imagem, lado direito da imagem]. */
  sides: readonly [string, string];
  parts: BodyPart[];
}

// ---------------------------------------------------------------------------
// Utilitários de regiões

const W = 80; // meia largura usada pelas faixas do tronco (sempre maior que o tronco)

const rect = (root: RegionRoot, x1: number, y1: number, x2: number, y2: number): Region => ({
  root,
  poly: [
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2],
  ],
});

const poly = (root: RegionRoot, points: Point[], overlay = false): Region =>
  overlay ? { root, poly: points, overlay } : { root, poly: points };

/** Faixa do tronco cujas bordas descem `slope` por unidade de distância da linha média. */
function band(root: RegionRoot, y1: number, y2: number, slope = 0): Region {
  return poly(root, [
    [-W, y1 + slope * W],
    [0, y1],
    [W, y1 + slope * W],
    [W, y2 + slope * W],
    [0, y2],
    [-W, y2 + slope * W],
  ]);
}

/** Polígono entre duas linhas em "V" invertido y = top + sTop·|x| e y = bottom + sBottom·|x|. */
function chevron(root: RegionRoot, top: number, sTop: number, bottom: number, sBottom: number): Region {
  return poly(root, [
    [-W, top + sTop * W],
    [0, top],
    [W, top + sTop * W],
    [W, bottom + sBottom * W],
    [0, bottom],
    [-W, bottom + sBottom * W],
  ]);
}

/** Reta que passa por dois pontos, avaliada em x. */
const line = (a: Point, b: Point) => (x: number) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);

// ---------------------------------------------------------------------------
// Cabeça

const HEAD = ellipsePolygon(0, 48, 29, 40, 64);

function headAnterior(): BodyPart {
  return {
    id: 'cabeca-anterior',
    label: 'Cabeça',
    transform: { tx: 0, ty: 0, rotate: 0 },
    bilateral: false,
    silhouette: HEAD,
    regions: [
      poly('V', [[-40, 0], [40, 0], [40, 52], [17, 62], [13, 100], [-13, 100], [-17, 62], [-40, 52]]),
      // ângulo da mandíbula (C2)
      poly('C2', [[17, 62], [40, 52], [40, 100], [13, 100]]),
      poly('C2', [[-17, 62], [-40, 52], [-40, 100], [-13, 100]]),
    ],
    keyPoints: [],
    decorations: [
      { kind: 'path', d: 'M-14 40 q4 -3 8 0 M6 40 q4 -3 8 0' },
      { kind: 'path', d: 'M0 44 L-3 58 L2 59' },
      { kind: 'path', d: 'M-7 70 q7 4 14 0' },
    ],
  };
}

function headPosterior(): BodyPart {
  return {
    id: 'cabeca-posterior',
    label: 'Cabeça',
    transform: { tx: 0, ty: 0, rotate: 0 },
    bilateral: false,
    silhouette: HEAD,
    regions: [rect('C2', -40, 0, 40, 100)],
    keyPoints: [{ root: 'C2', at: [9, 58] }],
    decorations: [],
  };
}

// ---------------------------------------------------------------------------
// Tronco

const TRUNK_ANTERIOR = mirrorHalfOutline([
  [15, 80], [17, 96], [19, 108], [38, 114], [62, 120], [72, 126], [76, 138], [70, 150],
  [58, 160], [50, 170], [48, 185], [46, 210], [44, 240], [43, 262], [43, 285], [47, 308],
  [53, 328], [56, 345], [55, 365], [40, 378], [12, 384], [0, 388],
]);

const TRUNK_POSTERIOR = mirrorHalfOutline([
  [15, 78], [17, 96], [19, 108], [38, 114], [62, 120], [72, 126], [76, 138], [70, 150],
  [58, 160], [51, 172], [49, 190], [46, 215], [44, 245], [43, 265], [44, 290], [49, 310],
  [55, 330], [58, 350], [58, 370], [52, 384], [30, 392], [10, 395], [0, 395],
]);

/** Linha T12/L1 na face anterior: paralela ao ligamento inguinal. */
const T12_L1 = { top: 386.3, slope: -0.833 };

function trunkAnterior(): BodyPart {
  const regions: Region[] = [
    rect('C2', -W, 60, W, 96),
    chevron('C3', 96, 0, 124, -0.0625),
    chevron('C4', 124, -0.0625, 146, -0.2),
    chevron('T2', 146, -0.2, 158, 0.15),
    chevron('T3', 158, 0.15, 171, 0),
  ];
  const bounds: [RootId, number, number][] = [
    ['T4', 171, 184],
    ['T5', 184, 197],
    ['T6', 197, 210],
    ['T7', 210, 223],
    ['T8', 223, 236],
    ['T9', 236, 249],
    ['T10', 249, 276],
    ['T11', 276, 296],
  ];
  for (const [root, y1, y2] of bounds) regions.push(band(root, y1, y2));
  const lateralY = T12_L1.top + T12_L1.slope * W;
  regions.push(
    poly('T12', [[-W, 296], [W, 296], [W, lateralY], [0, T12_L1.top], [-W, lateralY]]),
    poly('L1', [[-W, lateralY], [0, T12_L1.top], [W, lateralY], [W, 420], [-W, 420]]),
  );

  const mcl = 28; // linha hemiclavicular
  const keyPoints: KeyPoint[] = [
    { root: 'C3', at: [30, 118] },
    { root: 'C4', at: [52, 127] },
    { root: 'T2', at: [49, 162] },
    { root: 'T3', at: [mcl, 166.5] },
    { root: 'T4', at: [mcl, 177.5] },
    { root: 'T5', at: [mcl, 190.5] },
    { root: 'T6', at: [mcl, 203.5] },
    { root: 'T7', at: [mcl, 216.5] },
    { root: 'T8', at: [mcl, 229.5] },
    { root: 'T9', at: [mcl, 242.5] },
    { root: 'T10', at: [mcl, 262] },
    { root: 'T11', at: [mcl, 286] },
    { root: 'T12', at: [32, 355] },
  ];

  return {
    id: 'tronco-anterior',
    label: 'Tronco',
    transform: { tx: 0, ty: 0, rotate: 0 },
    bilateral: false,
    silhouette: TRUNK_ANTERIOR,
    regions,
    keyPoints,
    decorations: [
      { kind: 'circle', cx: -mcl, cy: 177.5, r: 1.6 },
      { kind: 'circle', cx: mcl, cy: 177.5, r: 1.6 },
      { kind: 'circle', cx: 0, cy: 262, r: 1.8 },
      { kind: 'path', d: 'M-50 121 Q-25 126 -4 124 M4 124 Q25 126 50 121' },
    ],
  };
}

function trunkPosterior(): BodyPart {
  const s = 0.12;
  const regions: Region[] = [rect('C3', -W, 60, W, 112), chevron('C4', 112, 0, 140, s)];
  const bounds: [RootId, number, number][] = [
    ['T2', 140, 153],
    ['T3', 153, 165],
    ['T4', 165, 177],
    ['T5', 177, 189],
    ['T6', 189, 201],
    ['T7', 201, 213],
    ['T8', 213, 225],
    ['T9', 225, 237],
    ['T10', 237, 249],
    ['T11', 249, 262],
    ['T12', 262, 275],
    ['L1', 275, 292],
    ['L2', 292, 309],
    ['L3', 309, 326],
  ];
  for (const [root, y1, y2] of bounds) regions.push(band(root, y1, y2, s));
  const at20 = 326 + s * 20;
  const atW = 326 + s * W;
  regions.push(
    poly('S3', [[-20, at20], [0, 326], [20, at20], [20, 440], [-20, 440]]),
    poly('S2', [[20, at20], [W, atW], [W, 440], [20, 440]]),
    poly('S2', [[-20, at20], [-W, atW], [-W, 440], [-20, 440]]),
    poly('S4-5', [...ellipsePolygon(0, 374, 5.5, 5.5, 20)], true),
  );

  return {
    id: 'tronco-posterior',
    label: 'Tronco',
    transform: { tx: 0, ty: 0, rotate: 0 },
    bilateral: false,
    silhouette: TRUNK_POSTERIOR,
    regions,
    keyPoints: [
      { root: 'S3', at: [16, 377] },
      { root: 'S4-5', at: [0, 374], label: 'left' },
    ],
    decorations: [
      { kind: 'path', d: 'M0 112 L0 318' },
      { kind: 'path', d: 'M0 334 L0 368' },
      { kind: 'path', d: 'M-40 145 L-18 132 M40 145 L18 132' },
    ],
  };
}

// ---------------------------------------------------------------------------
// Membro superior

const ARM_TRANSFORM: Transform = { tx: 62, ty: 128, rotate: -10 };

const ARM: Polygon = [
  [-12, 30], [-8, 12], [0, 2], [8, -2], [14, 4], [16, 20], [15, 60], [13, 128], [12, 140],
  [10, 200], [9, 245], [-9, 245], [-10, 200], [-12, 140], [-12, 128], [-13, 60],
];

const PALM: Polygon = [[-9, 244], [9, 244], [11, 262], [10.5, 283], [-10.5, 284], [-10.5, 262]];

const THUMB: Point[] = [[9, 250], [12.5, 257], [19, 276], [20, 284], [17, 287], [14, 284], [8.5, 268]];

function armAnterior(): BodyPart {
  return {
    id: 'braco-anterior',
    label: 'Membro superior',
    transform: ARM_TRANSFORM,
    bilateral: true,
    silhouette: ARM,
    regions: [
      rect('C5', 0, -20, 30, 150),
      rect('T2', -30, -20, 0, 105),
      rect('T1', -30, 105, 0, 190),
      poly('C6', [[0, 150], [30, 150], [30, 250], [3, 250], [0, 215]]),
      poly('C7', [[0, 215], [3, 250], [-3, 250]]),
      poly('C8', [[-30, 190], [0, 190], [0, 215], [-3, 250], [-30, 250]]),
    ],
    keyPoints: [
      { root: 'C5', at: [6, 122] },
      { root: 'T1', at: [-8, 124] },
    ],
    decorations: [{ kind: 'path', d: 'M-9 134 Q0 138 9 134' }],
  };
}

function armPosterior(): BodyPart {
  return {
    id: 'braco-posterior',
    label: 'Membro superior',
    transform: ARM_TRANSFORM,
    bilateral: true,
    silhouette: ARM,
    regions: [
      poly('C5', [[4, -20], [30, -20], [30, 140], [6, 140], [4, 40]]),
      poly('C6', [[6, 140], [30, 140], [30, 250], [4, 250]]),
      poly('C7', [[-5, 40], [4, 40], [6, 140], [4, 250], [-5, 250]]),
      poly('T2', [[-30, -20], [4, -20], [4, 40], [-5, 40], [-5, 90], [-30, 90]]),
      rect('T1', -30, 90, -5, 170),
      rect('C8', -30, 170, -5, 250),
    ],
    keyPoints: [],
    decorations: [],
  };
}

/** Mão em posição anatômica: polegar lateral (x > 0), dedos apontando para baixo. */
function hand(view: ViewId): BodyPart {
  const fingers: [RootId, number, number, number][] = [
    ['C8', -10.4, -5.6, 299], // mínimo
    ['C8', -5.2, -0.4, 305], // anelar
    ['C7', 0, 4.8, 307], // médio
    ['C6', 5.2, 10, 304], // indicador
  ];
  const overlays: Region[] = fingers.map(([root, x1, x2, y2]) => poly(root, [...roundedRect(x1, 281, x2, y2)], true));
  overlays.push(poly('C6', THUMB, true));

  return {
    id: `mao-${view}`,
    label: view === 'anterior' ? 'Mão (face palmar)' : 'Mão (dorso)',
    transform: ARM_TRANSFORM,
    bilateral: true,
    silhouette: PALM,
    regions: [rect('C6', 4.8, 240, 30, 290), rect('C7', -0.2, 240, 4.8, 290), rect('C8', -30, 240, -0.2, 290), ...overlays],
    keyPoints:
      view === 'posterior'
        ? [
            { root: 'C6', at: [14.5, 274] },
            { root: 'C7', at: [2.4, 289], label: 'below' },
            { root: 'C8', at: [-8, 288], label: 'left' },
          ]
        : [],
    decorations: [],
  };
}

// ---------------------------------------------------------------------------
// Membro inferior

const LEG_TRANSFORM: Transform = { tx: 30, ty: 350, rotate: 0 };

const LEG_ANTERIOR: Polygon = [
  [-20, 28], [24, -8], [28, 10], [30, 50], [26, 110], [22, 150], [21, 170], [22, 200], [17, 260],
  [13, 286], [17, 300], [22, 322], [18, 334], [-2, 338], [-12, 334], [-14, 318], [-12, 300],
  [-11, 288], [-14, 260], [-17, 200], [-16, 170], [-18, 150], [-20, 110], [-22, 60],
];

const LEG_POSTERIOR: Polygon = [
  [-21, 40], [-10, 34], [0, 32], [14, 31], [27, 30], [30, 50], [26, 110], [22, 150], [21, 170],
  [22, 200], [17, 260], [13, 288], [14, 300], [9, 312], [-8, 312], [-12, 300], [-11, 288],
  [-14, 260], [-17, 200], [-16, 170], [-18, 150], [-20, 110], [-22, 60],
];

function legAnterior(): BodyPart {
  const X = 60;
  // Limites oblíquos da coxa (lateral mais alto que medial).
  const A = line([40, 22], [-30, 64]); // L1 / L2
  const B = line([40, 70], [-30, 118]); // L2 / L3
  const C = line([40, 150], [-30, 175]); // L3 / L4-L5
  const knee: Point = [2, C(2)];

  const toes: [RootId, number, number, number, number][] = [
    ['L5', -7, 336, 4.6, 4.2],
    ['L5', -0.6, 337.5, 3, 3.2],
    ['L5', 5, 336.5, 2.8, 3],
    ['L5', 10.3, 334.5, 2.6, 2.8],
    ['S1', 15.2, 331.5, 2.4, 2.6],
  ];

  return {
    id: 'perna-anterior',
    label: 'Membro inferior',
    transform: LEG_TRANSFORM,
    bilateral: true,
    silhouette: LEG_ANTERIOR,
    regions: [
      poly('L1', [[-X, -40], [X, -40], [X, A(X)], [-X, A(-X)]]),
      poly('L2', [[-X, A(-X)], [X, A(X)], [X, B(X)], [-X, B(-X)]]),
      poly('L3', [[-X, B(-X)], [X, B(X)], [X, C(X)], knee, [-X, C(-X)]]),
      poly('L4', [[-X, C(-X)], knee, [-2, 286], [-8, 292], [-8, 360], [-X, 360]]),
      poly('L5', [knee, [X, C(X)], [X, 300], [15, 300], [15, 360], [-8, 360], [-8, 292], [-2, 286]]),
      rect('S1', 15, 300, X, 360),
      ...toes.map(([root, cx, cy, rx, ry]) => poly(root, [...ellipsePolygon(cx, cy, rx, ry, 16)], true)),
    ],
    keyPoints: [
      { root: 'L1', at: [-3, 40] },
      { root: 'L2', at: [-7.5, 75] },
      { root: 'L3', at: [-14, 140] },
      { root: 'L4', at: [-9, 280] },
      { root: 'L5', at: [4, 326] },
    ],
    decorations: [{ kind: 'path', d: 'M-8 146 Q2 140 12 146 Q2 158 -8 146' }],
  };
}

function legPosterior(): BodyPart {
  return {
    id: 'perna-posterior',
    label: 'Membro inferior',
    transform: LEG_TRANSFORM,
    bilateral: true,
    silhouette: LEG_POSTERIOR,
    regions: [
      poly('S2', [[-12, -20], [12, -20], [12, 150], [3, 210], [-3, 210], [-12, 150]]),
      rect('L2', 12, -20, 50, 75),
      rect('L3', 12, 75, 50, 150),
      rect('L3', -50, -20, -12, 150),
      poly('L4', [[-50, 150], [-12, 150], [-7.5, 180], [-7.5, 340], [-50, 340]]),
      poly('S1', [[-7.5, 180], [-3, 210], [3, 210], [12, 150], [12, 340], [-7.5, 340]]),
      rect('L5', 12, 150, 50, 340),
    ],
    keyPoints: [
      { root: 'S2', at: [0, 150] },
      { root: 'S1', at: [10, 302] },
    ],
    decorations: [{ kind: 'path', d: 'M-9 150 Q0 155 9 150' }],
  };
}

// ---------------------------------------------------------------------------

export const BODY: readonly BodyView[] = [
  {
    id: 'anterior',
    label: 'Vista anterior',
    sides: ['D', 'E'],
    parts: [trunkAnterior(), legAnterior(), armAnterior(), hand('anterior'), headAnterior()],
  },
  {
    id: 'posterior',
    label: 'Vista posterior',
    sides: ['E', 'D'],
    parts: [trunkPosterior(), legPosterior(), armPosterior(), hand('posterior'), headPosterior()],
  },
];

/** Todas as raízes que aparecem em pelo menos uma região do mapa. */
export function rootsInMap(): Set<RegionRoot> {
  const out = new Set<RegionRoot>();
  for (const view of BODY) for (const part of view.parts) for (const r of part.regions) out.add(r.root);
  return out;
}
