export const DURATIONS = [2, 5, 10, 15];

export const MOODS = [
  {
    id: 'sovraccarico',
    label: 'Sovraccarico',
    line: 'Troppi pensieri, poco spazio',
    sound: 'pioggia',
  },
  {
    id: 'scarico',
    label: 'Scarico',
    line: 'Poca energia, corpo lento',
    sound: 'vento',
  },
  {
    id: 'agitato',
    label: 'Agitato',
    line: 'Attenzione sparsa, mente inquieta',
    sound: 'onde',
  },
  {
    id: 'teso',
    label: 'Teso',
    line: 'Il corpo tiene, le spalle salgono',
    sound: 'drone',
  },
  {
    id: 'decompressione',
    label: 'Decompressione',
    line: 'Solo voglia di staccare',
    sound: 'onde',
  },
];

export const SOUNDS = [
  { id: 'pioggia', label: 'Pioggia leggera' },
  { id: 'onde', label: 'Onde lente' },
  { id: 'vento', label: 'Vento caldo' },
  { id: 'drone', label: 'Drone armonico' },
  { id: 'silenzio', label: 'Silenzio' },
];

export const AFTER_MOODS = [
  { id: 'calmo', label: 'Più calmo' },
  { id: 'leggero', label: 'Più leggero' },
  { id: 'presente', label: 'Più presente' },
  { id: 'carico', label: 'Più carico' },
  { id: 'come-prima', label: 'Come prima' },
];

const BREATHS = {
  sigh: {
    title: 'Sospiro fisiologico',
    pattern: [
      { cue: 'Inspira', kind: 'in', sec: 2 },
      { cue: 'Ancora un filo', kind: 'in', sec: 1 },
      { cue: 'Espira', kind: 'out', sec: 6 },
    ],
  },
  '478': {
    title: 'Respiro 4-7-8',
    pattern: [
      { cue: 'Inspira', kind: 'in', sec: 4 },
      { cue: 'Trattieni', kind: 'hold', sec: 7 },
      { cue: 'Espira', kind: 'out', sec: 8 },
    ],
  },
  box: {
    title: 'Respiro a scatola',
    pattern: [
      { cue: 'Inspira', kind: 'in', sec: 4 },
      { cue: 'Trattieni', kind: 'hold', sec: 4 },
      { cue: 'Espira', kind: 'out', sec: 4 },
      { cue: 'Trattieni', kind: 'hold', sec: 4 },
    ],
  },
  energy: {
    title: 'Respiro che risveglia',
    pattern: [
      { cue: 'Inspira', kind: 'in', sec: 3 },
      { cue: 'Espira', kind: 'out', sec: 3 },
    ],
  },
  even: {
    title: 'Respiro pari',
    pattern: [
      { cue: 'Inspira', kind: 'in', sec: 4 },
      { cue: 'Espira', kind: 'out', sec: 4 },
    ],
  },
  longOut: {
    title: 'Espiro lungo',
    pattern: [
      { cue: 'Inspira', kind: 'in', sec: 4 },
      { cue: 'Espira', kind: 'out', sec: 6 },
    ],
  },
};

const BODY = {
  shoulders: {
    title: 'Spalle che scendono',
    prompts: [
      'Porta l’attenzione alle spalle.',
      'Sollevale verso le orecchie, senza forzare.',
      'Trattieni un istante.',
      'Lasciale cadere, pesanti.',
      'Ripeti, più lento.',
      'Senti lo spazio che si apre nel collo.',
    ],
  },
  jaw: {
    title: 'Mascella morbida',
    prompts: [
      'Nota se i denti si toccano.',
      'Lascia che si allontanino appena.',
      'La lingua riposa, morbida.',
      'Espira e lascia cadere il mento.',
      'Le tempie possono ammorbidirsi.',
    ],
  },
  eyes: {
    title: 'Riposo per gli occhi',
    prompts: [
      'Chiudi gli occhi, o ammorbidisci lo sguardo.',
      'Nessuno schermo, nessuna messa a fuoco.',
      'Immagina uno spazio ampio dietro le palpebre.',
      'Lascia che la fronte si distenda.',
      'Riapri piano, se vuoi.',
    ],
  },
  posture: {
    title: 'Postura che si riallinea',
    prompts: [
      'Senti i piedi, o il bacino, a contatto.',
      'Allunga la colonna, senza irrigidirti.',
      'Le scapole scendono, il petto si apre.',
      'Il capo sta in equilibrio, leggero.',
      'Resta così, senza tenere.',
    ],
  },
  wrists: {
    title: 'Mani e polsi',
    prompts: [
      'Apri e chiudi le mani, senza fretta.',
      'Ruota i polsi in cerchi lenti.',
      'Intreccia le dita e allunga le braccia.',
      'Scuoti piano le mani, come per scrollare l’acqua.',
      'Posale, e senti il calore che resta.',
    ],
  },
};

