# AGENTS.md - Informações para Agentes

## Projeto Atual

**Codenames Web** - Jogo multiplayer local de associação de palavras para 4-8 jogadores.

## Stack Técnica

- **Backend:** Node.js + Express + Socket.IO
- **Frontend:** Vanilla JavaScript, HTML5, CSS3
- **Comunicação:** WebSocket via Socket.IO
- **Porta padrão:** 3000

## Comandos Úteis

```bash
pnpm install   # Instalar dependências
pnpm start     # Iniciar servidor
```

## Estrutura de Arquivos

```
├── server.js          # Servidor - contém lógica do jogo e estado global
├── public/
│   ├── index.html     # Interface HTML
│   ├── client.js      # Lógica cliente (Socket.IO client)
│   ├── test.html      # Painel de simulação com 4 jogadores (dev)
│   └── style.css      # Estilos
├── package.json
├── README.md
└── ref/               # Especificações originais do jogo
```

## Estado do Jogo (gameState)

O servidor mantém um objeto `gameState` com:

```js
{
  phase: 'lobby' | 'playing' | 'gameover',
  players: { [socket.id]: { id, nickname, team, role, ready, sessionId, connected } },
  teams: { red: { spymaster, operatives[] }, blue: { spymaster, operatives[] } },
  turn: 'red' | 'blue',
  gameData: {
    cards: [{ word, type, revealed }],
    scores: { red, blue },
    targetScores: { red, blue },
    clue: { word, number, spymaster },
    markedCards: [{ cardIndex, team, player }],
    lastRevealed: number | null
  }
}
```

## Eventos Socket.IO

### Cliente → Servidor
- `joinGame` - Entra no lobby ou reassume sessão com `nickname` e `sessionId`
- `setTeam` - Define team (red/blue/neutral) e role (spymaster/operative/observer)
- `setReady` - Marca pronto para iniciar
- `startGame` - Inicia o jogo quando todos os jogadores dos times estão prontos
- `giveClue` - Spymaster dá dica
- `markCard` - Spymaster marca carta para discussão antes de enviar a dica
- `verifyCard` - Operativo do time ativo seleciona e verifica uma carta
- `passTurn` - Operativo passa a vez
- `newGame` - Reinicia para lobby

### Servidor → Cliente
- `updateGameState` - Estado completo do jogo
- `error` - Mensagem de erro

## Funcionalidades Implementadas

- Login com apelido único e sessão vinculada ao apelido
- Reconexão por até 2 minutos: atualiza o `socket.id` sem perder time, função, prontidão ou estado da partida
- Lobby com seleção de time/função
- Sistema de Ready para iniciar
- Distribuição automática de 25 palavras (9/8/7/1)
- Visualização diferenciada: Spymaster vê cores secretas, Operativo só vê reveladas
- Dica pública para todos os jogadores, com palavra, quantidade e Spymaster responsável
- Interações por turno validadas no cliente e servidor: Spymaster dá uma única dica; Operativos do time ativo verificam ou passam
- Marcação de cartas visível para todo o time, com alvo numerado e borda na cor da equipe
- Carta revelada visualmente inativa e destaque temporário para a última carta verificada
- Turno livre (sem limite de verificações)
- Condições de vitória/derrota
- Fundo diferenciado por time
- "(você)" marcado para o jogador local
- Topo compacto com placar e barra única de status (turno, dica e chip do jogador)
- Painel de ação contextual: formulário do Spymaster ou carta selecionada + botões do Operativo; controles inativos ficam ocultos

## Simulação de Testes

- `GET /test` (apenas fora de produção) serve `public/test.html` com quatro iframes: `T1s`, `T1o`, `T2s`, `T2o`.
- Cada iframe usa `/?test=apelido,time,função`; `client.js` lê o parâmetro, faz auto-join, auto-`setTeam` e auto-ready.
- O painel controla `startGame`/`newGame` pelo socket do iframe `T1s` e alterna entre visão geral e jogador individual.
- `POST /test/reset` (apenas fora de produção) limpa `gameState` e os timers de reconexão.

## Palavras Disponíveis

~250 palavras em português brasileiro organizadas por categoria (profissões, alimentos, animais, países, etc.)

## Bugs/Fixes Conhecidos

1. **Login não aparecia** - Corrigido adicionando verificação se o socket.id está em `state.players`
2. **Sessão por aba sobrescrevia jogador** - Corrigido vinculando o token de reconexão ao apelido
3. **Dica e controles fora do turno** - Corrigido com barra pública de dica, controles ocultos fora do papel/time ativo e mensagem contextual única
4. **Marcações não visíveis** - Corrigido para mostrar marcações de todos do time
5. **Turno com limite** - Removido; o turno vai até errar ou passar

## Para Desenvolver

- Timer opcional (4 minutos por turno) - mentioned em ref/game.md mas não implementado
- Testes automatizados
- Melhorias de UI
- Sistema de salas (futuro)
