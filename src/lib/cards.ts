export type Team = 'village' | 'wolf' | 'independent' | 'vampire'

export interface CardDefinition {
  id: string
  name: string
  points: number
  description: string
  team: Team
  /** Only exists in the Caderneta (no database support yet): hidden from the online scenario builder. */
  cadernetaOnly?: boolean
}

export const ROLE_STYLE: Record<string, string> = {
  werewolf: 'bg-red-100 text-red-700 border-red-300',
  wolf_cub: 'bg-red-100 text-red-700 border-red-300',
  alpha_wolf: 'bg-red-200 text-red-800 border-red-400',
  lone_wolf: 'bg-orange-100 text-orange-700 border-orange-300',
  seer: 'bg-purple-100 text-purple-700 border-purple-300',
  aura_seer: 'bg-purple-100 text-purple-700 border-purple-300',
  witch: 'bg-pink-100 text-pink-700 border-pink-300',
  villager: 'bg-blue-100 text-blue-700 border-blue-300',
  lycan: 'bg-blue-100 text-blue-700 border-blue-300',
  mayor: 'bg-amber-100 text-amber-700 border-amber-300',
  prince: 'bg-cyan-100 text-cyan-700 border-cyan-300',
  tanner: 'bg-gray-200 text-gray-700 border-gray-400',
  priest: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  bodyguard: 'bg-slate-100 text-slate-700 border-slate-300',
  cupid: 'bg-pink-100 text-pink-700 border-pink-300',
  cult_leader: 'bg-violet-100 text-violet-700 border-violet-300',
  mason: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  pacifist: 'bg-sky-100 text-sky-700 border-sky-300',
  idiot: 'bg-amber-100 text-amber-700 border-amber-300',
  sorceress: 'bg-red-100 text-red-700 border-red-300',
  hunter: 'bg-orange-100 text-orange-700 border-orange-300',
  squire: 'bg-cyan-100 text-cyan-700 border-cyan-300',
  marksman: 'bg-red-100 text-red-700 border-red-300',
  diseased: 'bg-lime-100 text-lime-700 border-lime-300',
  cursed: 'bg-blue-100 text-blue-700 border-blue-300',
  doppelganger: 'bg-violet-100 text-violet-700 border-violet-300',
  chupacabra: 'bg-lime-100 text-lime-700 border-lime-300',
  minion: 'bg-red-100 text-red-700 border-red-300',
  huntress: 'bg-rose-100 text-rose-700 border-rose-300',
  tough_guy: 'bg-stone-100 text-stone-700 border-stone-300',
  martyr: 'bg-amber-100 text-amber-700 border-amber-300',
  apprentice_seer: 'bg-purple-100 text-purple-700 border-purple-300',
  old_witch: 'bg-pink-100 text-pink-700 border-pink-300',
  drunk: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  dire_wolf: 'bg-red-100 text-red-700 border-red-300',
  virginia_wolf: 'bg-red-100 text-red-700 border-red-300',
  ghost: 'bg-slate-100 text-slate-700 border-slate-300',
  bad_wolf: 'bg-red-200 text-red-800 border-red-400',
  fruit_brute: 'bg-red-100 text-red-700 border-red-300',
  wolverine: 'bg-red-100 text-red-700 border-red-300',
  teen_wolf: 'bg-red-100 text-red-700 border-red-300',
  totem_wolf: 'bg-red-100 text-red-700 border-red-300',
  hoodlum: 'bg-gray-200 text-gray-700 border-gray-400',
  vampire: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-300',
  mad_bomber: 'bg-orange-100 text-orange-700 border-orange-300',
  mystic_seer: 'bg-purple-100 text-purple-700 border-purple-300',
  revealer: 'bg-amber-100 text-amber-700 border-amber-300',
  mentalist: 'bg-indigo-100 text-indigo-700 border-indigo-300',
  pi: 'bg-indigo-100 text-indigo-700 border-indigo-300',
}

