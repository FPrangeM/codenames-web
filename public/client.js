const socket = io();

const testConfig = (() => {
  const raw = new URLSearchParams(window.location.search).get('test');
  if (!raw) return null;
  const [nickname, team, role] = raw.split(',').map(part => part?.trim());
  if (!nickname || !team || !role) return null;
  return { nickname, team, role };
})();

window.__codenames = { socket, testConfig };

let myPlayerId = null;
let selectedCardIndex = null;
let currentState = null;
let lastSeenRevealedIndex = null;
const SESSION_KEY = 'codenames-session-id';
const NICKNAME_KEY = 'codenames-nickname';

function getSessionId(nickname) {
  const nicknameKey = nickname.trim().toLocaleLowerCase('pt-BR');
  const storageKey = `${SESSION_KEY}:${nicknameKey}`;
  let sessionId = localStorage.getItem(storageKey);

  if (!sessionId) {
    sessionId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    localStorage.setItem(storageKey, sessionId);
  }

  return sessionId;
}

const screens = {
  login: document.getElementById('login-screen'),
  lobby: document.getElementById('lobby-screen'),
  game: document.getElementById('game-screen')
};

const loginScreen = document.getElementById('login-screen');
const lobbyScreen = document.getElementById('lobby-screen');
const gameScreen = document.getElementById('game-screen');

const nicknameInput = document.getElementById('nickname-input');
const joinBtn = document.getElementById('join-btn');
const loginError = document.getElementById('login-error');

const playersList = document.getElementById('players-list');
const readyBtn = document.getElementById('ready-btn');
const startBtn = document.getElementById('start-btn');

const clueInput = document.getElementById('clue-input');
const clueNumberInput = document.getElementById('clue-number-input');
const giveClueBtn = document.getElementById('give-clue-btn');

const verifyBtn = document.getElementById('verify-btn');
const passBtn = document.getElementById('pass-btn');
const selectedCard = document.getElementById('selected-card');
const spymasterStatus = document.getElementById('spymaster-status');
const operativeStatus = document.getElementById('operative-status');
const observerStatus = document.getElementById('observer-status');

const gameBoard = document.getElementById('game-board');
const clueArea = document.getElementById('clue-area');
const clueWord = document.getElementById('clue-word');
const clueNumber = document.getElementById('clue-number');
const clueSpymaster = document.getElementById('clue-spymaster');

const spymasterControls = document.getElementById('spymaster-controls');
const operativeControls = document.getElementById('operative-controls');
const observerControls = document.getElementById('observer-controls');
const clueForm = document.querySelector('.clue-form');
const operativeActions = document.querySelector('.operative-actions');
const matchBar = document.getElementById('match-bar');

const teamIndicator = document.getElementById('turn-text');
const turnDot = document.querySelector('.turn-dot');

const redScoreEl = document.getElementById('red-score');
const blueScoreEl = document.getElementById('blue-score');
const redTargetEl = document.getElementById('red-target');
const blueTargetEl = document.getElementById('blue-target');

const gameoverModal = document.getElementById('gameover-modal');
const gameoverTitle = document.getElementById('gameover-title');
const gameoverMessage = document.getElementById('gameover-message');
const newGameBtn = document.getElementById('new-game-btn');
const gameoverNewGameBtn = document.getElementById('gameover-new-game-btn');
const playerInfo = document.getElementById('player-info');

joinBtn.addEventListener('click', joinGame);
nicknameInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') joinGame();
});

readyBtn.addEventListener('click', toggleReady);
startBtn.addEventListener('click', startGame);

giveClueBtn.addEventListener('click', giveClue);
clueInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') giveClue();
});
clueNumberInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') giveClue();
});

verifyBtn.addEventListener('click', verifyCard);
passBtn.addEventListener('click', passTurn);

newGameBtn.addEventListener('click', newGame);
gameoverNewGameBtn.addEventListener('click', newGame);

document.querySelectorAll('.role-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const team = btn.dataset.team;
    const role = btn.dataset.role || 'observer';
    selectTeamRole(team, role);
  });
});

function joinGame() {
  const nickname = nicknameInput.value.trim();
  if (!nickname) {
    loginError.textContent = 'Digite um apelido';
    return;
  }
  
  sessionStorage.setItem(NICKNAME_KEY, nickname);
  socket.emit('joinGame', { nickname, sessionId: getSessionId(nickname) });
}