const MIND = {
  arrive: {
    title: 'Arrivo',
    prompts: [
      'Sei arrivato. Non c’è niente da produrre.',
      'Senti il peso del corpo dove sei.',
      'Un respiro, solo per entrare.',
    ],
  },
  ground: {
    title: 'Ancoraggio',
    prompts: [
      'Nota tre suoni intorno a te.',
      'Poi tre punti di contatto del corpo.',
      'Torna al respiro, una volta sola.',
      'Questo minuto è già abbastanza.',
    ],
  },
  close: {
    title: 'Chiusura',
    prompts: [
      'La pausa si chiude piano.',
      'Porta con te solo ciò che serve.',
      'Quando vuoi, riapri lo sguardo.',
    ],
  },
  unwind: {
    title: 'Lasciar andare',
    prompts: [
      'Non serve sistemare i pensieri.',
      'Lasciali passare, come nuvole basse.',
      'Resta con il suono, o con il silenzio.',
      'Il corpo sa già come posarsi.',
    ],
  },
};

const RECIPES = {
  sovraccarico: [
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'breath', id: 'sigh', w: 2 },
      { type: 'body', id: 'jaw', w: 1.4 },
      { type: 'breath', id: '478', w: 2.4 },
      { type: 'mind', id: 'ground', w: 1.4 },
    ],
    [
      { type: 'breath', id: 'longOut', w: 2 },
      { type: 'body', id: 'shoulders', w: 1.5 },
      { type: 'breath', id: 'sigh', w: 2 },
      { type: 'mind', id: 'unwind', w: 1.6 },
      { type: 'mind', id: 'close', w: 1 },
    ],
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'breath', id: '478', w: 2.6 },
      { type: 'body', id: 'eyes', w: 1.3 },
      { type: 'breath', id: 'longOut', w: 2 },
      { type: 'mind', id: 'close', w: 1.1 },
    ],
  ],
  scarico: [
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'body', id: 'posture', w: 1.5 },
      { type: 'breath', id: 'energy', w: 2.2 },
      { type: 'body', id: 'wrists', w: 1.4 },
      { type: 'mind', id: 'close', w: 1 },
    ],
    [
      { type: 'breath', id: 'energy', w: 2 },
      { type: 'body', id: 'shoulders', w: 1.5 },
      { type: 'breath', id: 'even', w: 2 },
      { type: 'body', id: 'posture', w: 1.4 },
      { type: 'mind', id: 'ground', w: 1.2 },
    ],
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'breath', id: 'even', w: 1.8 },
      { type: 'body', id: 'wrists', w: 1.5 },
      { type: 'breath', id: 'energy', w: 2.2 },
      { type: 'mind', id: 'close', w: 1 },
    ],
  ],
  agitato: [
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'breath', id: 'box', w: 2.6 },
      { type: 'body', id: 'eyes', w: 1.4 },
      { type: 'breath', id: 'even', w: 1.8 },
      { type: 'mind', id: 'ground', w: 1.3 },
    ],
    [
      { type: 'breath', id: 'box', w: 2.4 },
      { type: 'body', id: 'wrists', w: 1.3 },
      { type: 'mind', id: 'ground', w: 1.6 },
      { type: 'breath', id: 'longOut', w: 2 },
      { type: 'mind', id: 'close', w: 1 },
    ],
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'body', id: 'eyes', w: 1.4 },
      { type: 'breath', id: 'box', w: 2.8 },
      { type: 'mind', id: 'unwind', w: 1.5 },
      { type: 'mind', id: 'close', w: 1 },
    ],
  ],
  teso: [
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'body', id: 'shoulders', w: 1.6 },
      { type: 'body', id: 'jaw', w: 1.4 },
      { type: 'breath', id: 'longOut', w: 2 },
      { type: 'mind', id: 'close', w: 1 },
    ],
    [
      { type: 'body', id: 'jaw', w: 1.4 },
      { type: 'body', id: 'wrists', w: 1.4 },
      { type: 'breath', id: 'sigh', w: 1.8 },
      { type: 'body', id: 'shoulders', w: 1.6 },
      { type: 'mind', id: 'ground', w: 1.2 },
    ],
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'body', id: 'posture', w: 1.5 },
      { type: 'body', id: 'eyes', w: 1.3 },
      { type: 'breath', id: 'longOut', w: 2.1 },
      { type: 'body', id: 'jaw', w: 1.3 },
      { type: 'mind', id: 'close', w: 1 },
    ],
  ],
  decompressione: [
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'breath', id: 'even', w: 2 },
      { type: 'mind', id: 'unwind', w: 1.8 },
      { type: 'body', id: 'eyes', w: 1.3 },
      { type: 'mind', id: 'close', w: 1 },
    ],
    [
      { type: 'breath', id: 'longOut', w: 2.1 },
      { type: 'mind', id: 'unwind', w: 2 },
      { type: 'body', id: 'shoulders', w: 1.3 },
      { type: 'breath', id: 'even', w: 1.8 },
      { type: 'mind', id: 'close', w: 1 },
    ],
    [
      { type: 'mind', id: 'arrive', w: 1 },
      { type: 'body', id: 'eyes', w: 1.3 },
      { type: 'breath', id: 'sigh', w: 1.8 },
      { type: 'mind', id: 'unwind', w: 2 },
      { type: 'mind', id: 'close', w: 1.1 },
    ],
  ],
};

