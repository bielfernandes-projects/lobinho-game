# Lobinho Game — Architecture & Documentation

## Overview
A real-time multiplayer Werewolf (Lobisomem) party game built with Next.js 16, Supabase (PostgreSQL + Realtime), and Tailwind CSS. Host creates a room, players join, host configures the role scenario, and the classic night/day cycle plays out with a Tribunal day-phase system.

### `<current>` — Caderneta: passos da noite sem texto repetido

- **Princípio** (pedido do dono do projeto): os textos são **lembrança para o mestre, não manual de como mestrar**. A regra do papel fica só na carta (ⓘ). O passo mostra apenas o que fazer agora ou o que muda nesta noite.
- **Removidos**: `STEP_HINTS` inteiro, os lembretes do Lobo Alfa e do Lobo Mau, a legenda dos botões de uso. **Encurtados**: conexões ("Apaixonados (0/2)"), sinal do Amaldiçoado, aviso de blefe, Aprendiz.
- **Mantidos** por dependerem da partida: Lobo Vegetariano não acorda, Wolverine sozinho. O detalhe do Licano no P.I. foi para a carta.
- **Também encurtados**: avisos do Caçador de Vampiros, Mad Bomber, Bandido, vampiros, Totem e Adolescente.
- **Files**: `src/components/caderneta/{night-steps-list,play-panel,day-tools}.tsx`, `src/lib/caderneta/night-notes.ts` (+ testes), `src/lib/cards.ts`.

### `<current>` — Caderneta: botões de uso único e "chame só para disfarçar"

- **Botões liga/desliga** (`ONE_SHOTS` em `night-notes.ts`): Bruxa (Vida e Morte), Padre, Caçadora, P.I. e Lobo Alfa (no passo dos lobos). Aceso = ainda tem; apagado = usado; o mesmo toque desfaz. Só registram o uso, não aplicam efeito. Gravados em `powerUsed` com `powerKey` (`p1`, ou `p1:life` / `p1:death` na Bruxa).
- **Aviso de blefe** (`stepNotice`): quando todos os donos do passo morreram ou já gastaram tudo. Os lobos nunca viram blefe por causa do Alfa; só o lembrete dele some.
- **Vidente Aprendiz**: com a Vidente morta e a Aprendiz viva, o passo da Vidente manda acordar a Aprendiz.
- **P.I.**: o lembrete diz que o Licano conta como NÃO.
- **Files**: `src/lib/caderneta/{night-notes,state}.ts` (+ testes), `night-steps-list.tsx`, `docs/game_rules.md`. Sem migration.

### `<current>` — Caderneta: P.I. (Investigador Paranormal)

- **Papel** `pi` (vila, +3, `cadernetaOnly`): acorda toda noite depois do Mentalista. O passo lembra a regra do trio (apontado + vizinhos imediatos, só SIM/NÃO) e tem o botão "usou o poder" (com desfazer). Depois de usar, continua na ordem como blefe, com o aviso. O mestre responde olhando a mesa, porque o app não sabe quem senta onde.
- **`powerUsed`**: registro único de poderes de uso único, compartilhado por Totem e P.I.
- **Files**: `src/lib/{cards,night-steps}.ts`, `src/lib/caderneta/state.ts` (+ teste), `night-steps-list.tsx`, `docs/game_rules.md`. Sem migration.

### `<current>` — Caderneta: Lobisomem Adolescente e Lobo Totem

- **Papéis** (só na Caderneta, `cadernetaOnly`): `teen_wolf` (-4) e `totem_wolf` (-9), nos lobos de `WOLF_ROLES` e `WOLF_TEAM_ROLES`. Regras em `game_rules.md` 7.4.
- **Adolescente**: de dia, `DayTools` lista quem ainda não falou "lobisomem" (`silentTeens`, `teenSpoke`, zerado a cada noite). "Anoitecer" com alguém pendente não anoitece: pede "já falou" ou "não falou: morre", e a morte aparece com o texto para o mestre anunciar antes de a noite cair. Não conta como linchamento.
- **Totem**: passo próprio na 1ª noite para anotar o sinal (usa a nota do jogador). De dia, o botão "Fez o sinal" (com confirmação) dispara `totemSignal`: gasta o uso (`powerUsed`) e vai direto para a noite, sem eliminação nem punição do Adolescente. Indisponível depois do linchamento do dia (`readyTotems`).
- **Files**: `src/lib/{cards,night-steps}.ts`, `src/lib/caderneta/{state,winner}.ts` (+ testes), `src/components/caderneta/{day-tools,night-steps-list}.tsx`, `docs/game_rules.md`. Sem migration.

### `<current>` — Amaldiçoado só vira lobo pelo ataque dos lobos

- **Regra** (decisão do dono do projeto): linchado, envenenado ou morto de qualquer outro jeito, o Amaldiçoado **morre**. Substitui a regra anterior de "sobrevive ao linchamento".
- **Online**: removido o ramo `cursed` de `host_execute_accused` e `resolve_day_vote`; `resolve_night` não mudou. **Caderneta**: o "Linchar" já eliminava; só a dica do passo ficou mais explícita.
- **Teste**: check 13 em `supabase/tests/death_module.sql` (lobos convertem, linchamento mata).
- **Files**: `supabase/migrations/20261226050000_cursed_only_converts_by_wolves.sql`, `supabase/functions/{host_execute_accused,resolve_day_vote}.sql`, `supabase/tests/death_module.sql`, `docs/game_rules.md`, `night-steps-list.tsx`.

### `<current>` — Caderneta: Amaldiçoado acorda toda noite; ⓘ com a função do papel durante a partida

- **Amaldiçoado (Cursed)**: novo passo `cursed` em `NIGHT_STEPS`, toda noite, **depois da Bruxa e antes da Vidente** (tudo o que causa ou impede a morte já aconteceu; a Vidente precisa ver o time novo). O passo diz o que informar ("ainda é da vila" / "é lobo") e tem o botão "Foi atacado: virou lobo" (com desfazer), que troca o papel para `werewolf` e atualiza a contagem de vitória.
- **Continua acordando depois de virar lobo** (regra em `game_rules.md` 7.3): o papel vira `werewolf`, então quem foi convertido fica em `CadernetaState.cursedConverted` (mantido pelo `setRole`, inclusive por "Trocar papel"). Partidas salvas antes disso carregam com a lista vazia.
- **Só na Caderneta**: flag `cadernetaOnly` no passo, que o tira de `NIGHT_ROLES` (consulta do jogo online). Online a conversão já é automática e o jogador vê o aviso no celular dele.
- **ⓘ da função** (`role-info-button.tsx`): na lista de jogadores e em cada passo da noite. Mouse em cima mostra a descrição; toque abre o `RoleInfoModal` (em portal, para não herdar a opacidade de passo feito ou jogador morto). O Painel do Mestre online já tinha esse ⓘ.
- **Files**: `src/lib/night-steps.ts`, `src/lib/caderneta/state.ts` (+ testes), `src/components/role-info-button.tsx`, `src/components/caderneta/{night-steps-list,players-list}.tsx`, `docs/game_rules.md`. Sem migration.

### `5c1babe` — Instrução acima da carta, Caçadora só a partir da 2ª noite, telas novas abrem no topo; prints da landing refeitos

- **Carta (`deal-screen.tsx`)**: a instrução agora fica **acima** da carta (a leitura vai de cima para baixo) e muda conforme o momento: "👇 SEGURE A CARTA ABAIXO PARA VER O SEU PAPEL" → "Solte para esconder" (enquanto segura) → "Segure de novo se quiser rever". Altura fixa (`min-h-14`) para a carta não pular.
- **Caçadora (Huntress)**: `when: 'not_first'` em `NIGHT_STEPS`, então **não acorda na 1ª noite** (Caderneta e online, que usam a mesma tabela). Descrição da carta: "Uma vez por jogo, a partir da 2ª noite…" e lembrete no passo da noite. O SQL do online ainda aceitaria um tiro na noite 1 se alguém forçasse; a UI não a acorda mais.
- **Scroll**: `ScenarioScreen` rola para o topo ao abrir (o botão que a abre fica no fim da montagem longa) e `caderneta/page.tsx` rola para o topo a cada mudança de tela (`fase-noite/dia-turno`), então Anoitecer/Amanhecer também abrem no topo.
- **Landing**: os 4 prints (`public/landing/passo-1..4.png`) foram **refeitos** com as telas atuais (montagem com "Iniciar Partida" e cenários prontos, carta com a instrução acima, noite, vitória).
- **Verificado** em build de produção (390 px): cenário abre com `scrollY` 0 mesmo vindo da página rolada ao fim; instrução acima da carta e sem salto ao segurar; Caçadora ausente na noite 1 e presente na 2; Amanhecer abre o Dia no topo. 55 testes.
- **Files**: `src/components/caderneta/{deal-screen,scenario-screen,night-steps-list}.tsx`, `src/app/caderneta/page.tsx`, `src/lib/{night-steps,cards}.ts`, `public/landing/*`.

### `<current>` — Montagem: preset selecionado, "Iniciar Partida" em dois lugares; Dia: strikes em accordion

- **Preset selecionado**: o cenário (pronto ou salvo) cujas cartas são **iguais** às atuais (`sameCounts`) ganha **borda vermelha**; o título do accordion também mostra o nome ("📋 Cenários prontos e salvos · Jogo Rápido"). Editar qualquer carta tira o destaque.
- **"Iniciar Partida"** (antes "Ver cenário e entregar cartas"): o mesmo botão agora fica **acima de "Resetar Cenário"** (prop `beforeReset` do `ScenarioCardPicker`) e **no fim da tela**; ambos seguem travados até o nº de cartas bater com os jogadores e abrem a tela de cenário antes de distribuir.
- **Dia**: o accordion **Strikes** saiu do meio e foi para `strikes-panel.tsx`, **abaixo da lista de jogadores** e **fechado por padrão**; ele abre sozinho quando alguém chega ao 3º strike, para o mestre ver a confirmação de eliminar. A tela de Dia ficou: Manhã (cronômetro) → Anoitecer → Jogadores → Strikes.
- **Correção no preset "Caçada"**: tinha 9 cartas (eu havia dito 10); agora 2 Lobisomens + Lobo Alfa, 10 cartas, equilibrado. Novo teste fixa o tamanho de cada preset.
- **Verificado** em build de produção (390 px): os dois botões, travados com 0 cartas e liberados com 8/8, destaque do preset e limpeza ao editar, ordem da tela de Dia, accordion fechado e fluxo de 3 strikes → eliminar. 55 testes.
- **Files**: `src/lib/caderneta/presets.ts` (+ teste), `src/components/caderneta/{scenario-presets,setup-screen,day-tools,strikes-panel,play-panel}.tsx`, `src/components/scenario-card-picker.tsx`.

### `<current>` — Pop-up "Instale o Lobinho" (iOS e Android) sempre que o site abre no navegador

- **Quando aparece**: toda vez que o site é aberto no navegador de um celular **e o app não está instalado**. Fechar ("Agora não" / "Entendi") só esconde nesta visita; ao abrir de novo, volta. **Nunca** aparece dentro do app instalado (`display-mode: standalone` ou `navigator.standalone`) e some sozinho ao instalar (`appinstalled` ou depois do prompt nativo).
- **iOS** (iPhone/iPad, inclusive iPadOS em modo desktop): o Safari não dispara `beforeinstallprompt`, então o pop-up mostra o passo a passo "Compartilhar → Adicionar à Tela de Início → Adicionar". **Android**: só aparece quando o navegador oferece a instalação (evento `beforeinstallprompt`); o botão **Instalar** chama o prompt nativo. Desktop não recebe o pop-up.
- **Código**: `src/lib/install.ts` (`installMode`, `isIosUa`; lógica pura com `install.test.ts`, +4 testes), `src/components/install-popup.tsx` (montado em `src/app/layout.tsx`, vale em todas as páginas; reaproveita `useInstallPrompt`). O botão discreto "📲 Instalar App" da landing continua existindo.
- **Verificado** em build de produção com Chrome headless: iPhone no navegador mostra o passo a passo, fecha com "Entendi" e volta ao abrir outra página; Android mostra com o evento de instalação e "Instalar" chama o prompt; iPhone/Android com sinal de app instalado nunca mostram; desktop não mostra. **Não testado em aparelhos reais** (a emulação injeta o sinal de "instalado").
- **Limites conhecidos**: Android só mostra se o navegador considerar o site instalável (HTTPS + manifest + service worker, que já existem; Chrome e similares). Firefox Android e navegadores embutidos (Instagram etc.) não disparam o evento, então ali não aparece.

### `<current>` — Conferência dos 9 papéis na linha do cenário; sem aviso de "sem lobos/Vidente"; campo de nome sem estouro

- **Conferido por script** (build de produção, larguras 300, 320, 360, 390 e 412 px): Bodyguard, Aura Seer, Apprentice Seer, Mystic Seer, Wolf Cub, Dire Wolf, Fruit Brute, Cult Leader e Lone Wolf têm o `[+x]` visível, sem tocar no ⓘ nem estourar a linha.
- **Achado no caminho**: em 320 px (e menos) a página inteira ganhava rolagem horizontal porque o campo de nome da montagem não tinha `min-w-0` e empurrava o botão "Adicionar". Corrigido; sem rolagem horizontal de 300 a 412 px.
- **Removido** o aviso "Sem lobos / Sem Vidente no cenário. Dá para jogar assim mesmo." da montagem (pedido do usuário) e o cálculo que o alimentava. A checagem real de cenário válido (cartas = jogadores, 6 a 77) continua travando o botão.
- **Files**: `src/components/caderneta/setup-screen.tsx`.

### `<current>` — Ajustes de layout: cenários prontos fechados e valor da carta sempre visível

- **Cenários prontos e salvos** agora começam **fechados** (`<details>` sem `open` em `scenario-presets.tsx`).
- **Linha de carta do cenário** (`scenario-card-picker.tsx`): com o nome em inglês + português a linha ficou larga e o `[+x]` era cortado/escondido atrás do botão ⓘ no celular. Agora o nome e o valor fluem como texto em linha (`min-w-0`, `leading-snug`): o nome pode quebrar em duas linhas, o valor é `whitespace-nowrap` e os botões (ⓘ e contador) são `shrink-0`. Verificado em build de produção com tela de 320 px: nas 46 linhas, nenhum valor sobrepõe o ⓘ nem estoura a linha; checagem feita por script que mede as caixas.
- **Files**: `src/components/scenario-card-picker.tsx`, `src/components/caderneta/scenario-presets.tsx`.

### `<current>` — Correção: o app só AVISA sobre vizinhos; quem elimina é o mestre. Alpha Wolf da expansão

- **Regra de ouro (dita pelo usuário)**: o app **não sabe quem está sentado ao lado de quem**, então em todo papel que depende da posição física o app **avisa e o mestre faz as eliminações** (botão "Matar" na lista). Isso vale para o **Mad Bomber**, o **Caçador de Vampiros** e o **Lobo Mau** (2 adjacentes).
- **Removido**: `bombTargets`, `closestVampires`, as ações `bomb`/`hunterShot` e o aviso "digite os nomes na ordem da mesa" da montagem (a ordem não importa mais). Ficaram `pendingBombers`/`pendingHunters` e as ações `bombSkip`/`hunterSkip` (botão "Já resolvi"), que só dispensam o aviso. Os avisos agora explicam em texto simples: quem morreu, o que a regra manda e que o mestre confere a mesa e elimina.
- **Alpha Wolf (Hunting Party) aplicado**: descrição na carta e lembrete no passo dos lobos ("uma vez por jogo, só depois que um Lobisomem foi eliminado durante o dia, podem transformar a vítima em Lobisomem"). **No online** a mecânica continua a original (sem a condição), e a descrição da carta também aparece lá; alinhar isso é parte do card #133.
- **Testes**: 49 passando (testes de vizinhança removidos; novos de "o app não elimina sozinho" e do lembrete do Alfa). Interface dos avisos não verificada no navegador.
- **Files**: `src/lib/caderneta/{state,night-notes}.ts` (+ testes), `src/lib/cards.ts`, `src/components/caderneta/{play-panel,scenario-screen,setup-screen}.tsx`.

### `<current>` — Caçador de Vampiros (Caderneta) + aviso no cenário Online + card #133

- **Princípio de produto** (dito pelo usuário em 2026-11-04): qualquer pessoa deve conseguir mestrar na primeira vez; o app explica ordem, papéis e exceções de regra. Está na memória (`anyone-can-be-master`) e guia novas telas.
- **Caçador de Vampiros**: com um Vampiro vivo no jogo, quando um Caçador morre aparece um aviso explicando a regra ("se foi morto pelos vampiros, leva o vampiro mais próximo na mesa") com **"🔫 Foi morto pelos vampiros"** (mata o vampiro mais próximo, `hunterShot`) ou **"Morreu de outro jeito"** (`hunterSkip`). Empate de distância: o app lista os vampiros empatados e o mestre escolhe com "Matar". A tela de cenário também explica a regra quando há Caçador e Vampiro. `closestVampires`/`pendingHunters` em `state.ts`; novo campo `hunterHandled` (reviver rearma; partidas antigas carregam). Distância = assentos na mesa circular (ordem dos nomes).
- **Aviso no cenário Online** (`scenario-card-picker.tsx`, só quando `!cadernetaMode`): "Alguns papéis (...) ainda estão sendo adicionados ao modo online".
- **Trello #133** criado em Não Iniciado: levar os papéis só da Caderneta para o online (migrações, SQL, painéis), depois remover `cadernetaOnly`.
- **Testes**: 49 passando. A interface do aviso do Caçador não foi verificada no navegador.
- **Files**: `src/lib/caderneta/state.ts` (+ teste), `src/components/caderneta/{play-panel,scenario-screen}.tsx`, `src/components/scenario-card-picker.tsx`.

### `<current>` — Nomes dos papéis em inglês e português: "Werewolf (Lobisomem)"

- **Formato**: inglês normal + português **menor** entre parênteses (`text-[0.75em]`, mais claro). Quando os nomes coincidem (ex.: Wolverine, Mad Bomber) aparece só um. Helpers em `src/lib/cards.ts`: `roleNameParts(id)` e `roleName(id)` (texto puro) e o componente `src/components/role-name.tsx` (`<RoleName id emoji />`, com o parêntese estilizado).
- **Onde**: linha de cada carta do cenário (`scenario-card-picker.tsx`), cenários prontos/salvos (`scenario-presets.tsx` via `countEntries`), a carta ao segurar (`deal-screen.tsx`), as etiquetas de papel na lista de jogadores e na tela final. Os `<select>` (Bêbado, "Trocar papel") usam o texto puro `roleName` porque `<option>` não aceita estilo.
- **Não mudou**: `ROLE_LABEL` (só PT, usado nas telas do modo online) e a tela de cenário da Caderneta/`RoleInfoModal`, que já eram bilíngues. O seletor de cartas é compartilhado, então o modo online também passa a mostrar as duas línguas ali.
- **Verificado** em build de produção (390 px): linha do cenário, carta (Mad Bomber), lista de jogadores. `tsc` limpo e 48 testes passando (teste de `describeCounts` atualizado).

### `<current>` — Hunting Party: Vidente Mística, Revelador, Mentalista (Caderneta) + Mad Bomber confirmado

- **Fonte**: foto das cartas da expansão Hunting Party enviada pelo usuário. **Já existiam** (não duplicados): Huntress (+3, texto igual), Mad Bomber (-2, agora **confirmado** na carta; removida a nota de "estimado"; `game_rules.md` atualizado) e Alpha Wolf (-9; a carta nova só acrescenta a condição "depois de um lobo ser eliminado de dia", o app segue com o texto original).
- **Novos (village, `cadernetaOnly`, sem migração)**: `mystic_seer` +9 (vê o papel exato), `revealer` +4 (aponta alguém: se for lobo ele morre, senão o Revelador morre), `mentalist` **+6** (aponta dois: mesmo time ou não). Pontos conferidos pelo usuário: Mentalista +6, Alpha Wolf -9, Mad Bomber -2, Huntress +3, Revelador +4 (o +5 inicial do Mentalista veio de uma foto borrada e foi corrigido).
- **Noite**: três passos novos em `NIGHT_STEPS` (toda noite, antes da Feiticeira) com lembrete de uma linha em `night-steps-list.tsx` (`STEP_HINTS`), já que a Caderneta não resolve a noite. Escondidos do online pelo mesmo filtro `cadernetaOnly`.
- **Files**: `src/lib/{cards,night-steps}.ts`, `src/components/caderneta/night-steps-list.tsx`, `docs/game_rules.md`.