function joinTestPlayer() {
  if (!testConfig) return;

  sessionStorage.setItem(NICKNAME_KEY, testConfig.nickname);
  socket.emit('joinGame', {
    nickname: testConfig.nickname,
    sessionId: getSessionId(testConfig.nickname)
  });
}

function syncTestPlayer(state) {
  if (!testConfig || state.phase !== 'lobby') return;

  const player = state.players[socket.id];
  if (!player) return;

  const { team, role } = testConfig;
  if (team === 'neutral') return;

  const teamState = state.teams?.[team];
  if (!teamState) return;

  const inTeam = role === 'spymaster'
    ? teamState.spymaster === socket.id
    : teamState.operatives.includes(socket.id);

  if (!inTeam) {
    socket.emit('setTeam', { team, role });
    return;
  }

  if (!player.ready) {
    socket.emit('setReady', { ready: true });
  }
}

function selectTeamRole(team, role) {
  socket.emit('setTeam', { team, role });
}

function toggleReady() {
  const player = currentState?.players[socket.id];
  if (!player || !player.team || player.team === 'neutral') return;
  
  socket.emit('setReady', { ready: !player.ready });
}

function startGame() {
  socket.emit('startGame');
}

function giveClue() {
  const word = clueInput.value.trim();
  const number = parseInt(clueNumberInput.value);
  
  if (!word || isNaN(number) || number < 1) {
    alert('Digite uma palavra e um número válido');
    return;
  }
  
  socket.emit('giveClue', { word, number });
  clueInput.value = '';
  clueNumberInput.value = '';
}

function verifyCard() {
  if (selectedCardIndex === null) return;
  socket.emit('verifyCard', { cardIndex: selectedCardIndex });
  selectedCardIndex = null;
  verifyBtn.disabled = true;
  updateSelectedCard(currentState);
}

function passTurn() {
  selectedCardIndex = null;
  updateSelectedCard(currentState);
  socket.emit('passTurn');
}

function newGame() {
  socket.emit('newGame');
}

socket.on('connect', () => {
  console.log('Connected to server');

  if (testConfig) {
    joinTestPlayer();
    return;
  }

  nicknameInput.value = sessionStorage.getItem(NICKNAME_KEY) || '';
  showScreen('login');
});

socket.on('error', (message) => {
  loginError.textContent = message;
  setTimeout(() => {
    loginError.textContent = '';
  }, 3000);
});

socket.on('updateGameState', (state) => {
  currentState = state;
  syncTestPlayer(state);
  render(state);
});

function render(state) {
  const myPlayer = state.players[socket.id];
  
  document.body.className = '';
  if (myPlayer) {
    if (myPlayer.team === 'red') {
      document.body.classList.add('bg-red');
    } else if (myPlayer.team === 'blue') {
      document.body.classList.add('bg-blue');
    } else {
      document.body.classList.add('bg-neutral');
    }
  }
  
  if (!myPlayer) {
    showScreen('login');
    return;
  }

  if (state.phase === 'lobby') {
    showScreen('lobby');
    renderLobby(state);
  } else if (state.phase === 'playing' || state.phase === 'gameover') {
    showScreen('game');
    renderGame(state);
  }
}

function showScreen(screenName) {
  Object.values(screens).forEach(s => s.classList.add('hidden'));
  screens[screenName].classList.remove('hidden');
}

function renderLobby(state) {
  const players = Object.values(state.players);
  
  playersList.innerHTML = players.map(p => {
    let info = p.nickname;
    if (p.id === socket.id) info += ' (você)';
    if (p.ready) info += ' ✓';
    return `<li>${info}</li>`;
  }).join('');

  ['red', 'blue', 'neutral'].forEach(team => {
    const container = document.getElementById(`${team}-players`);
    const teamPlayers = players.filter(p => p.team === team);
    
    container.innerHTML = teamPlayers.map(p => `
      <div>
        ${p.nickname} 
        ${p.id === socket.id ? '(você)' : ''}
        ${p.role === 'spymaster' ? '(Spymaster)' : ''}
        ${p.ready ? '<span class="ready-indicator"></span>' : ''}
      </div>
    `).join('');
  });

  document.querySelectorAll('.role-btn').forEach(btn => {
    const team = btn.dataset.team;
    const role = btn.dataset.role || 'observer';
    const player = state.players[socket.id];
    
    btn.classList.remove('selected');
    btn.style.background = '';
    if (player && player.team === team && player.role === role) {
      btn.classList.add('selected');
      btn.style.background = team === 'red' ? '#d82026' : team === 'blue' ? '#1767ce' : '#435274';
    }
  });

  const myPlayer = state.players[socket.id];
  if (myPlayer && myPlayer.team && myPlayer.team !== 'neutral') {
    readyBtn.classList.remove('hidden');
    readyBtn.textContent = myPlayer.ready ? 'Cancelar Pronto' : 'Pronto';
    if (myPlayer.ready) {
      readyBtn.classList.add('ready');
    } else {
      readyBtn.classList.remove('ready');
    }
    
    const allReady = players
      .filter(p => p.team && p.team !== 'neutral')
      .every(p => p.ready);
    
    if (allReady) {
      startBtn.classList.remove('hidden');
    } else {
      startBtn.classList.add('hidden');
    }
  } else {
    readyBtn.classList.add('hidden');
    startBtn.classList.add('hidden');
  }
}