function phaseCount(minutes) {
  if (minutes <= 2) return 3;
  if (minutes <= 5) return 4;
  if (minutes <= 10) return 5;
  return 6;
}

function materialize(step) {
  if (step.type === 'breath') {
    const breath = BREATHS[step.id];
    return {
      type: 'breath',
      id: step.id,
      title: breath.title,
      pattern: breath.pattern,
      prompts: breath.pattern.map((part) => part.cue),
    };
  }
  if (step.type === 'body') {
    const body = BODY[step.id];
    return {
      type: 'body',
      id: step.id,
      title: body.title,
      prompts: body.prompts,
    };
  }
  const mind = MIND[step.id];
  return {
    type: 'mind',
    id: step.id,
    title: mind.title,
    prompts: mind.prompts,
  };
}

function allocate(steps, totalSec) {
  const weight = steps.reduce((sum, step) => sum + step.w, 0);
  const raw = steps.map((step) => Math.max(20, Math.round((step.w / weight) * totalSec)));
  let drift = totalSec - raw.reduce((sum, n) => sum + n, 0);
  let i = raw.length - 1;
  let guard = 0;
  while (drift !== 0 && guard < 400) {
    const next = raw[i] + Math.sign(drift);
    if (next >= 15) {
      raw[i] = next;
      drift -= Math.sign(drift);
    }
    i -= 1;
    if (i < 0) i = raw.length - 1;
    guard += 1;
  }
  return raw;
}

export function moodById(id) {
  return MOODS.find((mood) => mood.id === id) || MOODS[0];
}

export function soundById(id) {
  return SOUNDS.find((sound) => sound.id === id) || SOUNDS[0];
}

export function generateRegia({ duration, mood, seed = 0 }) {
  const recipes = RECIPES[mood] || RECIPES.decompressione;
  const recipe = recipes[Math.abs(seed) % recipes.length];
  const count = Math.min(phaseCount(duration), recipe.length);
  const start = duration <= 2 ? 1 : 0;
  const picked = recipe.slice(start, start + count);
  if (picked.length < count) {
    picked.push(...recipe.slice(0, count - picked.length));
  }
  const totalSec = duration * 60;
  const seconds = allocate(picked, totalSec);
  return picked.map((step, index) => ({
    ...materialize(step),
    seconds: seconds[index],
  }));
}

export function formatClock(totalSec) {
  const safe = Math.max(0, Math.ceil(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatPhaseLength(seconds) {
  if (seconds < 60) return `${seconds} s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
}

export function breathAt(pattern, elapsed) {
  const cycle = pattern.reduce((sum, part) => sum + part.sec, 0);
  let t = elapsed % cycle;
  let cursor = 0;
  for (let index = 0; index < pattern.length; index += 1) {
    const part = pattern[index];
    if (t < part.sec) {
      const prev = pattern[(index - 1 + pattern.length) % pattern.length];
      return {
        ...part,
        prevKind: prev.kind,
        progress: part.sec === 0 ? 1 : t / part.sec,
        cycleProgress: (cursor + t) / cycle,
      };
    }
    t -= part.sec;
    cursor += part.sec;
  }
  return { ...pattern[0], prevKind: pattern[pattern.length - 1].kind, progress: 0, cycleProgress: 0 };
}

export function promptAt(prompts, elapsed, duration) {
  if (!prompts?.length) return '';
  const slot = duration / prompts.length;
  const index = Math.min(prompts.length - 1, Math.floor(elapsed / slot));
  return prompts[index];
}

export function typeLabel(type) {
  if (type === 'breath') return 'Respiro';
  if (type === 'body') return 'Corpo';
  return 'Mente';
}
