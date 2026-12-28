export const areas = {
  piernas: 'Piernas',
  pecho: 'Pecho',
  espalda: 'Espalda',
  brazos: 'Hombros y brazos',
  abdomen: 'Abdomen',
};

const stand = { hip: [95, 99], lean: 0, foot: [100, 178] };
const low = { hip: [70, 140], lean: 33, curl: 6, nod: -25, foot: [100, 178] };
const kneel = { hip: [100, 141], lean: 0, foot: [58, 177], toe: [-12, 2] };
const bent = { hip: [78, 106], lean: 55, nod: -25, foot: [92, 178] };
const supine = { hip: [100, 169], lean: -90, foot: [144, 178] };
const top = { hip: [105, 147.3], lean: 74.3, nod: -12, hand: [147, 179], foot: [28, 169], toe: [6, 8] };
const bottom = { hip: [108, 166], lean: 88, nod: -12, hand: [147, 179], foot: [28, 169], toe: [6, 8] };
const forearms = { hip: [107.7, 160.6], lean: 84.6, nod: -8, hand: [173.8, 179], foot: [28, 169], toe: [6, 8] };

export const exercises = [
  {
    id: 'sentadilla', name: 'Sentadilla', area: 'piernas', dose: '3 series de 12',
    muscles: 'Muslos y glúteos',
    steps: [
      'Ponte de pie con los pies a la anchura de los hombros.',
      'Lleva la cadera hacia atrás y dobla las rodillas.',
      'Baja hasta que los muslos queden casi paralelos al suelo.',
      'Empuja con todo el pie para subir.',
    ],
    mistake: 'Levantar los talones. Baja menos y reparte el peso en todo el pie.',
    move: {
      stance: 0.17, kneeOut: 0.35, reach: 0.31, a: { ...stand, hand: [97, 99] }, b: { ...low, hand: [138, 101] },
    },
  },
  {
    id: 'zancada', sides: true, name: 'Zancada atrás', area: 'piernas', dose: '3 series de 10 por pierna',
    muscles: 'Muslos y glúteos',
    steps: [
      'Ponte de pie con los pies juntos.',
      'Da un paso largo hacia atrás y apoya la punta del pie.',
      'Baja hasta que la rodilla de atrás casi toque el suelo.',
      'Empuja con el pie de delante para volver.',
    ],
    mistake: 'Inclinar el cuerpo hacia delante. Mantén el pecho alto y da un paso más largo.',
    move: {
      reach: 0.32, flare: 0.8, a: { hip: [108, 99], lean: 0, hand: [111, 96], foot: [112, 178], foot2: [108, 178] },
      b: { hip: [88, 131], lean: 4, hand: [92, 128], foot: [116, 178], foot2: [32, 169], toe2: [6, 8] },
    },
  },
  {
    id: 'puente', name: 'Puente de glúteos', area: 'piernas', dose: '3 series de 15',
    muscles: 'Glúteos y parte de atrás del muslo',
    steps: [
      'Túmbate boca arriba con las rodillas dobladas y los pies en el suelo.',
      'Aprieta los glúteos y sube la cadera.',
      'Para cuando hombros, cadera y rodillas formen una línea.',
      'Baja despacio.',
    ],
    mistake: 'Arquear la espalda arriba. Sube solo hasta donde llegues con los glúteos.',
    move: {
      elbow: 0, palm: 'floor', reach: 0.24, a: { ...supine, hip: [92, 169], foot: [136, 178], hand: [91, 179] },
      b: { hip: [87, 147], lean: -117.5, nod: 25, foot: [136, 178], hand: [91, 179] },
    },
  },
  {
    id: 'talones', name: 'Elevación de talones', area: 'piernas', dose: '3 series de 20',
    muscles: 'Gemelos',
    steps: [
      'Ponte de pie, con una mano en la pared si te hace falta.',
      'Sube los talones hasta quedarte de puntillas.',
      'Aguanta un segundo arriba.',
      'Baja despacio hasta apoyar los talones.',
    ],
    mistake: 'Rebotar abajo. Haz una pausa corta antes de cada repetición.',
    move: {
      knee: 0, reach: 0.29, a: { ...stand, hip: [99, 99], hand: [101, 99.5] }, b: { ...stand, hip: [103, 88], hand: [105, 88.5], foot: [103, 167], toe: [10, 9] },
    },
  },
  {
    id: 'sentadilla-banda', name: 'Sentadilla con banda', area: 'piernas', band: true, dose: '3 series de 10',
    muscles: 'Muslos y glúteos',
    steps: [
      'Pisa el centro de la banda con los dos pies.',
      'Sujeta los extremos a la altura de los hombros.',
      'Baja con el pecho alto, como si te sentaras en una silla.',
      'Sube hasta estirar las piernas.',
    ],
    mistake: 'Dejar que las rodillas se junten. Empújalas hacia fuera al subir.',
    move: {
      stance: 0.17, kneeOut: 0.25, flare: 0.6, reach: 0.33, band: { to: [104, 184], wide: 0.31 }, a: { ...stand, hand: [107, 62] }, b: { ...low, hand: [111, 108] },
    },
  },
  {
    id: 'curl-femoral', sides: true, name: 'Curl femoral con banda', area: 'piernas', band: true, needs: 'Anclaje bajo', dose: '3 series de 12 por pierna',
    muscles: 'Parte de atrás del muslo',
    steps: [
      'Fija la banda a un punto firme cerca del suelo y pásala por un tobillo.',
      'Túmbate boca abajo, lejos del anclaje, hasta tensar un poco la banda.',
      'Dobla la rodilla y acerca el talón al glúteo.',
      'Baja el pie despacio.',
    ],
    mistake: 'Levantar la cadera. Apriétala contra el suelo y usa una banda más suave.',
    move: {
      free: 'leg', flare: 6, palm: 'fold', reach: 0.15, band: { from: 'foot', to: [4, 180] }, post: 'pole',
      a: { hip: [96, 173], lean: 90, curl: -14, nod: 4, hand: [163, 180], foot: [16.5, 174], toe: [-12, 4], foot2: [16.5, 174], toe2: [-12, 4] },
      b: { hip: [96, 173], lean: 90, curl: -14, nod: 4, hand: [163, 180], foot: [64, 131], toe: [-6, -10], foot2: [16.5, 174], toe2: [-12, 4] },
    },
  },
  {
    id: 'flexion', name: 'Flexión', area: 'pecho', dose: '3 series de 8',
    muscles: 'Pecho, hombros y tríceps',
    steps: [
      'Pon las manos debajo de los hombros y lleva los pies atrás.',
      'Forma una línea recta de la cabeza a los talones.',
      'Dobla los codos y acerca el pecho al suelo.',
      'Empuja el suelo hasta estirar los brazos.',
    ],
    mistake: 'Dejar caer la cadera. Aprieta los glúteos o apoya las rodillas.',
    move: {
      knee: 0, flare: 0.9, reach: 0.25, palm: 'floor', a: top, b: bottom,
    },
  },
  {
    id: 'flexion-inclinada', name: 'Flexión inclinada', area: 'pecho', needs: 'Silla o banco', dose: '3 series de 10',
    muscles: 'Pecho, hombros y tríceps',
    steps: [
      'Coloca la silla o el banco contra la pared para que no se mueva.',
      'Apoya las manos en el asiento y lleva los pies atrás.',
      'Dobla los codos y acerca el pecho al borde.',
      'Empuja hasta estirar los brazos.',
    ],
    mistake: 'Adelantar la cabeza. Baja el cuerpo entero en una sola línea.',
    move: {
      knee: 0, flare: 0.9, reach: 0.2, palm: 'floor', chair: [126, 1], stool: true,
      a: { hip: [90.6, 119.1], lean: 51.4, nod: -10, hand: [134, 136], foot: [28, 169], toe: [6, 8] },
      b: { hip: [100.9, 136], lean: 65.5, nod: -10, hand: [134, 136], foot: [28, 169], toe: [6, 8] },
    },
  },
  {
    id: 'flexion-banda', name: 'Flexión con banda', area: 'pecho', band: true, dose: '3 series de 6',
    muscles: 'Pecho, hombros y tríceps',
    steps: [
      'Pasa la banda por la parte alta de la espalda.',
      'Sujeta un extremo debajo de cada mano y ponte en posición de flexión.',
      'Baja el pecho con el cuerpo recto.',
      'Empuja contra la banda hasta estirar los brazos.',
    ],
    mistake: 'Llevar la banda en el cuello. Colócala sobre los omóplatos antes de empezar.',
    move: {
      knee: 0, flare: 0.9, reach: 0.25, palm: 'floor', band: { to: 'back' }, a: bottom, b: top,
    },
  },
  {
    id: 'press-pecho', name: 'Press de pecho con banda', area: 'pecho', band: true, needs: 'Anclaje a la altura del pecho', dose: '3 series de 12',
    muscles: 'Pecho, hombros y tríceps',
    steps: [
      'Fija la banda detrás de ti, a la altura del pecho, y pásala por fuera de los brazos.',
      'Sujeta los extremos junto al pecho y da un paso adelante para tensar la banda.',
      'Empuja las manos al frente hasta estirar los brazos.',
      'Vuelve despacio.',
    ],
    mistake: 'Arquear la espalda. Aprieta el abdomen y acorta el paso.',
    move: {
      flare: 0.15, reach: 0.3, band: { to: [26, 70], wide: 0.36 }, post: 'frame',
      a: { hip: [95, 101], lean: 3, foot: [110, 178], foot2: [80, 174], toe2: [11, 5], hand: [106, 74] },
      b: { hip: [97, 101], lean: 6, foot: [110, 178], foot2: [80, 174], toe2: [11, 5], hand: [144, 62] },
    },
  },
  {
    id: 'superman', name: 'Superman', area: 'espalda', dose: '3 series de 12',
    muscles: 'Zona lumbar y glúteos',
    steps: [
      'Túmbate boca abajo con los brazos estirados al frente.',
      'Levanta a la vez los brazos, el pecho y las piernas.',
      'Aguanta dos segundos.',
      'Baja despacio.',
    ],
    mistake: 'Mirar al frente. Mira al suelo para mantener el cuello recto.',
    move: {
      knee: 0, elbow: 0, stance: 0.13, a: { hip: [96, 174], lean: 90, nod: -5, hand: [184, 173], foot: [16.5, 174], toe: [-12, 4] },
      b: { hip: [96, 174], lean: 84, curl: -34, nod: -10, hand: [178, 140], foot: [19, 157], toe: [-12, 1] },
    },
  },
  {
    id: 'remo-sentado', name: 'Remo sentado', area: 'espalda', band: true, dose: '3 series de 12',
    muscles: 'Parte alta de la espalda y bíceps',
    steps: [
      'Siéntate con las piernas estiradas y pasa la banda por las plantas de los pies.',
      'Sujeta un extremo con cada mano y pon la espalda recta.',
      'Lleva los codos hacia atrás, pegados a las costillas.',
      'Estira los brazos despacio.',
    ],
    mistake: 'Balancear la espalda para tirar. Deja el pecho quieto y usa una banda más suave.',
    move: {
      toe: [2, -13], reach: 0.24, band: { to: [151, 168] },
      a: { hip: [68, 173], lean: 8, curl: 10, hand: [116, 140], foot: [146, 176] }, b: { hip: [68, 173], lean: -4, hand: [80, 143], foot: [146, 176] },
    },
  },
  {
    id: 'remo-inclinado', name: 'Remo inclinado', area: 'espalda', band: true, dose: '3 series de 10',
    muscles: 'Dorsales y bíceps',
    steps: [
      'Pisa el centro de la banda y sujeta los extremos.',
      'Dobla un poco las rodillas e inclina el cuerpo con la espalda recta.',
      'Tira de las manos hacia la cadera.',
      'Baja despacio hasta estirar los brazos.',
    ],
    mistake: 'Redondear la espalda. Inclínate menos y saca el pecho.',
    move: {
      reach: 0.3, band: { to: [98, 184], wide: 0.2 }, a: { ...bent, hand: [114, 125] }, b: { ...bent, hand: [92, 107] },
    },
  },
  {
    id: 'jalon', name: 'Jalón al pecho', area: 'espalda', band: true, needs: 'Anclaje alto', dose: '3 series de 12',
    muscles: 'Dorsales y bíceps',
    steps: [
      'Fija la banda a un punto firme por encima de tu cabeza.',
      'Arrodíllate de cara al anclaje y sujeta los extremos con los brazos estirados.',
      'Baja los codos hacia las costillas hasta tener las manos en el pecho.',
      'Sube despacio.',
    ],
    mistake: 'Encoger los hombros. Bájalos antes de tirar.',
    move: {
      flare: 0.5, reach: 0.2, band: { to: [136, 14] }, post: 'bar',
      a: { hip: [80, 141], lean: 0, nod: -15, hand: [103, 60], foot: [38, 177], toe: [-12, 2] },
      b: { hip: [80, 141], lean: -4, nod: -10, hand: [98, 104], foot: [38, 177], toe: [-12, 2] },
    },
  },
  {
    id: 'fondos', name: 'Fondos en silla', area: 'brazos', needs: 'Silla', dose: '3 series de 8',
    muscles: 'Tríceps y hombros',
    steps: [
      'Pega el respaldo de la silla a la pared y siéntate en el borde.',
      'Apoya las manos junto a la cadera y adelanta el cuerpo fuera del asiento.',
      'Dobla los codos hacia atrás y baja la cadera.',
      'Empuja hasta estirar los brazos.',
    ],
    mistake: 'Bajar demasiado. Para si te molesta la parte delantera del hombro.',
    move: {
      chair: [66, -1], palm: 'floor', reach: 0.28, flare: 0.1,
      a: { hip: [75, 136], lean: -6, hand: [62, 136], foot: [138, 178] }, b: { hip: [78, 160], lean: -8, hand: [62, 136], foot: [138, 178] },
    },
  },
  {
    id: 'pica', name: 'Flexión en pica', area: 'brazos', dose: '3 series de 6',
    muscles: 'Hombros y tríceps',
    steps: [
      'Desde la posición de flexión, acerca los pies y sube la cadera.',
      'Forma una V invertida, con los brazos y las piernas estirados.',
      'Dobla los codos y acerca la cabeza al suelo, delante de las manos.',
      'Empuja hasta volver a la V.',
    ],
    mistake: 'Bajar la cadera. Mantenla alta para que trabajen los hombros.',
    move: {
      knee: 0, flare: 0.6, reach: 0.22, palm: 'floor',
      a: { hip: [102, 101], lean: 149, hand: [147, 178], foot: [62, 169], toe: [6, 8] }, b: { hip: [109, 112], lean: 146, hand: [147, 178], foot: [62, 169], toe: [6, 8] },
    },
  },
  {
    id: 'curl-biceps', name: 'Curl de bíceps', area: 'brazos', band: true, dose: '3 series de 12',
    muscles: 'Bíceps',
    steps: [
      'Pisa el centro de la banda y sujeta los extremos con las palmas al frente.',
      'Pega los codos al cuerpo.',
      'Sube las manos hacia los hombros.',
      'Baja despacio hasta estirar los brazos.',
    ],
    mistake: 'Mover los codos hacia delante. Mantenlos pegados a las costillas.',
    move: {
      free: 'arm', palm: 80, flare: 0.05, reach: 0.27, band: { to: [104, 184], wide: 0.2 }, a: { ...stand, hand: [100, 99.5] }, b: { ...stand, hand: [113, 65] },
    },
  },
  {
    id: 'patada-triceps', name: 'Patada de tríceps', area: 'brazos', band: true, dose: '3 series de 10',
    muscles: 'Tríceps',
    steps: [
      'Pisa el centro de la banda e inclina el cuerpo con la espalda recta.',
      'Sube los codos hasta la altura de las costillas.',
      'Estira los brazos hacia atrás sin mover los codos.',
      'Dobla los codos despacio.',
    ],
    mistake: 'Balancear todo el brazo. Mueve solo el antebrazo.',
    move: {
      free: 'arm', flare: 0.05, reach: 0.3, band: { to: [98, 184], wide: 0.2 }, a: { ...bent, lean: 60, hand: [98, 118] }, b: { ...bent, lean: 60, hand: [77, 106.6] },
    },
  },
  {
    id: 'extension-triceps', name: 'Extensión de tríceps', area: 'brazos', band: true, dose: '3 series de 10',
    muscles: 'Tríceps',
    steps: [
      'Arrodíllate y sujeta la banda al suelo con los empeines.',
      'Lleva los extremos detrás de la cabeza, con los codos hacia el techo.',
      'Estira los brazos por encima de la cabeza.',
      'Dobla los codos despacio.',
    ],
    mistake: 'Abrir los codos. Mantenlos cerca de las orejas.',
    move: {
      free: 'arm', flare: 0.05, reach: 0.2, band: { to: [62, 182], wide: 0.2 }, a: { ...kneel, hand: [83, 86] }, b: { ...kneel, hand: [104, 53.4] },
    },
  },
  {
    id: 'press-hombros', name: 'Press de hombros', area: 'brazos', band: true, dose: '3 series de 10',
    muscles: 'Hombros y tríceps',
    steps: [
      'Arrodíllate sobre el centro de la banda.',
      'Sujeta los extremos a la altura de los hombros.',
      'Empuja las manos hacia el techo hasta estirar los brazos.',
      'Baja despacio hasta los hombros.',
    ],
    mistake: 'Arquear la espalda. Aprieta los glúteos y el abdomen.',
    move: {
      flare: 0.7, reach: 0.34, band: { to: [100, 184], wide: 0.42 }, a: { ...kneel, hand: [110, 95] }, b: { ...kneel, hand: [104, 53.4] },
    },
  },
  {
    id: 'plancha', name: 'Plancha', area: 'abdomen', hold: true, dose: '3 series de 30 segundos',
    muscles: 'Abdomen y zona lumbar',
    steps: [
      'Apoya los antebrazos con los codos debajo de los hombros.',
      'Lleva los pies atrás y levanta la cadera.',
      'Forma una línea recta de la cabeza a los talones.',
      'Aguanta sin dejar de respirar.',
    ],
    mistake: 'Dejar caer la cadera. Para cuando ya no puedas mantener la línea.',
    move: {
      knee: 0, palm: 'floor', flare: 0.05, a: forearms, b: forearms,
    },
  },
  {
    id: 'encogimiento', name: 'Encogimiento abdominal', area: 'abdomen', dose: '3 series de 15',
    muscles: 'Abdomen',
    steps: [
      'Túmbate boca arriba con las rodillas dobladas.',
      'Pon las manos junto a las orejas.',
      'Levanta los hombros del suelo y suelta el aire.',
      'Baja despacio.',
    ],
    mistake: 'Tirar del cuello con las manos. Deja espacio entre la barbilla y el pecho.',
    move: {
      a: { ...supine, hand: 'head' }, b: { ...supine, curl: 58, nod: 12, hand: 'head' },
    },
  },
  {
    id: 'elevacion-piernas', name: 'Elevación de piernas', area: 'abdomen', dose: '3 series de 10',
    muscles: 'Parte baja del abdomen',
    steps: [
      'Túmbate boca arriba con las piernas estiradas.',
      'Pega la zona lumbar al suelo.',
      'Sube las piernas juntas hasta que apunten al techo.',
      'Baja despacio, sin que la espalda se despegue.',
    ],
    mistake: 'Despegar la zona lumbar. Baja menos las piernas o dobla las rodillas.',
    move: {
      free: 'leg', elbow: 0, palm: 'floor', reach: 0.24,
      a: { hip: [96, 169], lean: -90, hand: [96, 179], foot: [175.5, 172], toe: [6, -10] }, b: { hip: [96, 169], lean: -90, hand: [96, 179], foot: [104, 94], toe: [-10, -6] },
    },
  },
  {
    id: 'encogimiento-banda', name: 'Encogimiento arrodillado', area: 'abdomen', band: true, needs: 'Anclaje alto', dose: '3 series de 12',
    muscles: 'Abdomen',
    steps: [
      'Fija la banda a un punto firme por encima de tu cabeza.',
      'Arrodíllate de espaldas al anclaje y sujeta los extremos junto a las orejas.',
      'Acerca las costillas a la cadera.',
      'Sube despacio.',
    ],
    mistake: 'Tirar con los brazos. Deja las manos quietas junto a la cabeza.',
    move: {
      band: { to: [52, 14] }, post: 'bar', a: { ...kneel, hand: 'head' }, b: { ...kneel, hip: [92, 146], lean: 14, curl: 72, nod: 15, hand: 'head' },
    },
  },
];