function getTeamName(team) {
  return team === 'red' ? 'Vermelho' : 'Azul';
}

function getSpymasterName(state, team) {
  const spymasterId = state.teams?.[team]?.spymaster;
  return spymasterId ? state.players[spymasterId]?.nickname : null;
}

function updateSelectedCard(state) {
  const card = state?.gameData?.cards?.[selectedCardIndex];
  selectedCard.textContent = card ? `Selecionada: ${card.word}` : 'Nenhuma carta selecionada';
  selectedCard.classList.toggle('has-card', Boolean(card));
}

function renderGame(state) {
  const myPlayer = state.players[socket.id];
  const turnTeamName = getTeamName(state.turn);

  turnDot.className = `turn-dot ${state.turn}`;
  teamIndicator.textContent = `Vez do ${turnTeamName}`;
  matchBar.dataset.team = state.turn;

  if (myPlayer) {
    const roleName = myPlayer.role === 'spymaster' ? 'Spymaster' : myPlayer.role === 'operative' ? 'Operativo' : 'Observador';
    playerInfo.textContent = `${myPlayer.nickname} · ${roleName}`;
    playerInfo.dataset.team = myPlayer.team;
    playerInfo.dataset.role = myPlayer.role;
    playerInfo.title = `${myPlayer.team === 'neutral' ? 'Observador' : getTeamName(myPlayer.team)} · ${roleName}`;
    gameScreen.dataset.team = myPlayer.team;
  }

  redScoreEl.textContent = state.gameData.scores.red;
  blueScoreEl.textContent = state.gameData.scores.blue;
  redTargetEl.textContent = `/ ${state.gameData.cards.filter(card => card.type === 'red').length}`;
  blueTargetEl.textContent = `/ ${state.gameData.cards.filter(card => card.type === 'blue').length}`;

  const clue = state.gameData.clue;
  clueArea.classList.toggle('active', Boolean(clue));

  if (clue) {
    clueWord.textContent = clue.word;
    clueNumber.textContent = `· ${clue.number}`;
    clueSpymaster.textContent = `por ${clue.spymaster}`;
  } else {
    const spymasterName = getSpymasterName(state, state.turn);
    clueWord.textContent = 'Aguardando';
    clueNumber.textContent = '';
    clueSpymaster.textContent = spymasterName ? `Spymaster ${spymasterName}` : 'Aguardando Spymaster';
  }

  if (myPlayer) {
    const isMyTeamTurn = state.turn === myPlayer.team;
    const hasClue = Boolean(clue);
    const gameIsActive = state.phase === 'playing';

    spymasterControls.classList.toggle('hidden', myPlayer.role !== 'spymaster');
    operativeControls.classList.toggle('hidden', myPlayer.role !== 'operative');
    observerControls.classList.toggle('hidden', myPlayer.role === 'spymaster' || myPlayer.role === 'operative');

    if (myPlayer.role === 'spymaster') {
      const canGiveClue = gameIsActive && isMyTeamTurn && !hasClue;
      clueForm.classList.toggle('hidden', !canGiveClue);
      clueInput.disabled = !canGiveClue;
      clueNumberInput.disabled = !canGiveClue;
      giveClueBtn.disabled = !canGiveClue;
      spymasterStatus.textContent = canGiveClue
        ? 'Sua vez: envie uma dica para o seu time.'
        : !gameIsActive
          ? 'A partida foi encerrada.'
          : !isMyTeamTurn
            ? `Aguarde o turno do Time ${turnTeamName}.`
            : 'Sua dica está em jogo — aguarde os Operativos.';
    } else if (myPlayer.role === 'operative') {
      const canGuess = gameIsActive && isMyTeamTurn && hasClue;

      if (!canGuess) selectedCardIndex = null;

      operativeActions.classList.toggle('hidden', !canGuess);
      verifyBtn.disabled = !canGuess || selectedCardIndex === null;
      passBtn.disabled = !canGuess;
      operativeStatus.textContent = canGuess
        ? 'Sua vez: selecione uma carta e confirme.'
        : !gameIsActive
          ? 'A partida foi encerrada.'
          : !isMyTeamTurn
            ? `Aguarde o turno do Time ${turnTeamName}.`
            : 'Aguarde a dica do seu Spymaster.';
      updateSelectedCard(state);
    } else {
      observerStatus.textContent = gameIsActive
        ? `Observando o Time ${turnTeamName}.`
        : 'A partida foi encerrada.';
    }
  }

  renderBoard(state);

  if (state.phase === 'gameover') {
    showGameOver(state);
  } else {
    gameoverModal.classList.add('hidden');
    newGameBtn.classList.remove('hidden');
  }
}