### `<current>` — Cenários prontos e salvos + Jogo Rápido + Mínimo + Mad Bomber (Caderneta)

- **Cenários prontos** (`src/lib/caderneta/presets.ts`, `PRESETS`): sugestões do Lobinho (não há lista oficial publicada), todas **equilibradas (-3..+3) por teste**: Mínimo (6: 2 lobos, Vidente, Bruxa, 2 Aldeões), Mínimo com 1 lobo (6), Clássico (8), Com amor (8), **Jogo Rápido** (8: Vidente, Caçador, Caçadora, Atirador, Mad Bomber, Cupido, 2 Lobisomens, sem aldeões comuns), Guarda-costas (10), Caçada (10), Vila animada (12), Caótico (12). A lista (`scenario-presets.tsx`, acima das cartas) mostra para cada um as cartas, o total e o equilíbrio. Aplicar **só preenche as cartas, sem exigir o nº de jogadores**: se não bater, o contador `x/y` da barra fixa mostra e o botão de sortear fica travado até casar.
- **Cenários salvos**: `useSavedScenarios` + `saveScenario/parseSaved/removeScenario` guardam **só as cartas e o nome** em `localStorage` (`lobinho:caderneta:saved-scenarios`), máx. 20, mesmo nome sobrescreve, leitura descarta dado corrompido. Ficam só no aparelho/navegador (a tela avisa).
- **Mad Bomber** (novo, Caderneta-only, vila, **-2 = valor estimado, não conferido com a carta oficial**): quando morre, leva o vivo mais próximo de cada lado. A Caderneta usa a **ordem em que os nomes foram digitados como ordem da mesa** (circular; a tela de montagem avisa). `bombTargets`/`pendingBombers` (`state.ts`); no painel aparece "💣 X (Mad Bomber) morreu. Leva junto: A e B" com **"💥 Eliminar os vizinhos"** (ação `bomb`, mata os dois e marca resolvido) ou **"Já resolvi"** (`bombSkip`). Novo campo `bomberHandled` no estado (partidas salvas antigas ainda carregam); reviver o bombardeiro rearma o aviso. Se um vizinho for outro Mad Bomber, o aviso dele aparece em seguida.
- **Testes**: 41 → 48 (`presets.test.ts` novo, +2 em `state.test.ts`). Verificado no navegador (build de produção): 9 presets listados, aplicar Jogo Rápido dá 8/8 ✅, salvar persiste após recarregar, aviso do Mad Bomber elimina os vizinhos certos.
- **Files**: `src/lib/{cards}.ts`, `src/lib/caderneta/{presets,state}.ts` (+ testes), `src/hooks/use-saved-scenarios.ts`, `src/components/caderneta/{scenario-presets,setup-screen,play-panel}.tsx`, `docs/game_rules.md`.

### `<current>` — Termômetro fixo com contagem de cartas

- **Termômetro fixo mostra a contagem de cartas** (`Cartas: x/y ✅`, `scenario-card-picker.tsx`), igual ao rodapé da lista, para valer enquanto se rola o cenário (Caderneta e online).

### `<current>` — Landing page `/` + tutorial rápido em 4 passos; PWA abre em `/caderneta`

- **`/` agora é uma landing estática** (componente de servidor, PT-BR) para quem não conhece o app: hero (logo, "O mestre de Werewolf no seu bolso", **Começar** → `/caderneta`, instalar), **Como funciona** (4 passos com prints reais em molduras de celular), **Por que usar** (3 cartões), chamada final e rodapé (Ajude o Dev + link discreto "Jogar online" → `/online`). `metadata` próprio (título/descrição). O app em si (`/caderneta`) não mudou.
- **`start_url` = `/caderneta`** em `public/manifest.json` e `public/site.webmanifest`: o app instalado abre direto na Caderneta. Quem já instalou pode continuar abrindo em `/` até o navegador reler o manifest.
- **Prints = dependência da UI**: `public/landing/passo-1..4.png` (390×844 @2x) mostram montagem, "Vez de NOME", noite 1 com dicas do Cupido e banner de vitória. Se essas telas mudarem muito, refazer. Foram gerados com Chrome headless via CDP semeando `sessionStorage` (`lobinho:caderneta:v1` e `lobinho:caderneta:scenario`) com 8 jogadores fictícios. Atenção: o `next start` só serve arquivos de `public/` que existiam quando subiu; reiniciar o servidor depois de adicionar imagens.
- **Verificado** (build de produção): `/` em 390 px e 1280 px sem rolagem horizontal, um `h1`, nenhuma imagem quebrada, links `/caderneta` e `/online`, `start_url` novo; `tsc` limpo e 41 testes passando.
- **Files**: `src/app/page.tsx`, `src/components/landing/{phone-frame,how-it-works}.tsx`, `public/landing/*`, `public/{manifest.json,site.webmanifest}`, `docs/superpowers/{specs,plans}/*landing*`.

### `<current>` — Modo online escondido da home (link discreto no rodapé)

- **Decisão**: a adesão foi na Caderneta (o jogo vive da interação presencial), então o online deixou de ser destaque. Não foi apagado: só saiu da home. Apagar de vez fica para depois de algumas noites de jogo só com a Caderneta.
- **`/` (home)** agora é só: logo, "Caderneta do Mestre", instalar, "Ajude o Dev" e, no fim, o link sublinhado "Jogar online (criar ou entrar em uma sala)" para `/online`. Virou componente de servidor (sem estado).
- **`/online`** (`src/app/online/page.tsx`): o formulário de nome/PIN + "Criar Sala"/"Entrar" movido **sem mudar a lógica** (mesmos fluxos para `/lobby/[id]`), com link "← Início". Sair do lobby/jogo continua levando a `/`.
- **Files**: `src/app/page.tsx`, `src/app/online/page.tsx`.

### `<current>` — Trello #129: os 5 papéis que faltavam, só na Caderneta (Lobo Mau, Lobo Vegetariano, Wolverine, Bandido, Vampiro)

- **Escopo combinado**: entram na **Caderneta**; o **online** fica para depois que ela estiver redonda. Por isso `CardDefinition.cadernetaOnly` (novo) esconde os 5 do `ScenarioCardPicker` online (prop `cadernetaMode`, ligada só em `setup-screen.tsx`) e do seletor do Bêbado online. **Sem migração**: `players_role_check`, `resolve_night`, `compute_winner` etc. não conhecem esses papéis; o online só os aceitará quando fizermos o SQL.
- **Catálogo** (`cards.ts`): `bad_wolf` -9, `fruit_brute` -3, `wolverine` -4 (lobos), `hoodlum` 0 (independente), `vampire` -7 (`Team` ganhou `'vampire'`; o picker e a tela de cenário têm o grupo "🧛 Vampiros").
- **Lobos** (`WOLF_ROLES` em `night-steps.ts` e `WOLF_TEAM_ROLES` em `winner.ts`): acordam no passo dos lobos; `src/lib/caderneta/night-notes.ts` mostra lembretes ali: Lobo Mau vivo (2 adjacentes), Lobo Vegetariano não acorda da noite 2 em diante se houver outros lobos, Wolverine último lobo não mata.
- **Bandido**: passo da 1ª noite com seleção de 2 alvos (etiqueta nova `hoodlum`). Objetivo cumprido (`hoodlumDone` em `winner.ts`: ele vivo e os 2 alvos mortos) **não encerra nem vira vencedor**: o `PlayPanel` só mostra um aviso ao mestre, que decide se fala ou não (ajuste pedido em 2026-11-04).
- **Vampiros**: passo toda noite com seleção de 1 alvo (etiqueta `marked`, limpa a cada `toNight`); no Dia o `PlayPanel` avisa "Marcado pelos vampiros: X. Se for indicado hoje, morre na hora". Vitória `vampires_win`: sem lobos vivos e vampiros >= metade dos vivos; com vampiro vivo os lobos não vencem por paridade (precisam eliminá-los também). Não implementado: Caçador virar "Caçador de Vampiros".
- **Testes**: +6 (`winner.test.ts`, `night-notes.test.ts`); `npm test` 41/41, `tsc` limpo. Não verificado no navegador.
- **Files**: `src/lib/{cards,night-steps}.ts`, `src/lib/caderneta/{winner,state,night-notes}.ts` (+ testes), `src/components/scenario-card-picker.tsx`, `src/components/caderneta/{setup-screen,scenario-screen,night-steps-list,play-panel}.tsx`, `docs/game_rules.md`.

### `<current>` — Trello #132: Caderneta sugere anotar as conexões na 1ª noite (Cupido, Lobo Aproveitador, Virginia Wolf)

- Nos passos de acordar `cupid`, `dire_wolf` e `virginia_wolf` (`night-steps-list.tsx`) aparece uma dica "💡 Anote quem … escolheu (n/máx)" com um botão por jogador. Tocar marca/desmarca a **etiqueta que já existia** (`soulmate` para o Cupido, máx. 2 e alimenta a vitória das almas gêmeas; `companion` para Dire/Virginia, máx. 1) via `toggleTag`. Sem mudança de reducer, estado ou banco; o botão "✓ Feito" continua opcional.
- **Acrescentado depois**: **Doppelgänger** (nova etiqueta `doppel` "🎭 Alvo do Doppelgänger", máx. 1, 1ª noite) e **Líder de Culto** (etiqueta `cult` existente, sem limite, toda noite; o próprio líder não aparece na lista, o contador mostra marcados/vivos). Como `winner.ts` já usa `cult`, o banner "O CULTO DOMINOU A VILA!" aparece sozinho quando todos os vivos estão no culto.
- **Limite conhecido**: Dire Wolf e Virginia Wolf compartilham a etiqueta `companion`; com os dois no cenário, os dois passos mostram a mesma seleção.
- **Files**: `src/components/caderneta/night-steps-list.tsx`, `src/lib/caderneta/state.ts` (tag `doppel`).

### `<current>` — Trello #130/#131 + handoff das cartas: cenário na Caderneta, Bêbado escolhido pelo mestre, "Vez de" em uma tela só

- **#130 Explicação de cenário (Caderneta)**: novo `src/components/caderneta/scenario-screen.tsx`. O botão da montagem agora é "Ver cenário e entregar cartas" e abre uma tela com os papéis do cenário (nome, quantidade, descrição; ordem Aldeia → Lobos → Independentes, como a tela online) e os botões "Sortear e entregar cartas" / "Voltar para a montagem". Estado local (`reviewing` em `setup-screen.tsx`), sem mudança no reducer; recarregar a página volta à montagem.
- **#131 Bêbado sem sorteio**: `DRUNK_ALLOWED` e o "🎲 Sortear" foram removidos; `DRUNK_ROLE_OPTIONS` (`src/lib/cards.ts`) lista **qualquer carta menos o Bêbado**, com **Aldeão e Lobisomem no topo**. Padrão = Aldeão. `pickDrunkRole(hasDrunk, choice)` perdeu o `rng`. Na Caderneta o mestre pode **trocar o papel na hora da revelação** (noite 3): `night-steps-list.tsx` ganhou um `<select>` "Novo papel" (inicia no escolhido na montagem). **Online**: só o seletor da montagem mudou (`scenario-card-picker.tsx` / `scenario-builder.tsx`); trocar na hora da revelação online exigiria RPC nova e **não** foi feito. Sem migração.
- **Handoff das cartas (feedback de jogatina)**: removido o passo "Estou com o celular" de `deal-screen.tsx`. Uma tela só: "Vez de **NOME**", carta de costas pulsando com borda vermelha e "👆 SEGURE A CARTA PARA VER"; ao soltar, o botão vira "Pronto! Passar para {próximo}" (prop nova `nextName`, vinda de `app/caderneta/page.tsx`). O verso continua escondido até segurar, então não há risco de revelar antes.
- **Testes**: `state.test.ts` atualizado para o novo `pickDrunkRole`; `npm test` 35/35 e `tsc --noEmit` limpo. Não verificado no navegador nesta sessão.
- **Files**: `src/lib/cards.ts`, `src/lib/caderneta/{state,state.test}.ts`, `src/components/scenario-card-picker.tsx`, `src/components/scenario-builder.tsx`, `src/components/caderneta/{scenario-screen,setup-screen,night-steps-list,deal-screen}.tsx`, `src/app/caderneta/page.tsx`, `docs/game_rules.md`.

### `<current>` — Caderneta: quando reseta (aba, "← Início", inatividade) + teclado aberto ao adicionar nome (commit `80a9509`)

- **Só vive enquanto a aba está aberta**: a partida (`lobinho:caderneta:v1`) e o cenário da Caderneta (`lobinho:caderneta:scenario`) passaram de `localStorage` para **`sessionStorage`**. Recarregar a página mantém tudo; fechar a aba/app zera. O estado antigo que ficou em `localStorage` é apagado na hidratação. O modo **online** continua lembrando o último cenário (`useScenarioCounts('local')`, `lobinho_last_scenario`); `useScenarioCounts(storage)` agora recebe `'local' | 'session'` (a Caderneta usa `'session'`).
- **Reset por "← Início"**: o link da montagem chama `clearCadernetaStorage()` + `dispatch reset` (apaga jogadores e cenário) antes de navegar.
- **Reset por inatividade**: `src/hooks/use-idle-reset.ts` (`IDLE_RESET_MS` = 30 min sem toque/tecla/scroll). Só vale em `setup` e `ended` (nada em jogo a perder): limpa tudo e `router.push('/')`. Confere o relógio também ao voltar para a aba (`visibilitychange`), porque o celular suspende timers com a tela apagada. Partida em andamento (`deal`/`play`) **nunca** é apagada por inatividade.
- **"Nova partida"** (tela final) passou a `cancel`: volta à montagem **mantendo** jogadores e cenário (útil para revanche); só os três casos acima zeram.
- **Teclado**: ao adicionar um nome o foco volta ao campo (`ref.focus()` no submit) e o botão "Adicionar" não rouba o foco (`preventDefault` em `pointerdown`/`mousedown`), então o teclado do celular não fecha; campo com `enterKeyHint="done"`, `autoCapitalize="words"`.
- **Verificado no navegador** (build de produção): foco continua no campo após clicar em "Adicionar"; recarregar mantém jogador e cenário; "← Início" limpa e vai para `/`; 10 min parado não faz nada, 31 min volta para `/` e limpa.
- **Files**: `src/hooks/use-caderneta.ts`, `src/hooks/use-scenario-counts.ts`, `src/hooks/use-idle-reset.ts`, `src/app/caderneta/page.tsx`, `src/components/caderneta/{setup-screen,end-screen}.tsx`.

### `<current>` — Caderneta: vencedor pela contagem dos vivos + "Tempo da manhã" de 5 min (commit `b961441`)

- **Vitória na Caderneta** (reverte a decisão anterior de "não declarar vencedor"): `src/lib/caderneta/winner.ts` é um espelho em TS de `compute_winner` (mesma prioridade: último vivo Lobo Solitário/Chupacu > almas gêmeas > culto > Curtidor > time dos lobos × demais). `WOLF_TEAM_ROLES` espelha `wolf_team_roles()` (o Lobo Solitário **não** é do time dos lobos; Feiticeira e Lacaio são). Como o gatilho do banco, só dispara depois de haver uma morte; e, simplificação da Caderneta, nada se ninguém sobrou vivo. `winnerOf(state)` só vale em `play`/`ended`. Quando há vencedor o painel mostra o **`WinnerBanner`** (mesmos textos da tela online) com "Encerrar e revelar papéis"; o jogo **não** acaba sozinho (o mestre decide, como no online); a tela final também mostra o banner. O cabeçalho "lobos × demais" passou a usar a mesma contagem (`wolfCounts`).
- **O que o mestre registra para a vitória valer**: Curtidor só vence se for **linchado** → novo botão **⚖️ Linchar** (visível no Dia) que marca a morte como linchamento (`lastLynchId`; limpa na noite seguinte ou ao reviver); almas gêmeas = exatamente 2 jogadores com a etiqueta "Alma gêmea"; culto = líder vivo e todos os outros vivos com a etiqueta "Culto". `sanitizeState` aceita partidas salvas antes do `lastLynchId` existir.
- **Cronômetro do dia**: `VoteTimerPanel` ganhou props opcionais (`title`, `label`, `defaultMinutes`) com padrões que mantêm o tribunal **online** como era ("Tempo do Tribunal", 1 min). A Caderneta usa "Manhã" / "⏱️ Tempo da manhã" / **5 min** (valor inicial e do reset).
- **Testes**: `src/lib/caderneta/winner.test.ts` (12) + novos casos em `state.test.ts`; total 35 (`npm test`). `game_rules.md` seção 13.4 agora lembra de manter o espelho TS em sincronia com o SQL.
- **Files**: `src/lib/caderneta/winner.ts`, `src/lib/caderneta/state.ts`, `src/components/caderneta/{winner-banner,play-panel,end-screen,players-list,day-tools}.tsx`, `src/components/vote-timer-panel.tsx`, `docs/game_rules.md`.

### `<current>` — Caderneta do Mestre (modo de 1 celular) + termômetro fixo (commits `2db5bb3`…`6070ddf`)

- **Novo modo principal** na home: `/caderneta`. Um celular só, sem Supabase, sem sala/PIN/conta. Fluxo: montar (nomes + cenário) → entregar cartas (passa-o-celular; **segurar para ver**, ao soltar esconde; verso com `verse-card.jpeg`; tela "Entregue ao mestre" no fim) → painel do mestre (Noite N: ordem de despertar de `NIGHT_STEPS`/`stepIsAvailable`, com os nomes de quem tem cada papel; Dia N: `VoteTimerPanel` + strikes locais 0–3 com confirmação de eliminação; lista de jogadores com vivo/morto, etiquetas, nota e "Trocar papel") → tela final com os papéis. O app **não resolve a noite** (caderneta inteligente: o mestre registra o que aconteceu); o vencedor pela contagem dos vivos foi adicionado depois (ver a entrada "vencedor pela contagem dos vivos" abaixo). O nome do modo na UI é "Caderneta do Mestre". "Criar Sala"/"Entrar" (online) continuam, como seção secundária "Jogar online".
- **Estado**: `src/lib/caderneta/state.ts` (TS puro: reducer, `drawRoles` Fisher-Yates com `rng` injetável, seletores, `sanitizeState`) + `src/hooks/use-caderneta.ts` (persistência em `lobinho:caderneta:v1`, hidratação após montar, estado corrompido/de outra versão é descartado; **o armazenamento passou de `localStorage` para `sessionStorage`**, ver a entrada "quando reseta" acima).
- **Termômetro fixo**: a barra Equilibrado/Vantagem da Aldeia/Vantagem dos Lobos agora é `sticky` no topo durante a rolagem (fundo opaco `bg-midnight`, respeita `safe-area-inset-top`). Para valer nos dois modos, a UI de escolher cartas saiu do `ScenarioBuilder` para `src/components/scenario-card-picker.tsx` (sem Supabase); o `ScenarioBuilder` manteve a parte online (modo de revelação, Variante Fantasma, `start_game`) sem mudança de lógica. Contagens do cenário em `src/hooks/use-scenario-counts.ts` (mesma chave `lobinho_last_scenario`, agora lida após montar); contas puras em `src/lib/scenario.ts`; `DRUNK_ALLOWED` foi para `src/lib/cards.ts`.
- **Testes**: primeiro runner do repo — `npm test` (`node --test`, Node 24 roda `.ts` direto, sem dependência). `tsconfig.json` ganhou `allowImportingTsExtensions` porque os módulos puros usam imports relativos `.ts`. Cobertura (18 testes): `src/lib/scenario.test.ts`, `src/lib/caderneta/state.test.ts`.
- **Verificado no navegador** (build de produção): termômetro fixo na rolagem, nome duplicado recusado, sorteio, segurar para ver (oculta ao soltar; "Próximo" só depois de ver), ordem da noite 1 vs 2 (Bruxa só na 2), 3º strike → confirmar eliminação, recarregar no meio da partida mantém tudo, encerrar e nova partida. O servidor `next dev` entrou em loop de reload por HMR neste ambiente (OneDrive); isso não é do código, mas vale testar em `build` + `start`.
- **Sem banco**: nenhuma migração; `game_rules.md` não muda.
- **Files**: `src/app/caderneta/page.tsx`, `src/app/page.tsx`, `src/components/caderneta/*`, `src/components/scenario-card-picker.tsx`, `src/components/scenario-builder.tsx`, `src/hooks/use-caderneta.ts`, `src/hooks/use-scenario-counts.ts`, `src/lib/caderneta/state.ts`, `src/lib/scenario.ts`, `src/lib/cards.ts`, `tsconfig.json`, `package.json`, `docs/superpowers/{specs,plans}/`.