// Easy moves before a workout. They are not in the list of exercises and do not count as sets.
// `turns` changes the side in every repetition.
export const warmups = [
  {
    id: 'marcha', name: 'Marcha en el sitio', tip: 'Sube las rodillas sin prisa y mueve los brazos.', period: 1500, turns: true,
    move: {
      reach: 0.31, a: { ...stand, hand: [106, 93], hand2: [106, 93] },
      b: { ...stand, foot: [118, 142], toe: [12, 3], foot2: [100, 178], hand: [84, 96], hand2: [119, 71] },
    },
  },
  {
    id: 'talones-gluteo', name: 'Talones al glúteo', tip: 'Lleva cada talón hacia atrás con las rodillas juntas.', period: 1500, turns: true,
    move: { free: 'leg', reach: 0.24, a: { ...stand, hand: [113, 72] }, b: { ...stand, foot: [69, 104], toe: [-8, 9], foot2: [100, 178], hand: [116, 70] } },
  },
  {
    id: 'brazos-arriba', name: 'Brazos arriba', tip: 'Sube los brazos por delante y bájalos despacio.',
    move: { free: 'arm', elbow: 0, reach: 0.31, a: { ...stand, hand: [101, 100] }, b: { ...stand, hand: [103, 11.5] } },
  },
  {
    id: 'inclinacion', name: 'Inclinación de cadera', tip: 'Lleva la cadera hacia atrás con la espalda recta.',
    move: { stance: 0.15, a: { ...stand, hand: 'head' }, b: { hip: [80, 104], lean: 62, nod: -18, foot: [100, 178], hand: 'head' } },
  },
];

// What the athlete does in a rest: hands on the hips and slow, deep breaths.
export const breather = {
  id: 'descanso', period: 4500,
  move: {
    stance: 0.17, reach: 0.24, flare: 2, palm: 'hip',
    a: { hip: [94, 99.5], lean: 5, curl: 9, nod: 4, foot: [100, 178], hand: [92, 90] },
    b: { ...stand, lean: 0, curl: -7, nod: -5, hand: [92, 89] },
  },
};