export const ROLE_LABEL: Record<string, string> = {
  werewolf: '🐺 Lobisomem',
  seer: '🔮 Vidente',
  aura_seer: '👁️ Vidente de Aura',
  witch: '🧙 Bruxa',
  villager: '🌿 Aldeão',
  lycan: '🌿 Licano',
  mayor: '👑 Prefeito',
  prince: '🤴 Príncipe',
  tanner: '👔 Curtidor',
  priest: '🙏 Padre',
  bodyguard: '🛡️ Guarda-costas',
  wolf_cub: '🐺 Filhote de Lobo',
  alpha_wolf: '🐺 Lobo Alfa',
  lone_wolf: '🐺 Lobo Solitário',
  cupid: '💘 Cupido',
  cult_leader: '🔮 Líder de Culto',
  mason: '🧱 Maçom',
  pacifist: '🕊️ Pacifista',
  idiot: '🤪 Idiota',
  sorceress: '🔮 Feiticeira',
  moderator: '🎙️ Mestre',
  hunter: '🔫 Caçador',
  squire: '🛡️ Escudeiro',
  marksman: '🎯 Atirador',
  diseased: '🤢 Doente',
  cursed: '🔮 Amaldiçoado',
  doppelganger: '🎭 Doppelgänger',
  chupacabra: '🦇 Chupacu',
  minion: '😈 Lacaio',
  huntress: '🏹 Caçadora',
  tough_guy: '💪 Cara Durão',
  martyr: '⚖️ Mártir',
  apprentice_seer: '🔮 Vidente Aprendiz',
  old_witch: '🤒 Bruxa Velha',
  drunk: '🍺 Bêbado',
  dire_wolf: '🐺 Lobo Aproveitador',
  virginia_wolf: '🐺 Virginia Wolf',
  ghost: '👻 Fantasma',
  bad_wolf: '🐺 Lobo Mau',
  fruit_brute: '🐺 Lobo Vegetariano',
  wolverine: '🐺 Wolverine',
  teen_wolf: '🐺 Lobisomem Adolescente',
  totem_wolf: '🐺 Lobo Totem',
  hoodlum: '🎯 Bandido',
  vampire: '🧛 Vampiro',
  mad_bomber: '💣 Mad Bomber',
  mystic_seer: '🔮 Vidente Mística',
  revealer: '⚡ Revelador',
  mentalist: '🧠 Mentalista',
  pi: '🕵️ Investigador Paranormal',
}

export const ROLE_TRANSLATION: Record<string, string> = {
  werewolf: 'Lobisomem',
  seer: 'Vidente',
  witch: 'Bruxa',
  villager: 'Aldeão',
  mayor: 'Prefeito',
  prince: 'Príncipe',
  tanner: 'Curtidor',
  lycan: 'Licano',
  priest: 'Padre',
  bodyguard: 'Guarda-costas',
  aura_seer: 'Vidente de Aura',
  cupid: 'Cupido',
  cult_leader: 'Líder de Culto',
  mason: 'Maçom',
  pacifist: 'Pacifista',
  idiot: 'Idiota',
  sorceress: 'Feiticeira',
  wolf_cub: 'Filhote de Lobo',
  lone_wolf: 'Lobo Solitário',
  alpha_wolf: 'Lobo Alfa',
  moderator: 'Mestre',
  hunter: 'Caçador',
  squire: 'Escudeiro',
  marksman: 'Atirador',
  diseased: 'Doente',
  cursed: 'Amaldiçoado',
  doppelganger: 'Doppelgänger',
  chupacabra: 'Chupacu',
  minion: 'Lacaio',
  huntress: 'Caçadora',
  tough_guy: 'Cara Durão',
  martyr: 'Mártir',
  apprentice_seer: 'Vidente Aprendiz',
  old_witch: 'Bruxa Velha',
  drunk: 'Bêbado',
  dire_wolf: 'Lobo Aproveitador',
  virginia_wolf: 'Virginia Wolf',
  ghost: 'Fantasma',
  bad_wolf: 'Lobo Mau',
  fruit_brute: 'Lobo Vegetariano',
  wolverine: 'Wolverine',
  teen_wolf: 'Lobisomem Adolescente',
  totem_wolf: 'Lobo Totem',
  hoodlum: 'Bandido',
  vampire: 'Vampiro',
  mad_bomber: 'Mad Bomber',
  mystic_seer: 'Vidente Mística',
  revealer: 'Revelador',
  mentalist: 'Mentalista',
  pi: 'Investigador Paranormal',
}