### `<current>` — Role groups, player privileges, shared target hook (architecture review, candidates 2, 6, 7)

- **Role groups in the database** (`supabase/functions/role_groups.sql`): `pack_roles()` (wake with the wolves / vote / seen as wolf) and `wolf_team_roles()` (wolf team for win conditions). `compute_winner`, `resolve_night`, `execute_night_action`, `get_werewolf_teammates`, `get_wolf_consensus`, `get_wolves_for_sorceress` and `upsert_consensus_vote` call them instead of repeating literal lists. **A new wolf role = edit these two functions (+ `WOLF_ROLES` in `src/lib/night-steps.ts` + `players_role_check`).** The four consensus/teammates functions were dumped into `supabase/functions/` for this.
- **Security fix** (`20260721250000_role_groups_and_player_privileges.sql`): the policy `players_update_own` let any player UPDATE any column of their own row from the browser (own `role`, `is_alive`, …). `UPDATE` on `players` is now revoked for `anon`/`authenticated` except `has_viewed_card` and `viewed_card_at` (the only client write). All functions that change players are `SECURITY DEFINER` and keep working. `game_state` already restricts UPDATE to the host by RLS, so candidate 7 (host-only RPCs) was not needed.
- **`useTargets(roomId, {selfId, excludePoxed})`** (`src/hooks/use-targets.ts`): the one definition of "valid target" (alive, not host, not you, optionally not the poxed player). Marksman, Hunter-retaliate, Chupacu, Huntress and the generic `TargetActionPanel` use it; ~100 lines removed. Sorceress/Seer-style panels with their own result screens were left alone.
- **Tests**: both SQL test scripts pass; their fixtures now pick a free room PIN (a random 4-digit PIN could collide with a real room).

### `<current>` — Night steps registry (architecture review, candidate 3)

- **`src/lib/night-steps.ts`**: one `NIGHT_STEPS` table (array order = wake order) with id, roles, button/label text, which night it happens (`first` / `third` / `not_first` / `any`) and the `night_actions` types that finish it. `WAKE_ORDER`, `STEP_TO_ACTION_TYPES`, `NIGHT_ROLE_LABELS`, the role list queried for `availableNightRoles`, the host wake buttons (now in wake order) and `nextStepToWake()` all derive from it; the two identical "who wakes next" lambdas in `game/[id]/page.tsx` are gone. `WOLF_ROLES` lives here too.
- **Adding a night role now means**: one entry in `NIGHT_STEPS`, its player panel block in `renderNightPanel`, and its SQL. `page.tsx` shrank by ~90 lines.
- **Not yet moved** (next step if wanted): the per-role panel blocks in `renderNightPanel` (they differ in props) and the SQL wolf-role lists (candidate 2).

### `<current>` — Win conditions in one function (architecture review, candidate 4)

- **`compute_winner(room)`** (`supabase/functions/compute_winner.sql`): pure function holding the whole priority table (lone wolf / Chupacu last alive, soulmates, cult, tanner, no-wolves branch, wolf parity). `check_game_over` (RPC use, returns `{game_over, winner, display}`) and `trg_check_game_over` (trigger on `players.is_alive`) are now thin wrappers that only record the result — the duplicated logic is gone, so a new role touches one list.
- **Tests**: `supabase/tests/win_conditions.sql` (12 checks, rollback-only). Both test scripts passed after the change. Migration: `20260721240000_win_conditions.sql`.

### `<current>` — Death module (architecture review, candidate 1) + repairs

- **New module `kill_players(room, ids, causes)`** (`supabase/functions/kill_players.sql`): the one place where "players die". Kills the whole list in one UPDATE (simultaneous deaths), reports chain deaths (soulmate / Dire Wolf companion / Virginia partner — still produced by the `AFTER UPDATE OF is_alive` triggers) by diffing who was alive before/after, and applies the post-effects once: Hunter pending, Prince→Squire promotion (after all simultaneous deaths settle), Doppelgänger role copy. Returns `{deaths:[{id,name,role,cause}], hunter_pending, hunter_id}`. Victims are identified by **id** (no more name matching).
- **Callers rewritten on top of it**: `resolve_night` (decides who dies — protections, Cursed, Alpha infection, Tough Guy deferral, Ghost card — then ONE `kill_players` call), `host_execute_accused` (lynch announces chain deaths via `last_vote_result.extra_deaths`; UI shows "X também morreu"), `marksman_shoot`, `hunter_retaliate`, `insta_kill` (now get Squire promotion / Doppelgänger / chain reporting; day shots still do not trigger Hunter retaliation — known gap).
- **Bugs fixed**: (1) a dead Diseased made `resolve_night` drop EVERY night action; now only the wolves' attack is skipped. (2) `last_event` never carried `infected_id` / `cursed_converted_id`, so the Alpha-bite and Cursed banners never showed; now written. (3) frenzy flag is cleared BEFORE deaths so a Wolf Cub dying that night keeps frenzy for the next one. (4) duplicate guard blocks in marksman/hunter/execute removed.
- **Production repair** (`20260721230000_fix_players_role_check.sql`): the anchor-patched `players_role_check` had wrapped every role added after `doppelganger` into a single `ROW(...)` element, so the database rejected all new roles (chupacabra … ghost). Recreated with an explicit list. Found by the new test.
- **Repo now holds the function sources**: `supabase/functions/*.sql` = current definitions of the death/win/night functions (dumped from production, then edited). `supabase/tests/death_module.sql` = rollback-only test script (12 checks: chain deaths, Hunter, Prince/Squire, Doppelgänger, wolves, Bodyguard, Diseased skip, Tough Guy). Run it in the SQL Editor after any change to these functions; expected result: `TODOS OS TESTES PASSARAM (rollback intencional)`.
- **Migrations**: `20260721220000_death_module.sql`, `20260721230000_fix_players_role_check.sql`.

### `<current>` — Ghost (card + variant)