function renderBoard(state) {
  const myPlayer = state.players[socket.id];
  const cards = state.gameData.cards;
  const markedCards = state.gameData.markedCards || [];
  
  gameBoard.innerHTML = '';
  
  cards.forEach((card, index) => {
    const cardEl = document.createElement('div');
    cardEl.className = 'card';
    cardEl.textContent = card.word;
    
    if (card.revealed) {
      cardEl.classList.add('revealed', card.type);
    }
    
    if (myPlayer && myPlayer.role === 'spymaster') {
      if (!card.revealed) {
        cardEl.classList.add('secret', card.type);
      } else {
        cardEl.classList.add(card.type);
      }
    }
    
    const myTeam = myPlayer?.team;
    const visibleMarks = markedCards.filter(mark =>
      mark.cardIndex === index && (myTeam === 'neutral' || mark.team === myTeam)
    );
    
    if (visibleMarks.length > 0 && !card.revealed) {
      visibleMarks.forEach(mark => {
        cardEl.classList.add('marked', `marked-${mark.team}`);
        const marker = document.createElement('span');
        marker.className = `card-marker marker-${mark.team}`;
        marker.textContent = markedCards.indexOf(mark) + 1;
        marker.setAttribute('aria-label', `Carta marcada pelo Time ${mark.team === 'red' ? 'Vermelho' : 'Azul'}`);
        cardEl.appendChild(marker);
      });
    }

    if (card.revealed && state.gameData.lastRevealed === index && lastSeenRevealedIndex !== index) {
      cardEl.classList.add('latest-revealed');
    }
    
    if (selectedCardIndex === index) {
      cardEl.classList.add('selected');
    }
    
    const isMyTurn = myPlayer && myPlayer.role === 'operative' && state.turn === myPlayer.team && state.gameData.clue;
    const canMarkCard = myPlayer && myPlayer.role === 'spymaster' && state.turn === myPlayer.team && !state.gameData.clue;
    
    if (!card.revealed && isMyTurn) {
      cardEl.addEventListener('click', () => {
        selectedCardIndex = index;
        verifyBtn.disabled = false;
        updateSelectedCard(state);
        renderBoard(state);
      });
    } else if (!card.revealed && canMarkCard) {
      cardEl.addEventListener('click', () => {
        socket.emit('markCard', { cardIndex: index });
      });
    } else if (!card.revealed) {
      cardEl.classList.add('disabled');
    }
    
    gameBoard.appendChild(cardEl);
  });

  lastSeenRevealedIndex = state.gameData.lastRevealed ?? null;
}

function showGameOver(state) {
  newGameBtn.classList.add('hidden');
  gameoverModal.classList.remove('hidden');
  
  if (state.winner === 'red') {
    gameoverTitle.textContent = 'Time Vermelho Vence!';
    gameoverTitle.style.color = '#e53935';
  } else {
    gameoverTitle.textContent = 'Time Azul Vence!';
    gameoverTitle.style.color = '#1e88e5';
  }
  
  let reason = '';
  if (state.gameData.reason === 'assassin') {
    reason = 'O time acertou a palavra ASSASSINA!';
  } else if (state.gameData.reason === 'cleared') {
    reason = 'O time revelou todas as suas palavras!';
  }
  
  gameoverMessage.textContent = reason;
}