export const CARD_CATALOG: CardDefinition[] = [
  {
    id: 'werewolf',
    name: 'Werewolf',
    points: -6,
    team: 'wolf',
    description:
      'Toda noite, acorde com os lobos e escolham em conjunto alguém para eliminar.',
  },
  {
    id: 'seer',
    name: 'Seer',
    points: 7,
    team: 'village',
    description: 'Toda noite, escolha alguém para saber se é vila ou lobo.',
  },
  {
    id: 'witch',
    name: 'Witch',
    points: 4,
    team: 'village',
    description:
      'Uma vez por jogo, durante a noite, você pode usar poção da vida ou da morte.',
  },
  {
    id: 'villager',
    name: 'Villager',
    points: 1,
    team: 'village',
    description: 'Encontre os lobisomens e elimine-os.',
  },
  {
    id: 'mayor',
    name: 'Mayor',
    points: 2,
    team: 'village',
    description:
      'Seu voto no tribunal conta dobrado.',
  },
  {
    id: 'prince',
    name: 'Prince',
    points: 3,
    team: 'village',
    description:
      'Se a vila decidir te linchar, você revela sua identidade e sobrevive.',
  },
  {
    id: 'tanner',
    name: 'Tanner',
    points: -2,
    team: 'independent',
    description:
      'Você odeia seu trabalho. Você ganha o jogo se conseguir ser linchado pela vila.',
  },
  {
    id: 'lycan',
    name: 'Lycan',
    points: -1,
    team: 'village',
    description:
      'Você é da vila, mas tem sangue de lobo. A Vidente te enxerga como Lobisomem.',
  },
  {
    id: 'priest',
    name: 'Priest',
    points: 3,
    team: 'village',
    description:
      'Uma vez por jogo, escolha alguém para receber um escudo permanente. A próxima tentativa de matar essa pessoa (por lobos, bruxa ou tribunal) falhará e gastará a bênção.',
  },
  {
    id: 'bodyguard',
    name: 'Bodyguard',
    points: 3,
    team: 'village',
    description:
      'Toda noite, proteja um jogador. O escudo dura SÓ AQUELA NOITE e bloqueia lobos e poções. Não proteja o mesmo alvo 2x seguidas.',
  },
  {
    id: 'aura_seer',
    name: 'Aura Seer',
    points: 3,
    team: 'village',
    description:
      'Toda noite, descubra se um jogador tem um papel especial (não é Aldeão nem Lobisomem).',
  },
  {
    id: 'cupid',
    name: 'Cupid',
    points: -3,
    team: 'independent',
    description:
      'Na 1ª noite, escolha dois jogadores para serem almas gêmeas. Se um morrer, o outro morre de coração partido.',
  },
  {
    id: 'cult_leader',
    name: 'Cult Leader',
    points: 1,
    team: 'independent',
    description:
      'Toda noite, converta um jogador para o culto. Se todos os vivos estiverem no culto, você vence!',
  },
  {
    id: 'mason',
    name: 'Mason',
    points: 2,
    team: 'village',
    description: 'Na 1ª noite, acorde com os outros Maçons para se reconhecerem. Vocês são aliados secretos.',
  },
  {
    id: 'pacifist',
    name: 'Pacifist',
    points: 2,
    team: 'village',
    description: 'Você odeia violência. Seu voto no tribunal é SEMPRE pela absolvição (NÃO).',
  },
  {
    id: 'idiot',
    name: 'Idiot',
    points: 2,
    team: 'village',
    description: 'Você quer ver sangue. Seu voto no tribunal é SEMPRE pelo linchamento (SIM).',
  },
  {
    id: 'sorceress',
    name: 'Sorceress',
    points: -3,
    team: 'wolf',
    description: 'Toda noite, procure pela Vidente. Os lobos não sabem quem você é, e a Vidente te enxerga como Aldeão.',
  },
  {
    id: 'wolf_cub',
    name: 'Wolf Cub',
    points: -8,
    team: 'wolf',
    description:
      'Se você morrer, os lobos entram em frenesi e escolhem DUAS vítimas na noite seguinte.',
  },
  {
    id: 'lone_wolf',
    name: 'Lone Wolf',
    points: -5,
    team: 'independent',
    description:
      'Você acorda com os lobos, mas só vence o jogo se for o ÚLTIMO jogador vivo na mesa.',
  },
  {
    id: 'alpha_wolf',
    name: 'Alpha Wolf',
    points: -9,
    team: 'wolf',
    description:
      'Uma vez por jogo, depois que um Lobisomem for eliminado durante o dia, você pode transformar a vítima dos lobos em Lobisomem em vez de matá-la.',
  },
  {
    id: 'hunter',
    name: 'Hunter',
    points: 3,
    team: 'village',
    description:
      'Quando você morrer, pode atirar em um jogador. Sua vítima morre imediatamente antes de você.',
  },
  {
    id: 'squire',
    name: 'Squire',
    points: 1,
    team: 'village',
    description:
      'Se o Príncipe morrer, você assume seu lugar e se torna o novo Príncipe.',
  },
  {
    id: 'marksman',
    name: 'Marksman',
    points: 2,
    team: 'village',
    description:
      'Uma vez por jogo, durante o dia, você pode atirar em um jogador antes do tribunal.',
  },
  {
    id: 'diseased',
    name: 'Diseased',
    points: 3,
    team: 'village',
    description:
      'Se você for morto por lobos, eles não matam ninguém na noite seguinte.',
  },
  {
    id: 'cursed',
    name: 'Cursed',
    points: -3,
    team: 'village',
    description:
      'Se os lobos te atacarem, você não morre — se torna um Lobisomem na noite seguinte.',
  },
  {
    id: 'doppelganger',
    name: 'Doppelgänger',
    points: -2,
    team: 'independent',
    description:
      'Na 1ª noite, escolha um jogador. Se ele for morto, você assume secretamente esse papel. Enquanto seu alvo estiver vivo, você é do time dos Aldeões.',
  },
  {
    id: 'chupacabra',
    name: 'Chupacabra',
    points: 4,
    team: 'independent',
    description:
      'Toda noite, escolha um jogador: se for lobisomem, ele morre; se não, nada acontece (você não saberá). Com todos os lobos mortos, mata qualquer alvo. Vence se for o último vivo.',
  },
  {
    id: 'minion',
    name: 'Minion',
    points: -6,
    team: 'wolf',
    description:
      'Na 1ª noite você descobre quem são os lobos, mas não acorda com eles e eles não sabem quem você é. Vence com o time dos lobos.',
  },
  {
    id: 'huntress',
    name: 'Huntress',
    points: 3,
    team: 'village',
    description:
      'Uma vez por jogo, a partir da 2ª noite, você pode eliminar um jogador.',
  },
  {
    id: 'tough_guy',
    name: 'Tough Guy',
    points: 3,
    team: 'village',
    description:
      'Se os lobos tentarem te eliminar, você só morre na noite seguinte.',
  },
  {
    id: 'martyr',
    name: 'Martyr',
    points: 3,
    team: 'village',
    description:
      'Depois da votação de linchamento, você pode se oferecer para morrer no lugar do acusado.',
  },
  {
    id: 'apprentice_seer',
    name: 'Apprentice Seer',
    points: 4,
    team: 'village',
    description: 'Se a Vidente morrer, você vira a nova Vidente.',
  },
  {
    id: 'old_witch',
    name: 'Old Witch',
    points: 3,
    team: 'village',
    description:
      'Toda noite, coloque varíola em um jogador: ele sai do jogo por um dia (sem debate nem voto).',
  },
  {
    id: 'drunk',
    name: 'Drunk',
    points: 4,
    team: 'village',
    description:
      'Você é Aldeão até a 3ª noite, quando o mestre revela seu papel verdadeiro.',
  },
  {
    id: 'dire_wolf',
    name: 'Dire Wolf',
    points: -4,
    team: 'wolf',
    description:
      'Acorda com os lobos. Na 1ª noite escolha um companheiro: se ele for eliminado, você também é.',
  },
  {
    id: 'virginia_wolf',
    name: 'Virginia Wolf',
    points: -2,
    team: 'wolf',
    description:
      'Acorda com os lobos. Na 1ª noite escolha um par: se você for eliminada, essa pessoa morre junto.',
  },
  {
    id: 'ghost',
    name: 'Ghost',
    points: 2,
    team: 'village',
    description:
      'Você morre obrigatoriamente na 1ª noite. Depois, vê quem é quem na mesa e escreve uma letra por dia como pista para a Vila (sem nomes ou iniciais).',
  },
  {
    id: 'bad_wolf',
    name: 'Bad Wolf',
    points: -9,
    team: 'wolf',
    cadernetaOnly: true,
    description:
      'Acorda com os lobos. Enquanto você estiver vivo, os lobos podem eliminar dois jogadores adjacentes (sentados lado a lado).',
  },
  {
    id: 'fruit_brute',
    name: 'Fruit Brute',
    points: -3,
    team: 'wolf',
    cadernetaOnly: true,
    description:
      'Acorda com os lobos só na 1ª noite. Enquanto houver outros lobos no jogo, não acorda nas noites seguintes.',
  },
  {
    id: 'wolverine',
    name: 'Wolverine',
    points: -4,
    team: 'wolf',
    cadernetaOnly: true,
    description:
      'Acorda com os lobos toda noite. Se for o último lobo do jogo, não consegue eliminar ninguém à noite.',
  },
  {
    id: 'teen_wolf',
    name: 'Teenage Werewolf',
    points: -4,
    team: 'wolf',
    cadernetaOnly: true,
    description:
      'Acorda com os lobos toda noite. Todo dia você precisa falar a palavra "lobisomem"; se não falar, morre antes de a noite cair.',
  },
  {
    id: 'totem_wolf',
    name: 'Totem Wolf',
    points: -9,
    team: 'wolf',
    cadernetaOnly: true,
    description:
      'Acorda com os lobos toda noite. Na 1ª noite, combine um sinal discreto com o mestre. Uma vez por partida, durante o dia e antes da contagem final dos votos, faça o sinal: o dia acaba na hora, sem eliminação.',
  },
  {
    id: 'hoodlum',
    name: 'Hoodlum',
    points: 0,
    team: 'independent',
    cadernetaOnly: true,
    description:
      'Na 1ª noite escolha dois jogadores. Você vence se os dois forem eliminados e você ainda estiver vivo.',
  },
  {
    id: 'vampire',
    name: 'Vampire',
    points: -7,
    team: 'vampire',
    cadernetaOnly: true,
    description:
      'Time à parte. Toda noite os vampiros escolhem um alvo em segredo: se ele for indicado durante o dia, morre na hora. Vencem eliminando lobos e vila.',
  },
  {
    id: 'mad_bomber',
    name: 'Mad Bomber',
    points: -2, // confirmed on the Hunting Party card
    team: 'village',
    cadernetaOnly: true,
    description:
      'Quando você morrer, os dois jogadores sentados ao seu lado (esquerda e direita) morrem junto com você.',
  },
  {
    id: 'mystic_seer',
    name: 'Mystic Seer',
    points: 9,
    team: 'village',
    cadernetaOnly: true,
    description: 'Toda noite, aponte um jogador e descubra o papel exato dele.',
  },
  {
    id: 'revealer',
    name: 'Revealer',
    points: 4,
    team: 'village',
    cadernetaOnly: true,
    description:
      'Toda noite, você pode apontar um jogador: se for lobisomem, ele é eliminado; se não for, você é eliminado.',
  },
  {
    id: 'mentalist',
    name: 'Mentalist',
    points: 6,
    team: 'village',
    cadernetaOnly: true,
    description:
      'Toda noite, você pode apontar dois jogadores e saber se eles estão no mesmo time ou não.',
  },
  {
    id: 'pi',
    name: 'P.I.',
    points: 3,
    team: 'village',
    cadernetaOnly: true,
    description:
      'Uma noite por partida, aponte para um jogador. O mestre diz se há pelo menos um lobisomem entre ele e os dois vizinhos imediatos (esquerda e direita), sem dizer quem nem quantos. O Licano não conta.',
  },
]

/** "Werewolf (Lobisomem)": English name plus the Portuguese one (just one when they are the same). */
export function roleName(id: string): string {
  const { en, pt } = roleNameParts(id)
  return pt ? `${en} (${pt})` : en
}

/** English name and, when it differs, the Portuguese one (for UIs that style the two apart). */
export function roleNameParts(id: string): { en: string; pt: string | null } {
  const en = CARD_CATALOG.find((c) => c.id === id)?.name
  const pt = ROLE_TRANSLATION[id]
  if (!en) return { en: pt ?? id, pt: null }
  return { en, pt: pt && pt !== en ? pt : null }
}

// Roles the Drunk may become (the master picks; any card but the Drunk itself).
// Villager and Werewolf come first: they are by far the most used.
const DRUNK_FIRST = ['villager', 'werewolf']
export const DRUNK_ROLE_OPTIONS: CardDefinition[] = [
  ...DRUNK_FIRST.map((id) => CARD_CATALOG.find((c) => c.id === id)!),
  ...CARD_CATALOG.filter((c) => c.id !== 'drunk' && !DRUNK_FIRST.includes(c.id)),
]