- **Card `ghost`** (village, +2): programmed to die on night 1 (`resolve_night`, turn 1, cause hidden). **Variant** (`rooms.ghost_enabled`, checkbox "Variante Fantasma" in ScenarioBuilder, ignored when a ghost card is in the scenario): the FIRST player to die becomes the Ghost and keeps their team.
- `trg_ghost_assign` sets `game_state.ghost_id` (card holder, or first death for the variant) and clears old `ghost_letters`. `get_ghost_state` (polled every 5s by `GhostLetters`) returns letters (only while a ghost exists, so rematches don't leak old letters), `am_ghost`, `can_write` (phase `day`, one letter per `turn_index`) and `view` with every player's role (card AND variant ghost; patched by `20260721210000`). `ghost_write_letter` validates one A-Z letter.
- **UI**: `ghost-letters.tsx` — top pill "👻 A B C" for everyone (host, players, dead screen); bottom sheet for the Ghost with the role list (card) and the letter box. The "no names/initials" rule is not enforced by code.
- **Files**: `20260721200000_ghost.sql`, `ghost-letters.tsx`, `cards.ts`, `scenario-builder.tsx`, `page.tsx`.

### `<current>` — New role: Virginia Wolf

- `virginia_wolf` (wolf, -2): wakes with wolves (all wolf lists patched, like Dire Wolf) and has a night-1 wake step `virginia_wolf` to pick a partner (`virginia_partner`, `TargetActionPanel`). Mirror of the Dire Wolf: `trg_virginia_wolf_partner` kills the partner when she dies; a night death of hers announces the partner in the morning (`resolve_night`, cause `companheiro`). Partner deaths by daytime lynch are not announced. No win-condition changes.
- **Files**: `20260721190000_virginia_wolf.sql`, `cards.ts`, `page.tsx`, `host-action-log.tsx`.

### `<current>` — Drunk redesigned (hidden reserve role)

- **Model**: `rooms.drunk_hidden_role` is the Drunk's secret real role, set when the host starts the game (ScenarioBuilder shows a dropdown when Drunk count > 0: a chosen role or "🎲 Sortear" from `DRUNK_ALLOWED` = roles without night 1-2 actions, per the official recommendation). It is a reserve card (not a player).
- **Night 3**: host button "🍺 Acordar Bêbado" (`drunk` is first in `WAKE_ORDER`, only `turnIndex === 3`); the Drunk taps "Revelar meu papel" → RPC `drunk_sober_up` sets `players.role` to the hidden role and shows it. The ex-Drunk acts normally later that night (a wolf joins the `wolves` step; `availableNightRoles` now also refetches on `night_step`).
- **Seer / Aura Seer / Sorceress**: `execute_night_action` resolves a `drunk` target to `drunk_hidden_role` before checking.
- **Removed**: host-picks-role flow (`host_reveal_drunk`, `drunk-reveal-panel.tsx`).
- **Files**: `20260721180000_drunk_hidden_role.sql`, `drunk-sober-panel.tsx`, `scenario-builder.tsx`, `page.tsx`.

### `<current>` — Dire Wolf announced + Old Witch immunity rules

- **Dire Wolf**: companion-linked death during the night is appended to `resolve_night` victims (shows in the morning like any death). Daytime (lynch) companion deaths are NOT announced.
- **Old Witch**: poxed player cannot be accused (tribunal accuse list filters `poxed_id`), is rejected by `host_execute_accused`, and cannot be targeted by Marksman/Hunter (panels filter + RPC guards in `marksman_shoot`/`hunter_retaliate`). Cannot pox the same player on consecutive nights (`execute_night_action`; self-target already blocked).
- **Files**: `20260721170000_dire_wolf_announce_pox_rules.sql`, `tribunal-panel.tsx`, `marksman-panel.tsx`, `hunter-retaliate-panel.tsx`.

### `<current>` — New roles: Apprentice Seer, Dire Wolf, Old Witch, Drunk

- **Apprentice Seer** `apprentice_seer` (village, +4): DB trigger `trg_apprentice_seer` — when a `seer` dies (any cause) the alive apprentice becomes `seer`.
- **Dire Wolf (Lobo Aproveitador)** `dire_wolf` (wolf, -4): joins every wolf list (all functions containing `'wolf_cub', 'alpha_wolf'` were patched: win checks, wolf consensus, teammates, werewolf_kill role check, Chupacu kill list, Sorceress/Minion view). Night 1 wake step `dire_wolf` picks a companion (`dire_wolf_companion`, `TargetActionPanel`); `trg_dire_wolf_companion` kills him when the companion dies (marker in `night_actions`, wiped on reset). Companion-linked death is not listed in the morning announcement.
- **Old Witch (Bruxa Velha)** `old_witch` (village, +3): each night `old_witch_pox`; `resolve_night` copies the target to `game_state.poxed_id`. Day: banner "X está com varíola…", the poxed player cannot vote (`TribunalVoting isAlive` false). Host should not accuse the poxed player (not enforced). Not protected from night attacks; Marksman/Hunter immunity not enforced.
- **Drunk (Bêbado)** `drunk` (village, +4): plays as Villager; from night 3 the host sees `DrunkRevealPanel` (role dropdown + button) → RPC `host_reveal_drunk` changes his role; player sees a banner with the real role. `availableNightRoles` refetches per turn, so a wake button for the revealed role appears from the next night.
- **DB**: `20260721160000_apprentice_direwolf_oldwitch_drunk.sql`.
- **Files**: migration, `cards.ts`, `target-action-panel.tsx`, `drunk-reveal-panel.tsx`, `use-room.ts`, `page.tsx`, `host-action-log.tsx`.

### `<current>` — New roles: Tough Guy + Martyr

- **Tough Guy (Cara Durão)** `tough_guy` (village, +3): a wolf attack does not kill him that night (no victim announced); `resolve_night` inserts a `night_actions` marker (`tough_guy_doomed`, turn N) and he dies in the resolve of any LATER night (cause shown as wolves/hidden). Not marked if saved by Witch/Bodyguard/Priest blessing (blessing is consumed). Frenzy 2nd target and Alpha infection of a Tough Guy are not handled (he'd die normally / be unaffected). Marker lives in `night_actions`, so it is wiped on game reset.
- **Martyr (Mártir)** `martyr` (village, +3): official rule. In day step `reveal` the alive Martyr (not the accused) sees "Morrer no lugar do acusado" → RPC `martyr_volunteer` sets `game_state.martyr_id`; everyone sees "X se ofereceu...". `host_execute_accused` swaps the accused for the Martyr (then clears `martyr_id`); absolving leaves it set until the next accusation (`handleAccuse` clears it). Prince/Cursed immunities apply to the original accused only if no Martyr.
- **DB** (`20260721150000_tough_guy_martyr.sql`): `game_state.martyr_id`, constraints (`tough_guy`, `martyr`, `tough_guy_doomed`), `martyr_volunteer`, patches to `host_execute_accused` and `resolve_night`. `resolve_day_vote` (deprecated flow) NOT patched.
- **Files**: migration, `cards.ts`, `martyr-panel.tsx`, `use-room.ts`, `tribunal-panel.tsx`, `page.tsx`, `host-action-log.tsx`.

### `<current>` — Witch panel clarity + no cause for Chupacu/Huntress deaths

- **Death cause**: removed host-visible causes `chupacabra`/`cacadora` from `DayAnnouncement` — those deaths show only as dead; the moderator decides whether to say the cause aloud.
- **Witch panel**: when only one potion is left it shows "Poção da vida/morte já utilizada. Apenas a poção da morte/vida sobrando."; when both are spent a single screen: "Todas as poções já foram usadas. Pode voltar a dormir ao comando do mestre." (also reached right after spending the second potion). If death potion was already used and she declines to save, the step just finishes.
- **Files**: `src/components/witch-panel.tsx`, `src/components/day-announcement.tsx`, `docs/architecture.md`.

### `<current>` — New roles: Minion + Huntress; Chupacu rules corrected

- **Chupacu corrected** (per official ruling): +4 pts (was -4). Bodyguard protects his target; Witch `witch_save` also saves his victim (global flag — limitation: the Witch panel only shows the wolf victim); Priest does NOT protect.
- **Minion (Lacaio)** `minion` (wolf, -6): night 1 only, a wake step shows him the wolves (reuses `get_wolves_for_sorceress`, now also allowed for `minion`) via `minion-panel.tsx`; wolves don't know him. Counted as wolf team in `check_game_over`/`trg_check_game_over` (like sorceress). Seer sees him as Villager. Dealt as a normal card (official alternate rule) — the "wolves pick the Minion" variant is not implemented.
- **Huntress (Caçadora)** `huntress` (village, +3): one-shot night kill (`huntress_kill`, sets `has_used_power`), `resolve_night` step 3c; Bodyguard protects, Priest does not; hunter/prince flags handled; cause `cacadora`. Panel has "Não usar agora" (keeps the shot). Wake button hidden once used.
- **DB** (`20260721140000_minion_huntress_chupa_protection.sql`, applied via SQL Editor): constraints, win-condition lists, `execute_night_action`, `resolve_night`, `get_wolves_for_sorceress`.
- **Files**: migration, `cards.ts`, `minion-panel.tsx`, `huntress-panel.tsx`, `page.tsx` (WAKE_ORDER, buttons, panels, availability), `day-announcement.tsx`, `host-action-log.tsx`.
- **Not done**: Tough Guy (deferred death needs a new state across nights).

### `<current>` — New role: Chupacabra (Chupacu)

- **Role** `chupacabra` (independent, -4 pts): each night picks a player; dies only if `werewolf`/`wolf_cub`/`alpha_wolf`/`lone_wolf` (sorceress is not a werewolf), or ANY player if no wolves were alive at night start. No feedback to the Chupacu. Wins as last alive, or 1v1 once no team wolves remain (mirrors Lone Wolf). Villagers/wolves win checks are blocked while he lives with >2 alive and no wolves. Not blockable by Bodyguard/Priest/Witch (simplification).
- **DB** (`20260721130000_chupacabra.sql`, applied via SQL Editor): constraints (`players_role_check`, `night_actions_action_type_check` + `chupacabra_kill`, `rooms_status_check` + `finished_chupacabra_win`); `execute_night_action` branch; `resolve_night` step 3b (hunter/prince flags, soulmate chain handled by existing loop); `check_game_over`/`trg_check_game_over` priority 0b + village-win guard; `host_end_game` handles `chupacabra_win`. Functions were patched in place by anchor-replace on `pg_get_functiondef`.
- **Frontend**: `cards.ts` (catalog/style/labels), `chupacabra-panel.tsx`, `page.tsx` (WAKE_ORDER after sorceress, host button, player panel, game-over screen), `day-announcement.tsx` (cause text), `host-action-log.tsx` label.
- **Files**: above + `docs/architecture.md`.

### `<current>` — Sorceress sees wolves + host match history accordion with votes

- **Sorceress sees wolves**: new RPC `get_wolves_for_sorceress(p_room_id)` (SECURITY DEFINER, only callable by the room's sorceress) returns wolf-team players (`werewolf`, `wolf_cub`, `alpha_wolf`, `lone_wolf`) with `is_alive`. `SorceressPanel` shows them in a "Os lobos" box. Wolves still do NOT see her (`get_werewolf_teammates` untouched).
- **Host history**: `HostActionLog` is now "Histórico da Partida" — one `<details>` accordion per round (collapsed), containing night actions plus the tribunal vote tally (Sim/Não with voter names, from `votes` table). Polls every 5s besides Realtime.
- **Files**: `supabase/migrations/20260721120000_sorceress_sees_wolves.sql`, `src/components/sorceress-panel.tsx`, `src/components/host-action-log.tsx`, `docs/architecture.md`.

### `<current>` — New logo + favicon set applied

- **Feature**: Replaced the generated "L" PNG icons with a full favicon/logo set dropped into `public/` (real-favicon-generator output): `logo.png` (2000×2000), `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (180×180), `android-chrome-192x192.png`, `android-chrome-512x512.png`. Old icons (`icon-*.png/svg`, `icon-maskable-*.png`) and unused default SVGs (file/globe/next/vercel/window) removed.
- **Home screen**: landing-page mark swapped to `/logo.png` (was `/icon-192x192.png`).
- **Metadata** (`src/app/layout.tsx`): `icons.icon` now points to `favicon.ico` + `favicon-16/32` + `android-chrome-192/512`; `icons.apple` points to `apple-touch-icon.png`. Old `src/app/favicon.ico` removed so Next.js serves the new `public/favicon.ico`.
- **Manifests**: `public/manifest.json` and `public/site.webmanifest` both now reference the new android-chrome PNGs with `purpose: "any maskable"` (maskable/any variants no longer exist separately).
- **No gameplay impact**: pure branding/asset change; no DB/migration involved.
- **Files**: `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/favicon.ico` (rm), `public/` (new logo/favicons, `manifest.json`, `site.webmanifest`), `docs/architecture.md`.

### `<current>` — Brand identity rollout (v1.0)

- **Guidelines**: `docs/brand-guidelines.md` created as single source of truth — concept/positioning, logo system (geometric "L" in Blood Red `#DC2626` on Midnight `#0A0A0A` rounded square), full color palette with WCAG AA contrast numbers, type scale (Geist UI + Bebas Neue display), voice (Sinistro/Direto/Divertido/Claro), tone-by-context table, forbidden terms, AI image-gen prompt pack, component specs.
- **Tokens**: `assets/design-tokens.json` + `assets/design-tokens.css` authored manually (the `sync-brand-to-tokens.cjs` script references `.claude/skills/design-system/scripts/generate-tokens.cjs` which does not exist in this repo). Registered in `globals.css` `@theme` as Tailwind utilities: `primary`, `primary-hover`, `primary-active`, `primary-light`, `midnight`, `surface`, `surface-raised`, `moon-silver`, `accent`, `accent-light`, plus `--font-display` (Bebas Neue).
- **Logo**: deleted `branding/` directory (old 6 SVG variants, showcase, prompts). Rewrote `public/icon-192x192.svg` and `public/icon-512x512.svg` as geometric "L" paths (no system-font `<text>` dependency) and regenerated all 4 PNGs (`icon-*` + `icon-maskable-*`) via System.Drawing with exact pixel math matching the SVGs; maskable versions use full-bleed Midnight bg with the mark at 62% centered (safe-zone compliant).
- **App application**: home screen now shows the mark (`/icon-192x192.png`) + "LOBINHO" wordmark in Bebas Neue `tracking-[0.18em]`; buttons migrated to `bg-primary`/`hover:bg-primary-hover`/`active:bg-primary-active` tokens. Display font applied to: game phase header, card-reveal header, PIN display in lobby, day-announcement victim names + "Ninguém morreu", win/lose screen, accused-name banners (host panel + player view), flip-card role name, tribunal countdown timer. `layout.tsx` loads Bebas Neue via `next/font/google` and exposes `--font-bebas-neue`.
- **Microcopy audit**: tribunal, timers, lobby, and game-phase copy already conform to the brand voice — only typographic treatment changed. `manifest.json`/`themeColor` already `#0A0A0A` (Midnight) — no change needed.
- **Not changed by design**: `ROLE_STYLE` palette in `src/lib/cards.ts` (role chips keep their own 100/700/300 color families, they do NOT change with the brand theme); Pix button in `support-footer.tsx` keeps yellow (payment-trust convention in Brazil).
- **Verification**: `npm ci` was required to fix the OneDrive Files-On-Demand issue — `node_modules`, `.env.local` and `.next/cache` files were online-only placeholders the cloud provider could not hydrate (reads returned `UNKNOWN`/`ENOENT`), which made `next dev`/`next build` silently no-op. `npm ci` rewrote `node_modules` as real local files. `next build --webpack` then compiled successfully (webpack + TypeScript both passed); local build only fails at the `_not-found` prerender step because `.env.local` is still an unreadable placeholder (Supabase URL/key missing) — production is unaffected (env comes from the Vercel dashboard). `npm run lint` now runs: 186 problems (45 errors / 141 warnings) all pre-existing in files NOT touched by the brand work. `sharp` was unavailable for PNG rasterization (install script blocked by npm allow-scripts) — icons were generated via System.Drawing in PowerShell instead.
- **Note**: `npm approve-scripts` still pending for `sharp`/`unrs-resolver` postinstall (only relevant if image optimization / ESLint resolver scripts are needed later).
- **Files**: `docs/brand-guidelines.md`, `assets/design-tokens.json`, `assets/design-tokens.css`, `public/icon-{192,512}x{192,512}.{svg,png}`, `public/icon-maskable-*.png` (regenerated), `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/lobby/[id]/page.tsx`, `src/app/game/[id]/page.tsx`, `src/components/flip-card.tsx`, `src/components/day-announcement.tsx`, `src/components/vote-timer-panel.tsx`, `src/components/tribunal-panel.tsx`, `docs/architecture.md`.
- **Status**: NOT committed — user reviews locally first, then approves commit/push.

### `<current>` — Card back art: bigger card + long-press context menu disabled

- **Feature**: `FlipCard` increased from `w-56 h-80` (224×320) to `w-64 aspect-[7/10]` (256px wide, keeps 7:10 ratio) so the `verse-card.jpeg` back art renders larger for better visibility. `sizes` updated `224px` → `256px`.
- **Fix**: mobile long-press context menu on the card image ("copiar link / compartilhar / salvar imagem") disabled via `draggable={false}`, `onContextMenu={(e) => e.preventDefault()}`, and classes `pointer-events-none select-none [-webkit-touch-callout:none]` (blocks iOS Safari callout). Flip still works because pointer handlers live on the parent `motion.div`.
- **No gameplay impact**: pure visual/UX change; no DB/migration involved.
- **Files**: `src/components/flip-card.tsx`, `docs/architecture.md`.

### `<current>` — Card back art: replaced CSS gradient with `verse-card.jpeg`

- **Feature**: The card back in the reveal phase (`FlipCard`) was a CSS gradient with a "?" box and "Lobinho" text. Replaced it with the cover art `public/verse-card.jpeg` (1163×1600) using `next/image` (`fill`, `sizes="224px"`, `object-cover`). Wrapper keeps `overflow-hidden rounded-2xl` for clipped corners; `backfaceVisibility: 'hidden'` preserved. "?" badge and "Lobinho" text fully removed.
- **No gameplay impact**: pure visual change; no DB/migration involved.
- **Files**: `src/components/flip-card.tsx`, `docs/architecture.md`.

### `<current>` — Fix: frenzy consensus auto-selected with 1 vote (root cause: get_werewolf_teammates excludes caller)

- **Root cause (confirmed)**: `get_werewolf_teammates` RPC returns OTHER wolves EXCLUDING the current player. `wolves` array = only teammates, not including the caller. So `aliveWolves.length = 1` when there are actually 2 alive wolves (1 caller + 1 other). `expectedVoters = aliveWolves.length = 1`, meaning 1 vote = instant consensus. The same bug affected normal mode (single wolf direct confirm shown instead of consensus panel when 2 wolves alive).
- **Frontend fix** (`werewolf-panel.tsx`): `totalAliveWolves = aliveWolves.length + 1` (adds current player who is always a wolf in this component). `expectedVoters` uses `totalAliveWolves`. All UI condition checks (`aliveWolves.length > 1`) changed to `totalAliveWolves >= 2` for: consensus panel visibility, allies display, target label text ("Seu voto" vs "Escolha a vítima"), direct confirm button. Debug log updated to show both `totalAliveWolves` and `aliveWolvesFromRPC`.
- **DB fix** (`20260720160000`): `upsert_consensus_vote` now checks `is_alive = true` before allowing a vote (defense in depth — dead wolves cannot insert votes).
- **Files**: `src/components/werewolf-panel.tsx`, `supabase/migrations/20260720160000_fix_consensus_expected_voters_rpc.sql`, `docs/architecture.md`.

### `<current>` — Fix: stale consensus_votes leaking between frenzy nights (comprehensive)

- **Root cause (confirmed)**: `trg_reset_game` did NOT delete `consensus_votes` or reset `rooms.wolves_frenzy`. Old votes from a previous game with matching `turn_index` leaked into the next game, making `computeConsensus()` return true instantly on mount. Additionally, `get_wolf_consensus` did not filter by `is_alive`, so dead wolves' votes inflated the count.
- **DB fix** (`20260720143500`): One-time `DELETE FROM consensus_votes` to clear all stale data. `get_wolf_consensus` now filters `AND vp.is_alive = true`. `trg_reset_game` now cleans `consensus_votes` and resets `rooms.wolves_frenzy = false` on lobby return. Improved trigger fires on `INSERT OR UPDATE` of `game_state`.
- **Frontend fix** (`werewolf-panel.tsx`): New `wolvesLoaded` state — `computeConsensus` returns `false` until wolves are fetched (prevents `expectedVoters = 0` race). Header in frenzy phase 1 corrected from "Escolha o 2º alvo" to "Escolha o 1º alvo". `wolvesLoaded` resets on `wolvesFrenzy` toggle.
- **Files**: `supabase/migrations/20260720143500_fix_consensus_alive_filter_cleanup.sql`, `src/components/werewolf-panel.tsx`, `docs/architecture.md`.

### `<current>` — Fix: stale consensus_votes leaking between frenzy nights

- **Root cause**: `resolve_night` does NOT increment `turn_index` (it preserves the current value). The advance functions (`advance_to_night`, `advance_phase`) should increment it, but there was NO cleanup of `consensus_votes` between turns. If `turn_index` doesn't change (or has a race condition), old votes with `target_index=1` from a previous night leak into `get_wolf_consensus` and make `computeConsensus(1)` return immediate consensus in frenzy mode — the 1st target appears auto-selected.
- **DB fix** (`20260720133000_fix_stale_consensus_votes_leak.sql`): New trigger `trg_cleanup_consensus_on_night_start` on `game_state` — when `current_phase` changes to `night`, deletes ALL `consensus_votes` for that room. This ensures a clean slate every night regardless of `turn_index` behavior.
- **Frontend defense** — `werewolf-panel.tsx`: `consensusVotes` cleared and `frenzyPhase` reset to 1 when `wolvesFrenzy` toggles (frenzy on/off). Combined with existing `prevTurnRef` reset on `turnIndex` change, this provides 3 layers of protection: DB trigger, turn-based reset, and frenzy-toggle reset.
- **Files**: `supabase/migrations/20260720133000_fix_stale_consensus_votes_leak.sql`, `src/components/werewolf-panel.tsx`, `docs/architecture.md`.

### `<current>` — Frenzy consensus: explicit phase transition + state isolation
- **Bugfix: frenzy phase auto-jumping to phase 2** — `frenzyPhase` was derived from `computeConsensus(1)`. If stale votes with `target_index=1` existed from a previous turn (or wolves voted instantly), `frenzyConsensusTarget1` was truthy on mount and the UI skipped phase 1 entirely. Fixed by: (a) `frenzyPhase` is now explicit `useState<1 | 2>(1)`, (b) `prevTurnRef` resets `frenzyPhase` to 1 + clears `consensusVotes` + resets `hasActed` when `turnIndex` changes, (c) new render block between phase 1 consensus and phase 2: shows "✅ 1º alvo definido — consenso" + "🔥 Prosseguir ao 2º alvo" button. Wolves must explicitly click to advance to phase 2.
- **Frenzy locked target 1** — `frenzyLockedTarget1` only resolves when `frenzyPhase === 2`, preventing phase 2 consensus from being computed before the user confirms the transition. Confirm button uses `frenzyLockedTarget1` instead of raw `frenzyConsensusTarget1`.
- **Files**: `src/components/werewolf-panel.tsx`, `docs/architecture.md`.

### `<current>` — Fix: Realtime crash + Frenzy trigger race condition

- **Realtime crash fix** — Removed re-subscribe `setTimeout` logic from `useCurrentPlayer`, `useRoomPlayers`, and `useGameState`. When the WebSocket flaps, the old code tried to recreate channels, which threw `cannot add postgres_changes callbacks after subscribe()` and crashed the app via Error Boundary. Polling (2-5s) already serves as fallback — re-subscribe was redundant and buggy. Now logs `console.warn` and relies on polling.
- **Frenzy race condition fix** — When Wolf Cub dies *inside* `resolve_night` (witch poison or frenzy second kill), `trg_wolf_cub_death` sets `rooms.wolves_frenzy = true` mid-function, but the unconditional cleanup `UPDATE rooms SET wolves_frenzy = false` at the end immediately erases it. Next night sees `v_frenzy=false` and wolves only kill 1. Fixed by wrapping cleanup in `IF v_frenzy THEN` — only clears when frenzy was consumed this night (was true before deaths). New cub deaths during the function correctly persist for the next night.
- **Migration** (`20260720112500_fix_frenzy_conditional_cleanup.sql`): `resolve_night` recreated with conditional frenzy cleanup. Verified deployed.
- **Files**: `src/hooks/use-player.ts`, `src/hooks/use-room.ts`, `supabase/migrations/20260720112500_fix_frenzy_conditional_cleanup.sql`, `docs/architecture.md`.

### `<current>` — Wolf consensus inline votes + witch exhausted state + diseased/frenzy DB fix

- **Wolf panel: inline votes on target buttons** — Replaced separate "🗳️ Votos" panel with voter names shown inline on each target button (e.g. `(Você)`, `(Lobo1)`). Removed ~140 lines of old vote panel code. Uses `votesByTarget` Map to group consensus votes by target.
- **Witch panel: "Poções esgotadas" persistent state** — When both potions are used, witch panel now shows "Poções esgotadas — Aguarde a noite passar..." instead of auto-calling `onDone()`. Added `'exhausted'` step type. Witch sees this until host advances nightStep.
- **DB fix: `wolves_frenzy` leak on diseased skip** — `resolve_night` PASSO 0 did early RETURN when `diseased_skip_wolves=true` but did NOT clear `rooms.wolves_frenzy`. If Wolf Cub died before Diseased, frenzy persisted to next night, forcing wolves to pick 2 targets incorrectly. Added `UPDATE rooms SET wolves_frenzy = false WHERE id = p_room_id AND wolves_frenzy = true;` in diseased_skip block.
- **Migration** (`20260720111422_fix_diseased_skip_frenzy_leak.sql`): Recreated `resolve_night` with the one-line fix. Verified deployed function contains the fix.
- **Files**: `src/components/werewolf-panel.tsx`, `src/components/witch-panel.tsx`, `supabase/migrations/20260720111422_fix_diseased_skip_frenzy_leak.sql`, `docs/architecture.md`.

### `<current>` — Wolf consensus voting fix: dead wolves excluded from count
- **Fix: dead wolves counted in consensus UI** — `wolves.length` included dead wolves (from `get_werewolf_teammates`), so the consensus panel was shown even when only 1 wolf remained alive (because dead wolves inflated the count). Changed all UI conditions from `wolves.length` to `aliveWolves.length` (alive wolves only). This ensures:
  - When only 1 wolf is alive, the direct confirm button appears (no consensus needed).
  - When 2+ wolves are alive, the consensus panel shows with vote tracking.
  - Dead wolves no longer appear in the "Seus aliados" list (label updated to "Seus aliados (vivos)").
  - The frenzy section also uses `aliveWolves` for allies display.
- **Cleanup: dead code removed** — Removed ~100 lines of commented-out frenzy consensus analysis in `computeConsensus()` that never returned `hasConsensus: true` (frenzy uses its own UI path with `handleFrenzyConfirm`).
- **All wolf variants included** — `get_werewolf_teammates` returns `werewolf`, `wolf_cub`, `alpha_wolf`, `lone_wolf`. All participate in consensus voting per game rules 4.6 and 7.4. `sorceress` correctly excluded (does not wake with wolves).
- **Files**: `src/components/werewolf-panel.tsx`, `docs/architecture.md`.

### `<current>` — "Ajude o Dev" support footer (commit `10794b5`)
- **Support footer on home page** — New `SupportFooter` component added below the install button on the entry screen:
  - Dark theme card (`bg-neutral-900/60`, border `neutral-800`) consistent with app design.
  - 💛 **Pix link** — opens Nubank cobrar URL (`nubank.com.br/cobrar/33flp/...`) in new tab.
  - 📧 **Email link** — `mailto:` with subject "Sugestão Lobinho" to `gabriel.fernandeshw@gmail.com`.
  - Heart emoji header, "Ajude o Dev" label, short description text.
- **Files**: `src/components/support-footer.tsx` (new), `src/app/page.tsx`, `docs/architecture.md`.

### `<current>` — 5 Playtest Improvements (commit `9b94f56`)
- **Witch doesn't play on Night 1** — Added `turnIndex === 1` guards in 3 places in `page.tsx`:
  - `renderNightPanel()` witch block returns `sleepScreen()` on first night.
  - Both `nextRoleToWake` IIFEs skip witch when `turnIndex === 1`.
  - Host button filter hides witch button on first night.
  - Matches official Werewolf rules: Witch only acts from Night 2 onward.
- **Dead role buttons visible for host** — Removed `.eq('is_alive', true)` from `availableNightRoles` query. Host can now wake dead roles (for confusion/TPA). Dead players still see `sleepScreen()` via the `isAlive` check in `renderNightPanel()`.
- **Binary reveal mode "Apenas Time Vila"** — `getRevealedRoleText` in `reveal.ts` now returns `'Era da Vila'` / `'Não era da Vila'` instead of team-specific labels. `ScenarioBuilder` label updated to "👥 Apenas Time Vila". Removed unused `getRevealedRoleText` import from `scenario-explanation.tsx`.
- **Witch UX when potions already used** — `witch-panel.tsx` rewritten:
  - Both potions used → shows "Poções esgotadas" persistent message (does NOT auto-call `onDone()`; waits for host to advance nightStep).
  - Life potion used → skips save step, goes directly to poison.
  - Death potion used → shows save step, then auto-skips poison.
  - Neither used → normal flow.
  - Added `loaded` state to prevent premature rendering.
- **Wolf consensus voting** — New DB table + RPCs + complete `werewolf-panel.tsx` rewrite:
  - New table `consensus_votes` (PK: room_id + turn_index + voter_id) with RLS.
  - New RPC `upsert_consensus_vote(room_id, target_id)` — SECURITY DEFINER.
  - New RPC `get_wolf_consensus(room_id)` — SECURITY DEFINER, returns voter/target names.
  - Realtime subscription on `consensus_votes` for live vote updates.
  - Confirm button only enables when ALL alive wolves voted for the same target.
  - Frenzy mode unchanged (direct target selection, no consensus — per-wolf).
  - Single wolf mode: direct confirm after voting.
- **Database** (migration `20260719220000_consensus_votes.sql`, applied via CLI, file deleted):
  - `consensus_votes` table with RLS policy `players_can_read_consensus_votes`.
  - New RPCs: `upsert_consensus_vote`, `get_wolf_consensus`.
- **Files**: `src/app/game/[id]/page.tsx`, `src/lib/reveal.ts`, `src/components/scenario-builder.tsx`, `src/components/scenario-explanation.tsx`, `src/components/witch-panel.tsx`, `src/components/werewolf-panel.tsx`, `docs/architecture.md`.

### `<current>` — Night button pulse animation (commit `386b45b`)
- **Pulse animation on night controls** — Host's night buttons now pulse with `animate-pulse` to guide the sequence:
  - When `nightStep === 'sleeping'` and there's a `nextRoleToWake`, the button for that role pulses (e.g., "🐺 Acordar Lobos").
  - When `nightStep !== 'sleeping'` (a role is active), the "😴 Todos Dormindo" button pulses, prompting the host to return to sleeping state.
  - `nextRoleToWake` computation extracted from IIFE into accessible scope for both text display and button styling.
- **Scenario explanation count display** — Role count now always appears next to the name as `Name (N)` (e.g., "Lobisomem (2)", "Seer (1)") instead of the conditional `×N` badge.
- **Files**: `src/app/game/[id]/page.tsx`, `src/components/scenario-explanation.tsx`, `docs/architecture.md`.

### `<current>` — Crash prevention + scenario explanation RLS fix (commit `97d79fd`)
- **Fix: Scenario Explanation vazia para jogadores** — RLS impedia jogadores não-host de lerem a coluna `role` na tabela `players`. Query direta `from('players').select('id, role, is_host')` retornava `role = null` para não-hosts, causando "Nenhum papel encontrado". Solução: nova RPC `get_scenario_composition(p_room_id)` (`SECURITY DEFINER`) retorna `{role_id, player_count}` agregado (sem expor quem tem qual papel). `ScenarioExplanation` agora usa a RPC em vez de query direta.
- **Fix: Vercel crash "This page couldn't load"** — Múltiplas causas de unhandled promise rejection:
  - `error.tsx` + `global-error.tsx` criados (error boundaries) — erros agora são contidos e mostram fallback "Algo deu errado".
  - 4 polling useEffects no `page.tsx` (night roles, winner players, vote count, night actions) envoltos em try/catch.
  - 15+ componentes (seer-panel, witch-panel, bodyguard-panel, aura-seer-panel, priest-panel, doppelganger-panel, hunter-retaliate-panel, marksman-panel, sorceress-panel, tribunal-panel, tribunal-reveal, tribunal-voting, cupid-panel, cult-leader-panel, mason-panel) convertidos de `.then()` sem tratamento para async IIFE com try/catch.
  - `setResolvedActions`/`setActedRoles` movidos do corpo do render para `useEffect` (causavam setState durante render).
  - `sorceress-panel`: `supabase` removido das deps do useEffect (causava re-renders infinitos).
  - `useCurrentPlayer`: `.catch()` adicionado no `.then()` do `load()`.
- **Database** (migration via CLI, arquivo deletado):
  - Nova RPC `get_scenario_composition(p_room_id UUID)` — `SECURITY DEFINER`, retorna composição do cenário (roles + contagem) sem expor atribuições individuais.
- **Files**: `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/game/[id]/page.tsx`, `src/components/scenario-explanation.tsx`, `src/components/seer-panel.tsx`, `src/components/witch-panel.tsx`, `src/components/bodyguard-panel.tsx`, `src/components/aura-seer-panel.tsx`, `src/components/priest-panel.tsx`, `src/components/doppelganger-panel.tsx`, `src/components/hunter-retaliate-panel.tsx`, `src/components/marksman-panel.tsx`, `src/components/sorceress-panel.tsx`, `src/components/tribunal-panel.tsx`, `src/components/tribunal-reveal.tsx`, `src/components/tribunal-voting.tsx`, `src/components/cupid-panel.tsx`, `src/components/cult-leader-panel.tsx`, `src/components/mason-panel.tsx`, `src/hooks/use-player.ts`, `docs/architecture.md`.

### `<current>` — Critical audit fixes: host visibility, rule corrections, constraint fix, collapsible strikes
- **Fix: host aparecia na lista de jogadores** — `start_game` agora seta `role = 'moderator'` no host. `HostRolePanel` filtra por `is_host` em vez de `role !== 'moderator'`. `fetch_roles_for_host` agora retorna `is_host` no JSON.
- **Fix: constraint `game_state_current_phase_check`** — Adicionado `'scenario_reveal'` à constraint CHECK (antes era `card_reveal, night, day, vote, ended`). Sem isso, `start_game` falhava com erro de constraint.
- **Fix: botão avançar para host na scenario_reveal** — Dashboard do host agora renderiza `ScenarioExplanation` com botões "Iniciar Jogo" e "Voltar ao Lobby" quando `phase = 'scenario_reveal'`. Antes, o host ficava sem ações nessa fase.
- **Fix: strikes expansível** — `StrikePanel` agora tem toggle ▼/▲ (colapsa por padrão), consistente com o "Painel do Mestre".
- **Fix: Cursed sobrevive ao linchamento** — `host_execute_accused` e `resolve_day_vote` agora convertem Cursed → werewolf **sem matar**. Avança direto para noite. Regra 5.6/7.3: "When LYNCHED: does NOT die, role changes to werewolf."
- **Fix: Prince imunidade one-shot** — Nova coluna `game_state.prince_revealed BOOLEAN DEFAULT false`. Na 1ª vez que Príncipe é linchado, revela identidade e sobrevive. Nas vezes seguintes, morre normalmente. Regra 5.4/7.3.
- **Fix: Squire só é promovido quando Prince MORRE** — Removida promoção do bloco de Prince (que sobrevive). Squire agora só é promovido quando Prince morre via soulmate. Regra 7.7.
- **Fix: Mayor voto x2 no backend** — `resolve_day_vote` agora faz `SUM(CASE WHEN role='mayor' THEN 2 ELSE 1)` em vez de `COUNT(*)`. Regra 5.3.
- **Fix: `availableNightRoles` filtra mortos** — Adicionado `.eq('is_alive', true)` na query. Botões de acordar papéis mortos não aparecem mais.
- **Fix: `resolvedActions` reset no turno** — Agora é resetado quando `turnIndex` muda, evitando botões desabilitados indevidamente.
- **Fix: Cursed banner usa `player.id`** — Evita falsos positivos com nomes duplicados.
- **Fix: Pacifist points** — Corrigido de `-1` para `+2` em `cards.ts` (conf. regra 7.3).
- **Fix: Sorceress cor** — Corrigido de roxo para vermelho em `ROLE_STYLE` (time wolf).
- **Fix: código duplicado removido** — Bloco morto de `scenario_reveal` para jogadores removido de `page.tsx`.
- **Database** (migrations via CLI, arquivos deletados):
  - `game_state_current_phase_check` inclui `scenario_reveal`.
  - `start_game` seta `role = 'moderator'` no host.
  - `fetch_roles_for_host` retorna `is_host`.
  - `game_state.prince_revealed BOOLEAN DEFAULT false`.
  - `host_execute_accused` e `resolve_day_vote` reescritos com Cursed survival, Prince one-shot, Squire-only-on-death, Mayor x2.
- **Files**: `src/app/game/[id]/page.tsx`, `src/components/host-role-panel.tsx`, `src/components/strike-panel.tsx`, `src/lib/cards.ts`, `docs/architecture.md`.

### `<current-1>` — QoL based on real testing: stale screens fix, custom timer, strikes, scenario explanation, PWA
- **Stale screens fix** — Supabase Realtime agora com `heartbeatIntervalMs: 10000` (padrão era 30s) e `re-subscribe` automático em `useGameState`/`useCurrentPlayer`/`useRoomPlayers`. `useRoomPlayers` agora tem Realtime no `players` (mortes/role changes em tempo real). Polling do `useGameState` reduzido de 5s→2s. `useCurrentPlayer` 10s→5s. Reconnect silencioso após 3s em caso de `CHANNEL_ERROR`/`TIMED_OUT`/`CLOSED`.
- **Free-form debate time** — `HostTimerControls` agora tem `<input type="number">` (0.5–30 min, decimais) substituindo os 5 botões de preset. `VoteTimerPanel` também aceita input (0.5–10 min).
- **Day timer persistente** — Timer do dia agora aparece em TODAS as sub-fases do dia (discussion, trial, voting, reveal) tanto para host quanto para jogadores. O host pode pausar/retomar manualmente — a transição entre fases não pausa o cronômetro.
- **Strike system (x/3 + insta-kill)** — Nova coluna `strikes INT` em `players` (CHECK 0..3). RPCs `add_strike`, `remove_strike`, `insta_kill` (host only). Componente `StrikePanel` no dashboard do host lista jogadores vivos com contador 0/3 → 3/3. Em 3/3, modal de confirmação ☠️ aparece. Após confirmação, `insta_kill` mata o jogador e dispara `check_game_over`. Strikes resetam em `back_to_lobby` via `trg_reset_game`.
- **Scenario explanation screen** — Nova fase `scenario_reveal` entre lobby e `card_reveal`. Componente `ScenarioExplanation` lista todos os papéis do cenário com nome (EN + PT), descrição, time, contagem ×N. Host vê botões "▶ Iniciar Jogo" (→ `card_reveal` via `advance_to_card_reveal`) e "↩ Voltar ao Lobby" (via `back_to_lobby_from_scenario`). Jogadores veem lista (read-only) e aguardam. `start_game` agora inicia em `scenario_reveal` em vez de `card_reveal`.
- **PWA icons melhorados** — Manifest agora referencia PNGs (192px/512px) além de SVGs, e versões maskable. `layout.tsx` agora inclui `appleWebApp.capable: true` e `apple-touch-icon` link via metadata `icons.apple`. `InstallButton` agora detecta iOS (Safari não dispara `beforeinstallprompt`) e mostra modal com instruções "Compartilhar → Adicionar à Tela de Início". Em modo standalone (já instalado), botão não aparece.
- **Database** (`20260719180639_strikes.sql`, `20260719190000_scenario_explanation.sql`, `20260719191000_start_game_scenario_reveal.sql`):
  - `players.strikes INT NOT NULL DEFAULT 0 CHECK (strikes BETWEEN 0 AND 3)`
  - New RPCs: `add_strike`, `remove_strike`, `insta_kill`, `advance_to_card_reveal`, `back_to_lobby_from_scenario`
  - Updated RPC: `start_game` agora cria `game_state` com `current_phase = 'scenario_reveal'`
  - Updated constraint: `night_actions_action_type_check` agora inclui `'insta_kill'`
  - `trg_reset_game` resetada para limpar `strikes` ao voltar para `waiting`
- **Files**: `src/lib/supabase/client.ts`, `src/hooks/use-room.ts`, `src/hooks/use-player.ts`, `src/components/host-timer-controls.tsx`, `src/components/vote-timer-panel.tsx`, `src/components/strike-panel.tsx`, `src/components/scenario-explanation.tsx`, `src/components/install-button.tsx`, `src/app/game/[id]/page.tsx`, `src/app/layout.tsx`, `public/manifest.json`, `public/icon-192x192.png`, `public/icon-512x512.png`, `public/icon-maskable-192x192.png`, `public/icon-maskable-512x512.png`, `supabase/migrations/20260719180639_strikes.sql`, `supabase/migrations/20260719190000_scenario_explanation.sql`, `supabase/migrations/20260719191000_start_game_scenario_reveal.sql`, `docs/architecture.md`.

### `<current>` — Diseased, Cursed, Doppelgänger: 3 new roles (official rulebook)
- **3 new roles** (verified against official PDFs in `game_archives/`):
  - **Diseased (Doente)** `diseased` (+3 pts, village): When wolves kill the Diseased, wolves' next night kill is skipped (`game_state.diseased_skip_wolves = true`). Triggered in `resolve_night` when victim has `role = 'diseased'`. Flag is consumed next night (same function checks and clears it before wolves resolve).
  - **Cursed (Amaldiçoado)** `cursed` (-3 pts, village→wolf): When attacked by wolves, the Cursed is NOT killed — instead their role is updated to `werewolf` and they join the wolf team. When LYNCHED, same conversion but Cursed SURVIVES (does not die). Banner shown to player via `cursed_converted` event data. Seer sees as Villager until conversion. Logic in `resolve_night`, `host_execute_accused`, `resolve_day_vote`.
  - **Doppelgänger (Doppelgänger)** `doppelganger` (-2 pts, village→target's team): Night 1 only — picks a target via `doppelganger_select` RPC. When target dies (any cause), Doppelgänger secretly becomes target's role. Until then, they're on Village team and Seer sees as Villager. Logic in `resolve_night` (copies role on target death) and `host_execute_accused` / `resolve_day_vote` (same copy on lynch). `players.doppelganger_target_id` column tracks the bond.
- **Database** (`20260719200000_diseased_cursed_doppelganger.sql`):
  - `game_state` gained `diseased_skip_wolves BOOLEAN DEFAULT FALSE`.
  - `players` gained `doppelganger_target_id UUID REFERENCES players(id)`.
  - `players_role_check` updated with `diseased`, `cursed`, `doppelganger`.
  - `night_actions_action_type_check` updated with `doppelganger_select`.
  - New RPC: `doppelganger_select(p_room_id, p_target_id)`.
  - Updated RPCs: `resolve_night` (diseased skip, cursed conversion, doppelgänger copy), `host_execute_accused` (cursed on lynch, doppelgänger copy), `resolve_day_vote` (cursed on lynch, doppelgänger copy).
- **Frontend**:
  - `src/lib/cards.ts`: entries for `diseased`, `cursed`, `doppelganger` in `CARD_CATALOG`, `ROLE_STYLE`, `ROLE_LABEL`, `ROLE_TRANSLATION`.
  - `src/components/doppelganger-panel.tsx`: Night 1 target selection panel (like cupid — only appears night 1).
  - `src/app/game/[id]/page.tsx`: `WAKE_ORDER` + `doppelganger`; `STEP_TO_ACTION_TYPES` + `doppelganger: ['doppelganger_select']`; `NIGHT_ROLE_LABELS` + `doppelganger`; `availableNightRoles` query includes `doppelganger`; host button for doppelganger (night 1 only); `renderNightPanel()` block for doppelganger; `showCursedBanner` state + banner JSX.
  - `src/components/host-action-log.tsx`: `doppelganger_select: '🎭 selecionou'` label.
- **Files**: `supabase/migrations/20260719200000_diseased_cursed_doppelganger.sql`, `src/lib/cards.ts`, `src/components/doppelganger-panel.tsx`, `src/app/game/[id]/page.tsx`, `src/components/host-action-log.tsx`, `docs/architecture.md`.

### `<current>` — Hunter, Squire, Marksman: 3 new village roles
- **3 new VILLAGE roles** (no new win conditions):
  - **Hunter (Caçador)** `hunter` (+2 pts): When killed (lynch or night), enters `hunter_pending` state. Dead Hunter chooses a revenge target or skips. Retaliation kills the target instantly. Triggered via new `day_step = 'hunter_reveal'` (lynch path) or during `announcement` (night death path).
  - **Squire (Escudeiro)** `squire` (+2 pts): Passive role. When the Prince dies by any cause, the alive Squire's role is updated to `prince` (inheriting the protection). Logic lives in the same death-resolution RPCs (`resolve_night`, `host_execute_accused`, `resolve_day_vote`).
  - **Marksman (Atirador)** `marksman` (+2 pts): Unique DAY action. During `day_step = 'discussion'`, the Marksman can shoot one player via `marksman_shoot` RPC. One-use (`has_used_power`).
- **Database** (`20260719120000_hunter_squire_marksman.sql`):
  - `game_state` gained `hunter_pending BOOLEAN DEFAULT FALSE` and `hunter_id UUID DEFAULT NULL`.
  - `players_role_check` updated with `hunter`, `squire`, `marksman`.
  - `night_actions_action_type_check` updated with `hunter_shot`.
  - New RPCs: `hunter_retaliate`, `advance_after_hunter`, `marksman_shoot`.
  - Updated RPCs: `resolve_night` (Squire promotion on wolf kill), `host_execute_accused` (Squire promotion on lynch), `resolve_day_vote` (Squire promotion on lynch), `check_game_over` + `trg_check_game_over` (Hunter pending gate: game doesn't end while Hunter is pending).
  - New `day_step`: `hunter_reveal` — sits between `lynch` and `lynch_reveal`; host waits for Hunter to act, then advances.
- **Frontend**:
  - `src/lib/cards.ts`: 3 new entries in `CARD_CATALOG`, `ROLE_STYLE`, `ROLE_LABEL`, `ROLE_TRANSLATION`.
  - `src/hooks/use-room.ts`: `GameStateRow` includes `hunter_pending` and `hunter_id`; `useGameState` selects both columns.
  - `src/components/hunter-retaliate-panel.tsx`: dead Hunter picks revenge target or skips.
  - `src/components/marksman-panel.tsx`: day-action button + modal for target selection.
  - `src/app/game/[id]/page.tsx`: dead-player bypass for pending Hunter; `HunterRetaliatePanel` rendered during `announcement` (night death) and `hunter_reveal` (lynch death); `MarksmanPanel` rendered during `discussion` for alive Marksman with unused power; host phase display includes `hunter_reveal`; host controls include advance button for `hunter_reveal`.
  - `src/components/host-action-log.tsx`: `hunter_shot: '🔫 atirou em'` label added.
- **Files**: `supabase/migrations/20260719120000_hunter_squire_marksman.sql`, `src/lib/cards.ts`, `src/hooks/use-room.ts`, `src/components/hunter-retaliate-panel.tsx`, `src/components/marksman-panel.tsx`, `src/app/game/[id]/page.tsx`, `src/components/host-action-log.tsx`, `docs/architecture.md`.

### `<current>` — Bugfix: Hunter/Squire/Marksman critical fixes (migration `20260719171231`)
- **Critical**: `page.tsx` called `advance_after_host` instead of `advance_after_hunter` — host advance button was broken. Fixed.
- **Critical**: `marksman_shoot` RPC lacked self-target check. Added `IF p_target_id = v_marksman_id THEN RAISE EXCEPTION`.
- **Critical**: Hunter skip button called `advance_after_hunter` (host-only RPC). Created new `hunter_skip` RPC (non-host) that clears `hunter_pending` without changing `day_step`. Updated `hunter-retaliate-panel.tsx` to call it.
- **High**: `resolve_night` never called `check_game_over()` — could leave `winner` unset. Added call.
- **High**: Dead code removed from `host_execute_accused` and `resolve_day_vote` (Squire promotion after Prince early-return was unreachable).
- **High**: Dead player bypass race condition fixed — `isHunterPending` computed before `DeadPlayerScreen` check to prevent brief flash.
- **Medium**: `marksman_panel.tsx` modal stays open on error; fixed to close on error. Typo "usedo" → "usado".
- **Medium**: Squire promotion deferred until after all deaths processed in `resolve_night`, `host_execute_accused`, `resolve_day_vote` — fixes simultaneous Prince+Squire death (frenzy).
- **Medium**: `resolve_day_vote` return JSON now includes `hunter_pending` (consistency with `host_execute_accused`).
- **Files**: `supabase/migrations/20260719171231_bugfix_hunter_squire_marksman.sql`, `src/app/game/[id]/page.tsx`, `src/components/hunter-retaliate-panel.tsx`, `src/components/marksman-panel.tsx`, `docs/architecture.md`.

### `<current>` — Player limits 6-78, nomes em inglês, player list /78
- **Mínimo de jogadores 6**: `scenario-builder.tsx` validação e mensagem de erro alteradas de 4 para 6.
- **Máximo de jogadores 78** (77 jogadores + 1 mestre): `max_players: 78` na criação da sala (`page.tsx`); `player-list.tsx` mostra `{total}/78`; ScenarioBuilder valida `playerCount <= 77` (exclui host).
- **Nomes dos personagens em inglês**: `CARD_CATALOG[*].name` traduzido para inglês (ex: "Werewolf", "Seer", "Witch"). Novo mapa `ROLE_TRANSLATION` mantém traduções em português para tooltip. `ROLE_LABEL` e `NIGHT_ROLE_LABELS` continuam em português.
- **RoleInfoModal bilíngue**: Título mostra nome em inglês, abaixo entre parênteses a tradução em português (ex: "Werewolf (Lobisomem)").
- **Files**: `src/app/page.tsx`, `src/components/player-list.tsx`, `src/components/scenario-builder.tsx`, `src/lib/cards.ts`, `src/components/role-info-modal.tsx`, `docs/architecture.md`.

### `<current>` — 3 ScenarioBuilder QoL: tooltip sem pontos, revealMode padrão, reset
- **RoleInfoModal sem pontos**: Removida linha "Pontos: +X" do modal de informações de papel (`src/components/role-info-modal.tsx`). Pontos continuam visíveis apenas ao lado do nome no ScenarioBuilder.
- **RevealMode padrão `'team'`**: `useState<RevealMode>('total')` → `useState<RevealMode>('team')` em `src/components/scenario-builder.tsx`. Novas partidas começam com "Apenas o Time" selecionado.
- **Botão Resetar Cenário**: Novo botão full-width abaixo do termômetro no ScenarioBuilder — zera todos os `counts` de volta a 0 e limpa o localStorage.
- **Files**: `src/components/role-info-modal.tsx`, `src/components/scenario-builder.tsx`, `docs/architecture.md`.

### `<current>` — 4 Fixes Críticos: lone_wolf_win, HostRolePanel polling, redução de polling, erro 406
- **Fix 1 — `host_end_game` não reconhecia `lone_wolf_win`**: A função caía no `ELSE` e levantava `Nenhum vencedor definido`. Adicionado `ELSIF v_winner = 'lone_wolf_win' THEN UPDATE rooms SET status = 'finished_lone_wolf_win'`.
- **Fix 2 — `HostRolePanel` sem polling fallback**: O painel do mestre dependia só de Realtime para atualizar `has_viewed_card`. Adicionado `setInterval(fetchPlayers, 4000)` como fallback em `src/components/host-role-panel.tsx`.
- **Fix 3 — Redução do excesso de polling**:
  - `useGameState`: 3s → 5s (`src/hooks/use-room.ts`).
  - `useCurrentPlayer`: 5s → 10s (`src/hooks/use-player.ts`).
  - `useRoomPlayers`: 2s → 4s (`src/hooks/use-room.ts`).
  - `resolvedActions`/`voteCount` polling em `src/app/game/[id]/page.tsx`: 2s → 4s.
  - `PollVoteCount` em `src/components/tribunal-panel.tsx`: 2s → 4s.
  - `host-controls.tsx` (resolve night wolves / resolve vote): 2s → 4s.
- **Fix 4 — Erro 406 ao voltar pro lobby**: Quando o host volta pro lobby, `trg_reset_game` deleta `game_state`. O polling continuava e recebia `PGRST116`. `useGameState` agora trata `error.code === 'PGRST116'` silenciosamente e não loga como erro.
- **Files**: `src/hooks/use-room.ts`, `src/hooks/use-player.ts`, `src/components/host-role-panel.tsx`, `src/app/game/[id]/page.tsx`, `src/components/tribunal-panel.tsx`, `src/components/host-controls.tsx`, `docs/architecture.md`.

### `<current-1>` — Fix Realtime instável: polling fallback + player_profiles sem SECURITY DEFINER
- **Root cause**: O WebSocket do Supabase estava sendo interrompido pelo Cloudflare (`__cf_bm` rejeitado). Como `useGameState` e `useCurrentPlayer` dependiam 100% de Realtime, o estado congelava e o jogo parava de responder.
- **Fix frontend**:
  - `src/hooks/use-room.ts` → `useGameState`: adicionado `setInterval(load, 3000)` como fallback de polling. Se Realtime funcionar, o polling é redundante; se cair, o estado continua atualizando.
  - `src/hooks/use-player.ts` → `useCurrentPlayer`: adicionado `setInterval(load, 5000)` como fallback. Garante que morte, infecção Alfa e outros status próprios cheguem mesmo com WebSocket off.
- **Fix banco**:
  - `player_profiles` estava como `SECURITY DEFINER` (alerta crítico do Advisor). Recriada via CLI como view padrão (`SECURITY INVOKER`) com RLS desabilitado: `relrowsecurity = false`.
  - Comando: `DROP VIEW IF EXISTS public.player_profiles; CREATE VIEW public.player_profiles AS SELECT id, room_id, name, is_alive, is_host, has_viewed_card, user_id, created_at FROM public.players; ALTER VIEW public.player_profiles SET (security_barrier = false);`
- **Vercel**: Redeploy manual necessário (CLI sem credenciais). Use o dashboard com "Use existing Build Cache" DESATIVADO.
- **Variáveis de ambiente a conferir no dashboard da Vercel**:
  - `NEXT_PUBLIC_SUPABASE_URL=https://bamygdefokpdrzdofccu.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...ktHA`
  - `SUPABASE_SERVICE_ROLE_KEY=eyJhbG...Eqo`
- **Files**: `src/hooks/use-room.ts`, `src/hooks/use-player.ts`, `docs/architecture.md`.

### `<current-1>` — Fix jogo quebrado: drop start_game duplicada, limpeza RPC órfã, verificação de funções/constraints
- **Causa raiz do jogo quebrado**: A função `start_game(p_room_id UUID)` (versão antiga sem `p_roles`) coexistia com `start_game(p_room_id UUID, p_roles JSONB)`. A API REST do Supabase falhava ao resolver qual chamar, então `Iniciar Jogo` não funcionava.
  - Ação: `DROP FUNCTION IF EXISTS public.start_game(UUID);`
  - Verificação: só restou `start_game | p_room_id uuid, p_roles jsonb`.
- **Limpeza RPC órfã**: `DROP FUNCTION IF EXISTS public.get_room_profiles(UUID);` — criada no rollback do RLS fix e nunca chamada pelo frontend.
- **Verificações de integridade** (todas passaram):
  - `night_actions_action_type_check`: contém `witch_skip` e `sorceress_search`.
  - `check_game_over` e `trg_check_game_over`: contêm `v_alive_count <= 2` (paridade do Lobo Solitário).
  - `execute_night_action`: Seer detecta `('werewolf', 'wolf_cub', 'alpha_wolf', 'lone_wolf', 'lycan')`; Padre valida `v_used_power` e seta `has_used_power = true WHERE id = v_player_id`.
  - `resolve_night`: deduplica vítimas com `IS DISTINCT FROM`; NÃO atualiza `wolves_frenzy` em `game_state` (apenas em `rooms`).
  - `get_werewolf_teammates`: usa `p.name::text` para evitar mismatch de tipo.
- **Build local**: `npm run build` passou.
- **Vercel**: Redeploy manual necessário (CLI sem credenciais). Use o dashboard com "Use existing Build Cache" DESATIVADO.
- **Files**: `docs/architecture.md`.

### `<current-1>` — Hotfixes: Lobo Solitário paridade + constraint witch_skip (commit `fe84b05`)
- **Bug 1 — Lobo Solitário paridade**: `check_game_over` e `trg_check_game_over` impediam `villagers_win` quando Solitário vivo, mas não declaravam `lone_wolf_win` na paridade (Solitário + 1 outro = 2 vivos, sem lobos de time). Adicionado `IF v_alive_count <= 2 THEN ... lone_wolf_win` no bloco `v_wolves = 0` de ambas as funções. Agora: `v_wolves = 0` + Solitário vivo + `<= 2` vivos → `lone_wolf_win`; `> 2` vivos → jogo continua.
- **Bug 2 — Constraint `night_actions_action_type_check` sem `witch_skip`**: A RPC `execute_night_action` já tinha o branch `witch_skip` mas a constraint CHECK da tabela `night_actions` não incluía o valor. Resultado: "deixar morrer" na bruxa causava erro `violates check constraint`. Corrigido via SQL Editor.
- **Bug 3 — Feiticeira sem resultado**: Removida guarda `actedRoles.has('sorceress')` do `renderNightPanel`. Painel agora fica visível com o resultado até o host avançar o `nightStep`.
- **Bug 4 — Maçons na ordem de acordar**: `nextRoleToWake` usava `availableNightRoles.has('masons')` (plural) em vez de `'mason'` (singular). Criado bloco especial com mapeamento correto.
- **Files**: SQL Editor (`check_game_over`, `trg_check_game_over`, constraint `night_actions`), `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `<current-1>` — Lote 5A: Maçom, Pacifista, Idiota, Feiticeira
- **Novas cartas** (`src/lib/cards.ts`): `mason` (🧱 Maçom, +2 pts, vila), `pacifist` (🕊️ Pacifista, -1 pt, vila), `idiot` (🤪 Idiota, +2 pts, vila), `sorceress` (🔮 Feiticeira, -3 pts, lobo/time lobo).
- **Banco** (aplicado via SQL Editor):
  - `players_role_check` e `night_actions_action_type_check` atualizados para aceitar `mason`, `pacifist`, `idiot`, `sorceress`, `sorceress_search`, `mason_recognition`.
  - Nova RPC `get_masons(p_room_id UUID)` retorna todos os jogadores vivos com role `mason`.
  - `execute_night_action`: novo branch `sorceress_search` retorna `{is_seer: BOOLEAN}` quando o alvo é `seer`; `check_game_over` e `trg_check_game_over` contam `sorceress` como lobo no time dos lobos.
- **Ordem noturna**: `masons` (apenas 1ª noite) → `cupid` → `priest` → `bodyguard` → `wolves` → `witch` → `seer` → `aura_seer` → `sorceress` → `cult_leader`.
- **Frontend**:
  - `src/components/mason-panel.tsx`: mostra os outros Maçons vivos na 1ª noite.
  - `src/components/sorceress-panel.tsx`: permite à Feiticeira procurar pela Vidente a cada noite.
  - `src/app/game/[id]/page.tsx`: `WAKE_ORDER`, `STEP_TO_ACTION_TYPES`, `NIGHT_ROLE_LABELS`, botões do host e `renderNightPanel` atualizados para `masons` e `sorceress`.
  - `src/components/tribunal-voting.tsx`: `pacifist` vota automaticamente `no` (absolvição); `idiot` vota automaticamente `yes` (linchamento).
  - `src/components/host-action-log.tsx`: novos labels `sorceress_search` e `mason_recognition`.
- **Files**: `src/lib/cards.ts`, `src/components/mason-panel.tsx`, `src/components/sorceress-panel.tsx`, `src/app/game/[id]/page.tsx`, `src/components/tribunal-voting.tsx`, `src/components/host-action-log.tsx`, `docs/architecture.md`.

### `<current-1>` — 3 Correções Finais: Witch Dimming/Skip, Vítimas Duplicadas, Lone Wolf
- **Bruxa pular e aparecer no histórico**: nova ação `witch_skip` inserida em `night_actions` quando a bruxa pula save ou poison. `execute_night_action` ganhou branch `witch_skip`, a constraint `night_actions_action_type_check` foi atualizada, e `HostActionLog` exibe "🧪 pulou".
- **Bruxa pular e botão apagar**: `src/app/game/[id]/page.tsx` agora marca o `prevStep` em `resolvedActions` sempre que o host avança o `nightStep`. `STEP_TO_ACTION_TYPES` inclui `witch_skip` para o polling detectar o skip. Resolve o dimming para bruxa e qualquer outro papel que pule.
- **Vítimas duplicadas (lobo + veneno no mesmo alvo)**: `resolve_night` agora verifica `v_poison_target_id IS DISTINCT FROM v_wolf_target_id` e `v_wolf_target2_id` antes de adicionar a segunda entrada no array `victims`.
- **Lobo Solitário não encerra jogo prematuramente**: `check_game_over` e `trg_check_game_over` verificam se um `lone_wolf` vivo ainda existe antes de declarar `villagers_win`. O Solitário só vence na Priority 0 (último vivo).
- **Botão "Todos Dormindo" visível**: borda `border-white/30` no controle noturno do host.
- **Files**: `src/app/game/[id]/page.tsx`, `src/components/witch-panel.tsx`, `src/components/host-action-log.tsx`, `docs/architecture.md`.

### `<current-1>` — Correções Finais: RPC type mismatch, Aura Seer, UI Noturna
- **`get_werewolf_teammates` type mismatch**: `execute_night_action` causava erro "Returned type character varying(30) does not match expected type text in column 2" porque `players.name` é `character varying(30)` mas a função declarava `RETURNS TABLE(id UUID, name TEXT)`. Corrigido com cast explícito `p.name::text` no `SELECT`.
- **Aura Seer não marca lobos como "papel especial"**: `execute_night_action` no branch `aura_investigate` agora exclui `wolf_cub`, `alpha_wolf` e `lone_wolf` do conjunto de papéis "comuns", além de `werewolf`.
- **Seer detecta todas as variantes**: `execute_night_action` no branch `seer_investigate` usa `role IN ('werewolf', 'wolf_cub', 'alpha_wolf', 'lone_wolf', 'lycan')`.
- **Botão "Todos Dormindo" visível**: borda alterada para `border-white/30` em `src/app/game/[id]/page.tsx` para destacar o botão no controle noturno do host.
- **Dimming fallback da Bruxa**: quando o host avança o `nightStep` de `'witch'` para outro valor, `src/app/game/[id]/page.tsx` agora marca `'witch'` em `resolvedActions`, garantindo que o botão "Acordar Bruxa" escureça mesmo que o polling não capture as ações.
- **Files**: `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `<current-1>` — 7 Correções: Seer, Padre, WerewolfPanel, Witch Log, Game Over, Dead Code, Migrations
- **Seer detecta todas as variantes de lobo**: `execute_night_action` no banco agora usa `role IN ('werewolf', 'wolf_cub', 'alpha_wolf', 'lone_wolf', 'lycan')` na investigação da vidente.
- **Padre 1 uso por jogo**: `execute_night_action` valida `v_used_power` para `priest_bless` e marca `has_used_power = true` no jogador padre.
- **`WerewolfPanel` robusto**: `useEffect` de carregamento de alvos em `src/components/werewolf-panel.tsx` agora captura erros de `player_profiles` e `get_werewolf_teammates`, usa flag `cancelled` para evitar setState em componente desmontado, garante `wolfIds` mesmo com `wolvesData` nulo, e recarrega quando `wolvesFrenzy` muda.
- **`HostActionLog` try/catch**: busca de nomes em `player_profiles` agora está envolvida em `try/catch`, evitando que erro silencioso esconda ações da bruxa no histórico.
- **Game Over `renderEnded()`**: fallback de `winnerType` cobre todos os status `finished_*`; filtros de `wolves_win` e `villagers_win` usam `CARD_CATALOG.team`, excluindo moderador automaticamente.
- **`PollVoteCount` reescrito**: `src/components/tribunal-panel.tsx` usa `useEffect` para polling de 2s em vez de inicializador assíncrono do `useState`.
- **Código morto removido**: deletado `src/lib/types.ts` (tipos desatualizados, nenhum uso real) e removida variável `wolfVictimName2` de `src/app/game/[id]/page.tsx`.
- **Limpeza de migrations**: deletados todos os arquivos `.sql` defasados de `src/lib/sql/` e `supabase/migrations/`. Diretórios preservados com `.gitkeep`. O banco real continua sendo mantido via Supabase SQL Editor.
- **Files**: `src/components/werewolf-panel.tsx`, `src/components/host-action-log.tsx`, `src/app/game/[id]/page.tsx`, `src/components/tribunal-panel.tsx`, `src/hooks/use-player.ts`, `src/lib/types.ts` (deletado), `src/lib/sql/`, `supabase/migrations/`, `docs/architecture.md`.

### `<current-1>` — Fixes do Lote 4 (wolf_cub, alpha_wolf, lone_wolf)
- **Problema**: Fim de jogo prematuro quando `wolf_cub` morria e sobrava `alpha_wolf`; `resolve_night` quebrava ao tentar setar `wolves_frenzy` em `game_state` (coluna existe apenas em `rooms`); tela de game over não filtrava corretamente vencedores.
- **Fix SQL** (migration `supabase/migrations/20260707130000_fix_lote4_wolf_variations.sql`, aplicada via `supabase db push`):
  - `check_game_over` e `trg_check_game_over`: contagem de lobos agora usa `role IN ('werewolf', 'wolf_cub', 'alpha_wolf')`; não-lobos excluem essas 3 roles + `moderator`. `lone_wolf` continua como facção independente (non_wolf).
  - `resolve_night`: removido `wolves_frenzy = false` dos `UPDATE game_state`; limpeza do frenesi mantida apenas em `UPDATE rooms SET wolves_frenzy = false`.
- **Frontend**:
  - `src/app/game/[id]/page.tsx`: fallback de `winnerType` cobre todos os status `finished_*`; filtros de `wolves_win` e `villagers_win` usam `CARD_CATALOG.team` (`wolf` / `village`), excluindo moderador automaticamente.
  - `src/components/werewolf-panel.tsx`: `useEffect` de carregamento de alvos agora depende de `wolvesFrenzy`; `handleFrenzyConfirm` mantém estado em caso de erro para permitir retry.
- **Files**: `supabase/migrations/20260707130000_fix_lote4_wolf_variations.sql`, `src/lib/sql/migration-026-wolf-variations.sql`, `src/app/game/[id]/page.tsx`, `src/components/werewolf-panel.tsx`, `docs/architecture.md`.

### `<current-1>` — Rollback: RLS fix abortado (commit `d18bcd1`)
- **Contexto**: Tentamos corrigir o RLS da view `player_profiles` que impedia jogadores não-host de verem a lista de jogadores nos painéis noturnos.
- **O que foi feito**:
  1. Criada RPC `get_room_profiles` (SECURITY DEFINER) no banco remoto via `supabase db push` (migration `20260703_fix_rls_player_profiles.sql` — deletada do git no rollback mas permanece no banco).
  2. Substituídas todas as chamadas `from('player_profiles')` por `rpc('get_room_profiles')` em 13 arquivos (todos os painéis noturnos + hooks).
- **O que quebrou**: A RPC tinha `WHERE user_id = auth.uid()` ambíguo — a função declara `RETURNS TABLE(..., user_id UUID)`, e o PostgreSQL não conseguia distinguir se `user_id` era a coluna da tabela `players` ou a coluna de output. Resultado: `column reference "user_id" is ambiguous`, exception para TODOS os usuários, player list vazia no lobby.
- **Correção tentada**: `players.user_id = auth.uid()` — aplicada ao banco mas o frontend já estava quebrado.
- **Rollback**: Reset forçado para `d18bcd1` (feat: implementa variacoes de lobo Lote 4). GitHub force-push removeu commits `40348e3`, `a4cfe0b`, `811da79`, `6ada794`, `441b368`.
- **Estado atual do banco** (contém objetos órfãos, inofensivos):
  - `get_room_profiles(p_room_id UUID)` — SECURITY DEFINER RPC, criada pela migration. Não é mais chamada pelo frontend.
  - A migration `20260703_fix_rls_player_profiles.sql` foi aplicada via `supabase db push` mas o arquivo não existe mais no git.
  - A migration anterior `20260702224500_fix_4_issues.sql` permanece no banco por ter sido aplicada via SQL Editor.
- **Aprendizado**: Nunca declarar coluna em `RETURNS TABLE` com mesmo nome de coluna usada no `WHERE` sem qualificar com alias da tabela. Testar RPC com `curl` ANTES de trocar o frontend.
- **Commits perdidos no rollback**:
  - `40348e3` — fix: resolve_night_wolves quebrava na 1ª noite (COUNT DISTINCT target_id retorna 0 para NULL)
  - `a4cfe0b` — fix: resolve_night referenciava game_state.wolves_frenzy (coluna em rooms, nao game_state)
  - `811da79` — fix: 3 bugs do Lote 4 (check_game_over, game over screen, frenesi sem botao)
  - `6ada794` — fix: substitui player_profiles por get_room_profiles RPC em todos os paineis
  - `441b368` — fix: qualifica user_id no RPC (correcao do bug, aplicada ao banco mas perdida no git)

### `<current-1>` — Variações de Lobo (Lote 4)
- **Migration `migration-026-wolf-variations.sql`** (aplicada via `supabase db query --linked`):
  - `rooms.wolves_frenzy BOOLEAN DEFAULT FALSE` — ativado via trigger quando o Filhote de Lobo morre
  - `trigger trg_wolf_cub_death`: AFTER UPDATE OF is_alive, se OLD.role = 'wolf_cub' → `UPDATE rooms SET wolves_frenzy = true`
  - `players_role_check` atualizado: inclui `wolf_cub, lone_wolf, alpha_wolf`
  - `night_actions_action_type_check` atualizado: inclui `alpha_infect`
  - `rooms_status_check` atualizado: inclui `'finished_lone_wolf_win'`
- **Cartas novas** (`src/lib/cards.ts`):
  - `wolf_cub` (🐺 Filhote de Lobo, -8 pts, wolf): morre → lobos em frenesi (2 vítimas na próxima noite)
  - `lone_wolf` (🐺 Lobo Solitário, -5 pts, independent): acorda com lobos, vence só se for o último vivo
  - `alpha_wolf` (🐺 Lobo Alfa, -9 pts, wolf): 1x/jogo pode infectar a vítima (role → 'werewolf') em vez de matar
- **`get_werewolf_teammates`**: agora retorna todos com role IN ('werewolf','wolf_cub','alpha_wolf','lone_wolf')
- **`execute_night_action`**: aceita `alpha_infect` (só alpha_wolf com poder), `werewolf_kill` agora aceita wolf_cub/alpha_wolf/lone_wolf
- **`resolve_night_wolves`**: lê `wolves_frenzy` de rooms; se true, exige EXATAMENTE 2 alvos distintos; se false, mantém 1 (comportamento anterior)
- **`resolve_night`**: 
  - Se `wolves_frenzy = true`: processa ambos os alvos (com saves/proteções), seta `wolves_frenzy = false` ao final
  - Se existir `alpha_infect` para o alvo: não mata, altera role para 'werewolf', marca `has_used_power = true` do Alfa
  - Registra `infected_id` e `infected_name` em `last_event`
- **`check_game_over` + trigger**: Prioridade 0 — se `alive_count = 1` e role = 'lone_wolf', `winner = 'lone_wolf_win'`
- **Frontend** (`WerewolfPanel`): em frenesi, permite selecionar 2 alvos com confirmação; alpha vê checkbox de infecção; todas as variantes de lobo acordam via step 'wolves'
- **Infection Banner**: se `lastEvent.infected_id === player.id`, mostra 🐺 "Você foi mordido pelo Lobo Alfa e agora pertence à Alcatéia!" no canto inferior esquerdo
- **HostRolePanel**: sem mudanças — lê o role do DB, então um infectado automaticamente aparece como 🐺 Lobisomem
- **Game Over**: `winner === 'lone_wolf_win'` exibe "O LOBO SOLITÁRIO VENCEU!" com nome do vencedor
- **Files**: `src/lib/cards.ts`, `src/lib/sql/migration-026-wolf-variations.sql`, `src/components/werewolf-panel.tsx`, `src/components/host-action-log.tsx`, `src/app/game/[id]/page.tsx`, `src/hooks/use-player.ts`, `src/lib/types.ts`, `docs/architecture.md`.

### `<current-1>` — Modos de Revelação (reveal_mode)
- **Migration `20260703175534_reveal_mode.sql`**: `rooms.reveal_mode TEXT` (check: `'total'`, `'team'`, `'hidden'`). Default `'total'`.
- **`src/lib/reveal.ts`**: `getRevealedRoleText(roleId, revealMode)` — utility que mascara papel segundo o modo:
  - `'total'` → nome da carta (ex: "Vidente")
  - `'team'` → time da carta (ex: "Time da Vila")
  - `'hidden'` → "Identidade Oculta"
- **ScenarioBuilder**: Nova seção "Configurações da Partida" com 3 radio buttons. Host escolhe o modo antes de iniciar (`UPDATE rooms.reveal_mode` antes de `start_game`).
- **RPCs alteradas** (via SQL Editor): `resolve_night`, `resolve_day_vote`, `host_execute_accused` — cada objeto em `last_event.victims` (e `last_vote_result` para linchamento) agora inclui `'role'` do jogador morto.
- **`get_graveyard_info(p_room_id)`**: Nova RPC SECURITY DEFINER que retorna `[{id, name, role}]` de todos os jogadores mortos (não-moderador). Usada pelo cemitério.
- **DayAnnouncement**: Recebe `revealMode` prop. Abaixo do nome da vítima exibe o papel mascarado (host vê sempre o original via `'total'`).
- **Banners de linchamento** (host + player view em `game/[id]/page.tsx`): Agora mostram o papel da vítima (original para host, mascarado para jogadores).
- **GraveyardList**: Novo componente colapsável listando mortos com papel mascarado, visível para todos os jogadores não-host durante o jogo. Polling a cada 5s via RPC `get_graveyard_info`.
- **Regra de visibilidade**: O host (`isHost === true`) SEMPRE enxerga o papel original, ignorando o `reveal_mode`. A máscara só se aplica aos jogadores comuns.
- **Bugfix `execute_night_action`**: A UNIQUE constraint de `night_actions` foi alterada de `(room_id, turn_index, actor_id)` para `(room_id, turn_index, actor_id, action_type, target_id)` pela migration do Cupido. A função `execute_night_action` ainda referenciava a constraint antiga no `ON CONFLICT`, causando erro "there is no unique or exclusion constraint matching the ON CONFLICT specification" em ações noturnas (lobos 1ª noite, bruxa veneno, etc). Corrigido: todos os `ON CONFLICT` agora usam as 5 colunas corretas.
- **Bugfix `last_vote_result` persistente**: `last_vote_result` nunca era limpo nas transições de fase. Um linchamento no Dia 2 fazia o modal "O acusado foi linchado pela vila!" reaparecer no `reveal` do Dia 3. Corrigido:
  - Frontend: removido o bloco `lastVoteResult?.type === 'lynch'` do step `reveal` (host + players) — o anúncio já é exibido corretamente no step `lynch_reveal`.
  - SQL: `resolve_night`, `advance_to_night`, `host_day_to_night`, `host_absolve_accused` agora setam `last_vote_result = NULL` ao transicionar.
- **Files**: `supabase/migrations/20260703175534_reveal_mode.sql`, `src/lib/reveal.ts`, `src/components/scenario-builder.tsx`, `src/components/day-announcement.tsx`, `src/components/graveyard-list.tsx`, `src/app/game/[id]/page.tsx`, `src/lib/sql/migration-024-reveal-mode.sql`, `src/lib/sql/migration-025-clear-last-vote-result.sql`, `docs/architecture.md`.

### `<current-1>` — 4 fixes: Cupido log dupla, História persistente, Alma gêmea no anúncio, Modal de linchamento
- **Cupido log dupla**: `submit_cupid_match` insere 2 linhas em `night_actions` (uma por alvo). `UNIQUE constraint` alterada para `(room_id, turn_index, actor_id, action_type, target_id)`. `HostActionLog` agrupa por `actor_id` e exibe "X uniu A e B".
- **História persistente**: `HostActionLog` agora busca TODAS as ações da sala (sem filtro `turnIndex`), agrupa por `turn_index`, exibe "Noite 1", "Noite 2", etc em jogos com múltiplos turnos.
- **Alma gêmea no anúncio diurno**: `resolve_night` checa soulmate de vítima lobisomem e veneno PÓS trigger, inclui no array `victims` (causa `soulmate`). `resolve_day_vote` e `host_execute_accused` registram `soulmate_name` em `last_event`/`last_vote_result`. `DayAnnouncement` mostra "coração partido por amor" (host only, causa `soulmate`).
- **Modal de linchamento**: `resolve_day_vote` e `host_execute_accused` setam `current_phase = 'day', day_step = 'lynch_reveal'` em vez de ir direto para `'night'`. Novo RPC `advance_to_night` (substitui `advance_after_prince`). Host vê banner + "Avançar para Noite"; jogadores veem banner + "A noite está chegando...".
- **Migration**: `20260702224500_fix_4_issues.sql` (aplicar no SQL Editor).
- **Files**: `supabase/migrations/20260702224500_fix_4_issues.sql`, `src/hooks/use-room.ts`, `src/components/host-action-log.tsx`, `src/components/day-announcement.tsx`, `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `<current-1>` — Lote 3.5: Cupido log, Culto Panel ícones, Príncipe UI, Soulmate trigger fix

### `<current-1>` — 3 bugfixes: Cupido/Culto/Príncipe
- **Cupido**: Corrigido off-by-one no `page.tsx` linha 782. Painel não renderizava na primeira noite.
- **Líder de Culto**: Criada RPC `get_cult_targets`. `CultLeaderPanel` agora chama a RPC.
- **Príncipe**: `resolve_day_vote` + `host_execute_accused` verificam `role = 'prince'`. RPC `advance_after_prince`. Frontend banner.
- **Migrations**: `20260702213720_cult_targets.sql`, `20260702213742_prince_mechanic.sql`, `20260702214222_prince_host_execute.sql`.
- **Files**: `supabase/migrations/20260702213720..42..22`, `src/components/cult-leader-panel.tsx`, `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `<current-2>` — Bugfix: Botão cupido turnIndex off-by-one
- **Problema**: `advance_phase` incrementa `turn_index` ao sair de `card_reveal` → `night`. Na primeira noite `turnIndex === 1`, não `0`. O filtro `turnIndex > 0` escondia o botão do cupido.
- **Fix**: Filtro do botão mudou de `turnIndex > 0` para `turnIndex !== 1`. Texto preditivo ganhou `if (s === 'cupid' && turnIndex !== 1) return false`. `isFirstNight` do WerewolfPanel corrigido de `turnIndex === 0` para `turnIndex === 1`.
- **Commit**: `76efc12`
- **Files**: `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `<current-2>` — ScenarioBuilder: Catálogo agrupado por time + pontos coloridos
- **`CARD_CATALOG`** (`src/lib/cards.ts`): `CardDefinition` ganhou `team: 'village' | 'wolf' | 'independent'`. Cada carta categorizada: Village (aldeões, vidente, bruxa, etc), Wolf (lobisomem), Independent (curtidor, cupido, líder de culto).
- **ScenarioBuilder agrupado**: A lista de cartas agora renderiza 3 seções com cabeçalhos coloridos: 🌿 Time da Vila (verde), 🐺 Time dos Lobos (vermelho), ⚖️ Independentes (roxo). Cartas aparecem dentro de sua seção.
- **Pontos visíveis**: Ao lado do nome de cada carta, badge `[+7]` (verde se >0), `[-6]` (vermelho se <0), `[0]` (amarelo se 0) com formatação de sinal explícito.
- **Files**: `src/lib/cards.ts`, `src/components/scenario-builder.tsx`, `docs/architecture.md`.

### `<current-3>` — Lote 3: Cupido + Líder de Culto + 1ª Noite Lobos
- **Migrations (4 via CLI)**: `lot3_columns`, `lot3_cupid_rpc`, `lot3_soulmate_trigger`, `lot3_game_over`.
- **Cupido**: RPC dedicada `submit_cupid_match` — cross-update de soulmate_id entre 2 alvos. Só age na 1ª noite. -3 pontos.
- **Líder de Culto**: `execute_night_action('cult_convert')` → `UPDATE in_cult = true`. Toda noite. 1 ponto.
- **Soulmate trigger**: `trg_soulmate_death` — morte em cadeia com guarda anti-loop.
- **check_game_over**: PRIORIDADE 1: `soulmates_win`. PRIORIDADE 2: `cult_win`.
- **1ª Noite Lobos**: `isFirstNight === (turnIndex === 1)` — reconhecimento sem morte.
- **Files**: `supabase/migrations/20260702203438..54`, `src/lib/cards.ts`, `src/components/werewolf-panel.tsx`, `src/components/cupid-panel.tsx`, `src/components/cult-leader-panel.tsx`, `src/app/game/[id]/page.tsx`, `src/lib/sql/migration-023-lot3.sql`.

### `<current-4>` — 5 UX fixes + resolve_night bugfix (players.last_event)
- **Bugfix**: migration `20260702194405_fix_players_last_event.sql` — remove `last_event = 'lobisomem'/'veneno'` dos `UPDATE players` no `resolve_night` (coluna não existe em players, causa erro). A causa da morte já vai no `game_state.last_event` (JSONB victims).
- **Bodyguard self-block**: `BodyguardPanel` filtra `r.id !== playerId` — guarda-costas não pode se proteger.
- **RoleInfoModal**: Novo componente `src/components/role-info-modal.tsx` — modal centralizado (`z-[100]`, `bg-black/50`) com nome, pontos, descrição. Substitui tooltips inline em `ScenarioBuilder`, `HostRolePanel`, `TribunalPanel`.
- **Night buttons dim**: Polling de `night_actions` a cada 2s (apenas durante `phase === 'night'`). Botões de papéis já resolvidos na rodada atual ficam `opacity-50 cursor-not-allowed`. "😴 Todos Dormindo" permanece 100% visível.
- **Action log labels**: `host-action-log.tsx` agora tem labels para `priest_bless → 🙏 abençoou`, `bodyguard_protect → 🛡️ protegeu`, `aura_investigate → 👁️ investigou aura de`.
- **Game Over**: Títulos mudaram para `VITÓRIA DO TIME DA VILA` / `VITÓRIA DO TIME DOS LOBOS` / `O CURTIDOR VENCEU`. Lista de vencedores exibe apenas nomes (sem role entre parênteses).
- **Files**: `src/components/bodyguard-panel.tsx`, `src/components/role-info-modal.tsx`, `src/components/scenario-builder.tsx`, `src/components/host-role-panel.tsx`, `src/components/tribunal-panel.tsx`, `src/components/host-action-log.tsx`, `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `<current+1>` — PWA, Home refactor, resolve_night sequential fix
- **PWA infra**: `@serwist/next` configurado em `next.config.ts`; `sw.ts` service worker com precache + runtime caching; `manifest.json` com ícones SVG 192/512; `metadata.manifest` no layout.
- **Install button**: `use-install-prompt.ts` hook escuta `beforeinstallprompt`; `InstallButton` renderiza "📲 Instalar App" na Home apenas quando instalável.
- **Home simplificada**: Input "Nome do Jogador" + "Código da Sala" sempre visíveis; dois botões lado a lado (`flex flex-row gap-4`): **Criar Sala** (gera PIN novo automaticamente) e **Entrar** (usa PIN digitado). Remove alternador de modo.
- **resolve_night 3-passos**: Nova migration `20260702182612_fix_priest_poison_order.sql`. Ordem sequencial dentro da RPC:
  1. **Padre**: lê `priest_bless` da night_actions → `UPDATE is_blessed = TRUE`
  2. **Lobisomens**: lê alvo → verifica `is_blessed` (pós-Passo1) + bodyguard → consome bênção se salvar
  3. **Bruxa (veneno)**: lê alvo → **re-lê** `is_blessed` (pós-Passo1 e Passo2) + bodyguard → consome bênção se salvar
  - `last_event` setado diretamente nos UPDATEs de morte para `lobisomem`/`veneno`.
- **Files**: `next.config.ts`, `src/app/sw.ts`, `public/manifest.json`, `public/icon-*.svg`, `src/hooks/use-install-prompt.ts`, `src/components/install-button.tsx`, `src/app/page.tsx`, `src/app/layout.tsx`, `supabase/migrations/20260702182612_fix_priest_poison_order.sql`, `src/lib/sql/migration-022-fix-priest-poison-order.sql`, `docs/architecture.md`.

## Game Flow (State Machine)

```
lobby → card_reveal → night → day (announcement → discussion → trial → voting → reveal)
                                    ↓ (se príncipe)          ↓ (se maioria SIM)
                                prince_reveal → night →   lynch_reveal → night → ...
```

| Phase | Description |
|-------|-------------|
| `waiting` / lobby | Players join; host configures scenario (role distribution). |
| `card_reveal` | Each player sees their role card; host advances when all viewed. |
| `night` | Host wakes roles sequentially (cupid → priest → bodyguard → wolves → witch → seer → aura_seer → cult_leader); each performs action. Cupido only on night 1 (turnIndex === 1). Wolves don't kill on night 1 (just recognize each other). |
| `day` | Announcement (victims) → discussion → tribunal phase (trial → voting → reveal). Se o alvo do linchamento for o Príncipe, entra em `prince_reveal` e avança direto para night. |
| `finished_villagers_win` | Game over — villagers win. |
| `finished_wolves_win` | Game over — wolves win. |
| `finished_tanner_win` | Game over — tanner wins. |
| `finished_soulmates_win` | Game over — soulmates win (love conquers all). |
| `finished_cult_win` | Game over — cult dominates the village. |

**`current_phase`** values: `waiting`, `card_reveal`, `night`, `day`, `ended`.

**`day_step`** (when `current_phase = 'day'`): `announcement`, `discussion`, `trial`, `voting`, `reveal`, `prince_reveal`, `lynch_reveal`.

**`night_step`** (when `current_phase = 'night'`): `sleeping`, `cupid`, `priest`, `bodyguard`, `wolves`, `witch`, `seer`, `aura_seer`, `cult_leader`.

---

## Commit History

### `84fe80c` — SQL migrations neutralised
- Removed all `CREATE OR REPLACE FUNCTION` blocks from `.sql` files (get_player_roles, submit_night_action).
- Deploy pipeline no longer overwrites manual DB changes.

### `7098c78` — 5 QoL improvements
- **Voting lock**: `voting_open` column; host "Liberar Urnas" button; player buttons disabled while locked.
- **Endgame buttons**: "Voltar para o Lobby" (host only, `rooms.status = 'waiting'`); "Sair da Sala" (all, delete player + redirect).
- **Lobby management**: `beforeunload` listener deletes player via `fetch` + `keepalive: true`; host "Expulsar" button; "Sair da Sala" deletes from DB.
- **Host kill button**: ☠️ in `HostRolePanel` calls `host_kill_player` RPC with confirmation modal.
- **Hide moderator** from `HostRolePanel` via `filter(r.role !== 'moderator')`.

### `5ee8b36` — Reset game on lobby return, dead player ignored, kick notification
- `trg_reset_game` trigger: on `rooms.status → 'waiting'`, resets `players` (`is_alive`, `has_viewed_card`, `role`), deletes `votes`, `night_actions`, `game_state`.
- `allViewed` ignores dead players (`!p.isAlive`).
- Kicked player sees "🚫 Você foi expulso" modal via Realtime `DELETE` listener.

### `aa4b88d` — Scenario Builder
- `src/lib/cards.ts`: catalog of 4 cards (`werewolf`, `seer`, `witch`, `villager`), later expanded to 8 cards in Lot 1.
- `src/components/scenario-builder.tsx`: host UI with +/- counters, thermometer, tooltip, validation.
- `src/lib/sql/migration-017-scenario-builder.sql`: new `start_game(p_room_id, p_roles JSONB)`.
- Game page: card_reveal resolves `CARD_CATALOG` and passes name/description/points to `FlipCard`.

### `5cb3beb` — Tribunal System
- `migration-018-tribunal.sql`: `day_step`/`current_accused_id` columns; `submit_tribunal_vote`, `host_execute_accused`, `host_absolve_accused`, `host_day_to_night` RPCs.
- `tribunal-panel.tsx`: host panel for accusation, trial, voting, reveal.
- `tribunal-voting.tsx`: player yes/no voting UI.
- `tribunal-reveal.tsx`: vote tally display.
- `vote-timer-panel.tsx`: single reusable timer (replaced 3).
- `page.tsx`: separate day/vote phases replaced with unified tribunal day.

### `3f3fea3` — Tribunal fixes
- Card points removed from FlipCard (only in Scenario Builder tooltip).
- Moderator excluded from accusation list.
- Accused name fetched via `useEffect` on `accusedId`.
- Timer moved to trial step (before voting opens).
- SQL bug fix: `v_pvote_value` → `p_vote_value`.

### `9e25b27` — Game Over Delay + Host Action Log
- `migration-019-game-over-delay.sql`: `game_state.winner` column; `check_game_over()` and `trg_check_game_over()` only set `winner` (not `rooms.status`); new `host_end_game` RPC.
- `host-action-log.tsx`: real-time night action log via Realtime `night_actions` subscription.
- `day-announcement.tsx`: `isHost` prop hides cause of death from non-host.
- `page.tsx`: game ended by `game_state.winner`; host sees "Finalizar Partida"; `wolves_win` in blood red (`text-red-700`), `villagers_win` in yellow (`text-yellow-500`).
- `lobby/[id]/page.tsx`: `leavingRef` prevents false expulsion on voluntary leave.

### `1e690f7` — Moderator excluded from `v_non_wolves`
- `check_game_over` trigger's `v_non_wolves` count uses `role NOT IN ('werewolf', 'moderator')`.
- Moderator is neutral; their presence shouldn't count toward villager team for win condition.

### `fa028ae` — Dynamic Night Controls
- Night role buttons (wolves/seer/witch) only appear if those roles exist in `players` for the current game.
- `availableNightRoles` state (Set<string>) populated via `useEffect` querying `players` table.
- Buttons rendered via `.filter((b) => availableNightRoles.has(b.role))`.

### `6940c6c` — Expansion Lot 1 (Mayor, Prince, Tanner, Lycan)
- **CARD_CATALOG** (`src/lib/cards.ts`): 4 new cards added (mayor, prince, tanner, lycan).
- **Mayor vote** (`tribunal-reveal.tsx`): weighted vote counting (mayor = 2), `x2` badge displayed.
- **Prince immunity** (`host_execute_accused` RPC): if accused role is `prince`, identity revealed and absolved instead of killed.
- **Tanner win** (`check_game_over` / `trg_check_game_over`): dead tanner with `last_event.event_type = 'lynch'` → `winner = 'tanner_win'` (highest priority).
- **Lycan seer check** (`execute_night_action` RPC): seer sees lycan as werewolf (`role IN ('werewolf', 'lycan')`).
- **`host_execute_accused` reordered**: `game_state.last_event` set BEFORE `players.is_alive` UPDATE so trigger sees lynch context.
- **`host_end_game` updated**: handles `tanner_win` → `rooms.status = 'finished_tanner_win'`.
- **Rooms constraint**: added `'finished_tanner_win'` to status check.
- **Game screen** (`page.tsx`): `gameEnded` includes `'finished_tanner_win'`; `renderEnded` shows gray/brown tanner victory screen.

### `<current+1>` — 4 usability tweaks (beta)
- **Night guide preditivo**: `nextRoleToWake` calcula o primeiro papel em `WAKE_ORDER` disponível e não resolvido; exibe `📍 Vez de acordar: ...` antes do host clicar.
- **Discussion copywriting**: Não-host vê "Hora da Discussão" com subtítulo explicativo (`Comunique-se com a vila...`).
- **Vote counter X/Y**: `voteCount` e `eligibleVoters` (vivos - moderador - acusado) exibidos via polling a cada 2s durante `dayStep = 'voting'`, apenas no painel do host.
- **Game over público**: `winnerPlayers` inclui `role` agora; nomes e papéis (ex: "João (Lobisomem)") renderizados para TODOS os jogadores, sem restrição de `isHost`.

### `<current+2>` — Bugfixes dos 4 usability tweaks
- **Night guide**: `nightRolesActedRef` (useRef<Set>) acumula papéis que já foram acordados (detecta transição `nightStep` de um papel para outro); resetado a cada novo `turnIndex`. `nextRoleToWake` pula papéis no ref (além de `wolvesResolved` para lobos).
- **DayAnnouncement**: Um único `☠️` no topo, nomes listados abaixo (sem caveira por nome); causa da morte (host only) em cada linha. Layout não empurra outros elementos.
- **DayAnnouncement escondido**: No player view, só renderiza durante `dayStep === 'announcement' || 'discussion'`; durante `trial`/`voting`/`reveal` some e deixa o conteúdo da fase atual visível.
- **Vote counter host-only**: Removido do player view (`TribunalVoting` não exibe mais X/Y).
- **Game over**: Subtítulo redundante (`🐺 Lobisomens` / `👔 Curtidor`) removido; `winnerPlayers` agora com polling a cada 2s (fallback Realtime) para garantir que todos os jogadores recebam os dados.

### `<current>` — 5 UX/QoL improvements
- **Day Announcement (Task 1)**: `day_step = 'announcement'` added to `resolve_night` RPC (applied via `supabase db push`, migration `20260701130300_day_step_announcement`); host sees "Iniciar Debate" button; players see victims without sub-phase content until host starts discussion.
- **Winner names (Task 2)**: `renderEnded` queries `players` table for `role = 'werewolf'` (wolves win) or `role = 'tanner'` (tanner win) and displays the names below the victory banner.
- **Night guide (Task 3)**: `WAKE_ORDER` constant used to show NEXT turn indicator preditivo (`📍 Vez de acordar: 🐺 Lobisomens`) during sleeping, or `📍 Vez:` when a role is active.
- **Scenario localStorage (Task 4)**: `counts` persisted to/restored from `localStorage` key `lobinho_last_scenario` — host's role distribution survives page refresh.
- **Player limit 25 (Task 5)**: `player-list.tsx` shows `/25` instead of `/8`; `scenario-builder.tsx` validates `playerCount <= 25`.

### `6940c6c+1` — Fix players_role_check constraint
- Added missing `mayor`, `prince`, `tanner`, `lycan` to `players_role_check` constraint.
- `migration-021-fix-role-constraint.sql`: single ALTER TABLE to drop and recreate constraint.
- Start game was failing with "violates check constraint players_role_check" for any scenario using new roles.

### `<current+1>` — 4 UI/UX fixes (beta testing)
- **AuraSeerPanel result**: Added `showResult` state; result stays visible until player clicks "Fechar Olhos" button (calls `onDone`). Fixes panel closing before showing aura result.
- **Role color standardisation**: `ROLE_STYLE` (`src/lib/cards.ts`) — unified Tailwind classes for all 11 roles (werewolf, wolf_cub, seer, aura_seer, witch, villager, lycan, mayor, prince, tanner, priest, bodyguard). Used identically in `HostRolePanel` badges and night wake-up buttons. `ROLE_LABEL` expanded for all roles, replacing per-role inline classes.
- **Tooltips for Host**: `HostRolePanel` and `TribunalPanel` accuse modal now show ⓘ icon next to each player role; clicking toggles a tooltip with `card.description` from `CARD_CATALOG`. Moderator still excluded from both panels.
- **Lynch banner → floating overlay**: Removed the persistent top red bar (`w-full bg-red-950/40`) showing lynch deaths. Replaced with a centered floating overlay (`⚖️ O acusado foi linchado pela vila!`) during `dayStep === 'reveal'` only. Disappears automatically when host advances past reveal.
- **Files touched**: `src/components/aura-seer-panel.tsx`, `src/lib/cards.ts`, `src/components/host-role-panel.tsx`, `src/components/tribunal-panel.tsx`, `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `<current>` — Lote 2: Padre, Guarda-costas, Vidente de Aura
- **Migration `20260701130400_lot2_priest_bodyguard_aura.sql`**: `players.is_blessed BOOLEAN DEFAULT FALSE`; `night_actions_action_type_check` atualizado com `priest_bless`, `bodyguard_protect`, `aura_investigate`.
- **`execute_night_action`**: 3 novos branches — `priest_bless` (seta `is_blessed = true`), `bodyguard_protect` (registra em `night_actions`), `aura_investigate` (retorna `has_special_role` se role ∉ {'villager', 'werewolf'}).
- **`resolve_night`**: Morte dos lobos anulada se o alvo tiver `bodyguard_protect` DAQUELA noite OU `is_blessed = true`. Bênção é consumida (`is_blessed = false`) ao salvar.
- **`CARD_CATALOG`**: 3 novas cartas — `priest` (3 pts), `bodyguard` (3 pts), `aura_seer` (3 pts).
- **`WAKE_ORDER`**: `['priest', 'bodyguard', 'wolves', 'seer', 'witch', 'aura_seer']` — guia preditivo funciona automaticamente.
- **Painéis noturnos**: `PriestPanel` (1 uso por jogo via state), `BodyguardPanel` (lastTargetId no localStorage, bloqueia alvo repetido), `AuraSeerPanel` (resultado "Papel Especial" / "Cidadão Comum").
- **Host controls**: Botões dinâmicos para acordar Padre, Guarda-costas, Vidente de Aura — filtrados por `availableNightRoles`.
- **Arquivos tocados**: `supabase/migrations/20260701130400_lot2_priest_bodyguard_aura.sql`, `src/lib/cards.ts`, `src/app/game/[id]/page.tsx`, `src/components/priest-panel.tsx`, `src/components/bodyguard-panel.tsx`, `src/components/aura-seer-panel.tsx`, `docs/architecture.md`.

### `<current+1>` — Wolf consensus retry, AuraSeer matches Seer behavior
- **Wolf consensus retry**: `resolve_night_wolves` now checks `COUNT(DISTINCT target_id)` BEFORE setting `wolves_resolved`. If >1 distinct target: deletes all wolf `night_actions` + raises exception. Host sees error message; wolves retry until they agree. Applied via migration `20260702043153_fix_wolf_consensus_retry.sql`.
- **AuraSeerPanel**: Removed "Fechar Olhos" button. `onDone` called immediately after result (like common Seer). Removed `actedRoles.has('aura_seer')` guard in page.tsx — panel stays visible until host advances `nightStep`.

### `76b7a07` — Wolf consensus: return `{consensus: false}` instead of `RAISE EXCEPTION`
- `resolve_night_wolves` RPC: `RAISE EXCEPTION` caused PostgreSQL to rollback the entire transaction, including the `DELETE` that clears wolf votes. Changed to return `{consensus: false, message: '…'}` instead, so the `DELETE` persists and wolves can retry.
- `HostControls` updated to read `data.consensus === false` and display the error to the host.
- **Files**: `supabase/migrations/20260702044318_fix_wolf_consensus_no_exception.sql`, `src/components/host-controls.tsx`.

### `76b7a07` — Game Over reveals roles to ALL players via RPC
- `player_profiles` view (auto-generated by Supabase) exposes only public columns; `role` is sensitive and invisible to non-host players via normal queries.
- Created `get_revealed_players(p_room_id)` — SECURITY DEFINER RPC that bypasses RLS and returns `{id, name, role}` for all players in a room.
- Game Over polling effect now calls `supabase.rpc('get_revealed_players', { p_room_id })` instead of querying `players` + `player_profiles` separately — works identically for hosts and regular players.
- For `villagers_win`, the RPC returns all players (since no `roleFilter` is applied), showing the full player list.
- **Files**: `supabase/migrations/20260702050008_reveal_players_rpc.sql`, `src/app/game/[id]/page.tsx`, `docs/architecture.md`.

### `fc79acc` — DayAnnouncement spacing, discussion banner, Game Over names fix
- **DayAnnouncement `mb-8`**: container ganha `mb-8` pra evitar colisão do botão "Iniciar Debate" com `HostRolePanel` quando não há vítimas.
- **Discussion banner**: DayAnnouncement removido do player view durante `discussion`. Substituído por banner `📣 Hora da Discussão` no centro-superior (mesma posição do DayAnnouncement) com timer abaixo.
- **Game Over via `player_profiles`**: `winnerPlayers` agora busca `name` de `player_profiles` (não `players.name`, coluna vazia) e `role` de `players`, merge por `id` — mesmo padrão de `tribunal-reveal.tsx`.

---

## Component Catalog

| Component | File | Responsibility |
|-----------|------|----------------|
| ScenarioBuilder | `src/components/scenario-builder.tsx` | Host UI in lobby; +/- counters per card, validation, tooltip |
| FlipCard | `src/components/flip-card.tsx` | Role card display (description on back, points hidden) |
| HostRolePanel | `src/components/host-role-panel.tsx` | ☠️ kill button; filters moderator; role list |
| TribunalPanel | `src/components/tribunal-panel.tsx` | Host panel: accuse, trial, voting, reveal |
| TribunalVoting | `src/components/tribunal-voting.tsx` | Player yes/no voting (SIM = lynch, NÃO = absolve) |
| TribunalReveal | `src/components/tribunal-reveal.tsx` | Vote tally for all players |
| VoteTimerPanel | `src/components/vote-timer-panel.tsx` | Single reusable timer (start/stop/reset) |
| DayAnnouncement | `src/components/day-announcement.tsx` | Day start with victims; cause hidden from non-host; host "Iniciar Debate" button |
| HostActionLog | `src/components/host-action-log.tsx` | Real-time night action log via Realtime |
| VotingPanel | `src/components/voting-panel.tsx` | Legacy player voting (deprecated by tribunal) |
| PlayerList | `src/components/player-list.tsx` | Lobby player list with kick button |
| TimerDisplay | `src/components/timer-display.tsx` | Timer widget using `clientStartRef` to avoid clock skew |
| PriestPanel | `src/components/priest-panel.tsx` | Priest night action: bless a player (1 use per game) |
| BodyguardPanel | `src/components/bodyguard-panel.tsx` | Bodyguard night action: protect a player (no repeat last target) |
| AuraSeerPanel | `src/components/aura-seer-panel.tsx` | Aura Seer night action: detect if target has special role |
| InstallButton | `src/components/install-button.tsx` | PWA install button (visible only when `beforeinstallprompt` captured) |
| RoleInfoModal | `src/components/role-info-modal.tsx` | Centralized modal with role name, points, description (z-[100], bg-black/50). Replaces tooltips in ScenarioBuilder, HostRolePanel, TribunalPanel. |
| SeerPanel | `src/components/seer-panel.tsx` | Seer night action: investigate player, see is_werewolf |
| CupidPanel | `src/components/cupid-panel.tsx` | Cupid night action (night 1 only): pick two soulmates |
| CultLeaderPanel | `src/components/cult-leader-panel.tsx` | Cult Leader night action: convert a player to the cult |
| WerewolfPanel | `src/components/werewolf-panel.tsx` | Werewolf night action: see teammates, choose victim (night 1: recognition only) |
| WitchPanel | `src/components/witch-panel.tsx` | Witch night action: save (first kill) + poison (once each) |

### Pages

| Page | Route | File |
|------|-------|------|
| Home | `/` | (root, redirects to room creation) |
| Lobby | `/lobby/[id]` | `src/app/lobby/[id]/page.tsx` |
| Game | `/game/[id]` | `src/app/game/[id]/page.tsx` |

### Hooks

| Hook | File | Role |
|------|------|------|
| `use-room` | `src/hooks/use-room.ts` | Fetches room, player, game state; `GameStateRow` includes `winner`, `day_step`, `current_accused_id` |
| `use-install-prompt` | `src/hooks/use-install-prompt.ts` | Listens to `beforeinstallprompt` event; returns `{ isInstallable, promptInstall }` |

---

## SQL Migrations Reference

| File | Purpose | Status |
|------|---------|--------|
| `migration-001-base.sql` | Core schema (rooms, players, votes, game_state) | Applied, neutered |
| `migration-002-night-actions.sql` | Night actions table + RPCs | Applied, neutered |
| `migration-003-to-015` | Iterative fixes (columns, triggers, views) | Applied, neutered |
| `migration-016-qol.sql` | `voting_open`, `host_kill_player`, `trg_reset_game` | Run in SQL Editor |
| `migration-017-scenario-builder.sql` | `start_game(p_room_id, p_roles JSONB)` | Run in SQL Editor |
| `migration-018-tribunal.sql` | `day_step`, `current_accused_id`, tribunal RPCs | Run in SQL Editor |
| `migration-019-game-over-delay.sql` | `game_state.winner`, `check_game_over`, `host_end_game` | Run in SQL Editor |
| `migration-020-expansion-lot1.sql` | Mayor/Prince/Tanner/Lycan cards, mechanics, tanner win | Apply via CLI (db push) |
| `migration-021-fix-role-constraint.sql` | Fix `players_role_check` constraint to include new roles | Apply via CLI (db push) |
| `20260701130300_day_step_announcement.sql` | `resolve_night` sets `day_step = 'announcement'` | Apply via CLI (db push) |
| `20260701130400_lot2_priest_bodyguard_aura.sql` | Lote 2: `is_blessed`, `priest_bless`/`bodyguard_protect`/`aura_investigate`, bodyguard+blessing resolve_night | Applied via CLI (db push) |
| `20260702044318_fix_wolf_consensus_no_exception.sql` | `resolve_night_wolves` returns `{consensus: false}` instead of `RAISE EXCEPTION` to avoid DELETE rollback | Applied via CLI (db push) |
| `20260702050008_reveal_players_rpc.sql` | `get_revealed_players(p_room_id)` — SECURITY DEFINER RPC to bypass RLS and return `{id, name, role}` for all players in a room. Used by Game Over to show winner roles to all clients. | Applied via CLI (db push) |
| `20260702182612_fix_priest_poison_order.sql` | **Fix resolve_night**: ordem sequencial Padre → Lobos → Bruxa. Passo 1 seta `is_blessed`, Passo 2 lobos checam blessing+bodyguard, Passo 3 veneno re-lê `is_blessed` pós-passos 1-2. **Bug**: adicionou `last_event` em UPDATEs de players (coluna inexistente). | Applied via CLI (db push) |
| `20260702194405_fix_players_last_event.sql` | **Correção**: Remove `last_event` dos UPDATEs em `players` no `resolve_night`. `last_event` só existe em `game_state`. | Applied via CLI (db push) |
| `20260702203438_lot3_columns.sql` | Lote 3: `soulmate_id`, `in_cult`, constraints (roles, night_actions, rooms status) | Apply via CLI (db push) |
| `20260702203452_lot3_cupid_rpc.sql` | `submit_cupid_match(p_room_id, p_target_a, p_target_b)` — dedicated RPC | Apply via CLI (db push) |
| `20260702203453_lot3_soulmate_trigger.sql` | `trg_soulmate_death` — death chain for soulmates | Apply via CLI (db push) |
| `20260702203454_lot3_game_over.sql` | `check_game_over` (+soulmates/+cult), `host_end_game`, `execute_night_action` (+cult_convert), `get_revealed_players` (+in_cult/+soulmate_id) | Apply via CLI (db push) |

**Important**: All migrations have `CREATE OR REPLACE FUNCTION` blocks removed (neutered). The actual DB schema is maintained through Supabase SQL Editor. These files are reference copies only.

---

## Business Rules

### Win Condition
- Checked by `check_game_over()` trigger after each death.
- **Priority 1 (Soulmates)**: If exactly 2 non-moderator players are alive AND they are each other's soulmates → `soulmates_win`.
- **Priority 2 (Cult)**: If cult_leader is alive AND no non-moderator, non-leader player has `in_cult = false` → `cult_win`.
- **Priority 3 (Tanner)**: Dead tanner with `last_event.event_type = 'lynch'` → `tanner_win`.
- **Wolves win** when `v_wolves >= v_non_wolves` (where `v_non_wolves` excludes werewolves AND moderators).
- **Villagers win** when no werewolves remain alive.
- Winner is stored in `game_state.winner`; game only visually ends when host clicks "Finalizar Partida" (`host_end_game` RPC).

### Moderator (Master)
- Not a player — cannot be targeted, cannot vote, cannot die.
- Excluded from:
  - `v_non_wolves` count (win condition)
  - Accusation list in Tribunal
  - `HostRolePanel` role list
  - Night-role counts (`availableNightRoles`)
- Present only in player list for lobby management.

### Cause of Death
- Stored in `last_event.victims` array on `game_state`.
- Visible only to host via `DayAnnouncement isHost` prop.
- Possible values: `lobisomem` (wolf kill), `veneno` (witch poison), `linchamento` (tribunal execution), `soulmate` (heartbreak).

### Timer
- Uses `clientStartRef` (not server `timer_started_at`) to avoid clock skew.
- Single reusable `VoteTimerPanel` component; host starts/stops/resets as needed.

### Night Actions
- Each night role can act once per night step.
- `execute_night_action` RPC validates role, tracks witch saves/poisons via flags, uses `ON CONFLICT DO NOTHING`.
- Witch: can save the first wolf kill (`save`) and/or poison a player (`poison`). Each usable only once per game.

### Tribunal Day Phase
1. **Accusation**: Host selects a player to accuse (from alive, non-moderator players).
2. **Trial**: Host starts timer; players discuss.
3. **Voting**: Timer stops; players vote SIM (lynch) or NÃO (absolve).
4. **Reveal**: Votes tallied; host executes or absolves the accused.
   - Majority SIM → accused dies (linchamento); `check_game_over` fires.
   - Majority NÃO or tie → accused absolved.
5. Host advances back to night (`host_day_to_night`).

### Reset
- When `rooms.status` changes to `'waiting'`, `trg_reset_game` trigger fires automatically.
- Resets: `players.is_alive`, `players.has_viewed_card`, `players.role`; deletes `votes`, `night_actions`, `game_state`.

---

## Key Decisions (Full)

1. **SQL migration files = reference copies** — `CREATE OR REPLACE FUNCTION` blocks removed to prevent deploy-time overwrite. All actual DB changes go through Supabase SQL Editor.

2. **`actedRoles.has('seer')` removed** instead of `setTimeout` — the `nightStep !== 'seer'` check already dismisses the seer panel when host advances. Simpler, no race condition.

3. **Timer uses `clientStartRef`** (`timer-display.tsx`) rather than modifying the `start_timer` RPC — avoids any SQL changes and eliminates clock skew from server-client time differences.

4. **Moderator filtered frontend-only** via `filter(r.role !== 'moderator')` — simplest approach; no backend changes needed to exclude the master from gameplay.

5. **DB trigger `trg_reset_game`** auto-resets on `rooms.status → 'waiting'` — fires automatically, no frontend logic needed for clean state after returning to lobby.

6. **Scenario Builder** replaces hardcoded role distribution — host chooses exact card composition per match using +/- UI with validation.

7. **Game over via `game_state.winner`** instead of immediate `rooms.status` change — lets death events and animations render before host ends the match manually.

8. **Cause of death hidden from non-host** — players see only who died; host sees the reason (`DayAnnouncement isHost` prop + `last_event`).

9. **Single reusable tribunal timer** (`VoteTimerPanel`) instead of 3 fixed timers — host starts/stops/resets as needed per trial.

10. **Night buttons dynamically filtered** — only roles present in the current game scenario appear as wake-up buttons, determined by querying `players` table at runtime.

11. **`rooms.status` is `TEXT`** (originally `VARCHAR(20)`) — fixed because `finished_villagers_win` (21 chars) silently broke game over logic.

12. **Game Over role revelation via RPC** — `player_profiles` view (auto-generated by Supabase) exposes only public columns; `role` is sensitive. Regular players cannot see other players' roles even after game ends. Solution: `get_revealed_players()` SECURITY DEFINER RPC in `20260702050008_reveal_players_rpc.sql` bypasses RLS and returns `{id, name, role}` for all room players. Game Over component calls this RPC instead of direct table queries, ensuring all clients see the full winner list.

13. **Cupid dedicated RPC** — `submit_cupid_match` created instead of adding `cupid_match` to `execute_night_action`. Cupid needs 2 targets (cross-update soulmate_id), which doesn't fit the single-target pattern of `execute_night_action`.

14. **Soulmate death chain via trigger** — `trg_soulmate_death` fires `AFTER UPDATE OF is_alive` (same timing as `trg_check_game_over`). Guard `IF partner is alive` prevents infinite loop. Alphabetically `s` < `t`, so soulmate trigger fires before game over trigger on the same row.

15. **Cult win excludes leader from `in_cult` count** — `check_game_over` checks `role NOT IN ('moderator', 'cult_leader') AND in_cult = false`. The leader is inherently part of the cult and doesn't need `in_cult = true` flag.

16. **Winner players via `get_revealed_players`** — instead of a new RPC, `get_revealed_players` was updated to return `in_cult` and `soulmate_id`. Frontend filters locally for `soulmates_win` (soulmate_id != null) and `cult_win` (in_cult || role === 'cult_leader'). All identities are revealed post-game anyway.

17. **Werewolf first night** — uses `turnIndex === 0` (no `night_number` column). WerewolfPanel receives `isFirstNight` prop. Registers `execute_night_action('werewolf_kill', null)` to advance the action queue without killing anyone.

18. **`get_werewolf_teammates` excludes caller** — The RPC returns teammates only (other wolves), not the current player. Frontend compensates with `totalAliveWolves = aliveWolves.length + 1` since the current player is always a wolf in `WerewolfPanel`.
