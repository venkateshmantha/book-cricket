// === Game State ===
const state = {
  phase: 'SETUP',
  currentPlayer: 0,
  players: [
    { name: 'Player 1', score: 0, balls: 0, isOut: false },
    { name: 'Player 2', score: 0, balls: 0, isOut: false }
  ],
  target: null,
  history: [[], []],
  animating: false
};

// === Commentary Lines ===
const commentary = {
  0: [
    "Dot ball. Tight bowling!",
    "No run. Building pressure...",
    "Defended solidly. Good technique.",
    "Played and missed! Close one.",
    "Dead bat. Respect for the bowler."
  ],
  1: [
    "Quick single! Good running.",
    "Pushed into the gap for one.",
    "Rotates the strike. Smart cricket.",
    "Nudged off the pads for a single.",
    "Tapped to mid-on, easy single."
  ],
  2: [
    "Two runs! Nicely placed.",
    "Good running between the wickets!",
    "Driven through the covers for two.",
    "Flicked off the pads, they come back for two.",
    "Excellent placement. Two more to the total."
  ],
  3: [
    "Three! They've come back for the third!",
    "Excellent running! Three runs.",
    "Misfield! They sneak in three.",
    "Into the gap and they run hard. Three!"
  ],
  4: [
    "FOUR! Cracked to the boundary!",
    "BOUNDARY! What a shot!",
    "FOUR! Races away to the fence!",
    "Glorious cover drive for FOUR!",
    "Punched through the gap! Four runs!"
  ],
  6: [
    "SIX! That's massive!",
    "MAXIMUM! Into the stands!",
    "SIX! What a hit! Out of the ground!",
    "That's gone all the way! SIX!",
    "Smashed over long-on for a HUGE SIX!"
  ],
  OUT: [
    "OUT! Bowled him! Timber!",
    "CAUGHT! That's the end!",
    "OUT! Clean bowled! The stumps are shattered!",
    "Gone! Caught at slip! What a catch!",
    "OUT! LBW! That looked plumb!"
  ]
};

// === DOM Elements ===
const $ = id => document.getElementById(id);

const els = {
  setupScreen: $('setup-screen'),
  gameScreen: $('game-screen'),
  p1Name: $('p1-name'),
  p2Name: $('p2-name'),
  startBtn: $('start-btn'),
  inningsBadge: $('innings-badge'),
  p1Card: $('p1-card'),
  p2Card: $('p2-card'),
  p1DisplayName: $('p1-display-name'),
  p2DisplayName: $('p2-display-name'),
  p1Score: $('p1-score'),
  p2Score: $('p2-score'),
  p1Balls: $('p1-balls'),
  p2Balls: $('p2-balls'),
  p1Status: $('p1-status'),
  p2Status: $('p2-status'),
  targetBanner: $('target-banner'),
  targetScore: $('target-score'),
  targetNeed: $('target-need'),
  chaseBarContainer: $('chase-bar-container'),
  chaseBar: $('chase-bar'),
  outcomeDisplay: $('outcome-display'),
  outcomeText: $('outcome-text'),
  playBtn: $('play-btn'),
  ballHistory: $('ball-history'),
  commentaryEl: $('commentary'),
  inningsBreak: $('innings-break'),
  inningsSummary: $('innings-summary'),
  targetAnnounce: $('target-announce'),
  continueBtn: $('continue-btn'),
  resultOverlay: $('result-overlay'),
  resultIcon: $('result-icon'),
  resultTitle: $('result-title'),
  resultSummary: $('result-summary'),
  finalP1Name: $('final-p1-name'),
  finalP2Name: $('final-p2-name'),
  finalP1Score: $('final-p1-score'),
  finalP2Score: $('final-p2-score'),
  finalP1Balls: $('final-p1-balls'),
  finalP2Balls: $('final-p2-balls'),
  newGameBtn: $('new-game-btn')
};

// === Outcome Generation ===
function generateOutcome() {
  const rand = Math.random() * 100;
  if (rand < 25) return 0;
  if (rand < 45) return 1;
  if (rand < 60) return 2;
  if (rand < 68) return 3;
  if (rand < 82) return 4;
  if (rand < 90) return 6;
  return 'OUT';
}

function getCommentary(outcome) {
  const lines = commentary[outcome];
  return lines[Math.floor(Math.random() * lines.length)];
}

// === Rendering ===
function render() {
  const p = state.players;

  // Names
  els.p1DisplayName.textContent = p[0].name;
  els.p2DisplayName.textContent = p[1].name;

  // Scores
  els.p1Score.textContent = p[0].score;
  els.p2Score.textContent = p[1].score;
  els.p1Balls.textContent = p[0].balls;
  els.p2Balls.textContent = p[1].balls;

  // Active card
  els.p1Card.classList.toggle('active', state.currentPlayer === 0 && !p[0].isOut);
  els.p2Card.classList.toggle('active', state.currentPlayer === 1 && !p[1].isOut);
  els.p1Card.classList.toggle('out', p[0].isOut);

  // Status
  if (p[0].isOut) {
    els.p1Status.textContent = `Out (${p[0].score})`;
  } else if (state.currentPlayer === 0) {
    els.p1Status.textContent = 'Batting';
  } else {
    els.p1Status.textContent = `${p[0].score} runs`;
  }

  if (state.currentPlayer === 1) {
    els.p2Status.textContent = p[1].isOut ? `Out (${p[1].score})` : 'Batting';
  } else {
    els.p2Status.textContent = 'Waiting';
  }

  // Innings badge
  els.inningsBadge.textContent = state.currentPlayer === 0 ? '1st Innings' : '2nd Innings';

  // Target banner
  if (state.target !== null && state.currentPlayer === 1) {
    els.targetBanner.classList.remove('hidden');
    els.chaseBarContainer.classList.remove('hidden');
    els.targetScore.textContent = state.target;
    const need = state.target - p[1].score;
    els.targetNeed.textContent = need > 0 ? `Need ${need} to win` : 'Target reached!';

    // Chase bar
    const pct = Math.min((p[1].score / state.target) * 100, 100);
    els.chaseBar.style.width = pct + '%';
    if (pct > 80) {
      els.chaseBar.style.background = 'var(--gold-bright)';
    }
  } else {
    els.targetBanner.classList.add('hidden');
    els.chaseBarContainer.classList.add('hidden');
  }
}

function renderBallHistory() {
  els.ballHistory.innerHTML = '';
  const history = state.history[state.currentPlayer];
  history.forEach(outcome => {
    const pip = document.createElement('div');
    pip.className = 'ball-pip';
    if (outcome === 'OUT') {
      pip.classList.add('wicket');
      pip.textContent = 'W';
    } else if (outcome === 0) {
      pip.classList.add('dot');
      pip.textContent = '0';
    } else if (outcome === 4) {
      pip.classList.add('four');
      pip.textContent = '4';
    } else if (outcome === 6) {
      pip.classList.add('six');
      pip.textContent = '6';
    } else {
      pip.classList.add('run');
      pip.textContent = outcome;
    }
    els.ballHistory.appendChild(pip);
  });
}

function showOutcome(outcome) {
  // Clear previous classes
  els.outcomeDisplay.className = 'outcome-display';

  // Force reflow for re-animation
  void els.outcomeDisplay.offsetWidth;

  const key = outcome === 'OUT' ? 'OUT' : outcome;
  els.outcomeDisplay.classList.add(`out-${key}`, 'reveal');
  els.outcomeText.textContent = outcome === 'OUT' ? 'OUT!' : outcome;
}

function pulseScore(playerIdx) {
  const el = playerIdx === 0 ? els.p1Score : els.p2Score;
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
}

// === Game Logic ===
function handlePlay() {
  if (state.animating) return;

  state.animating = true;
  els.playBtn.disabled = true;

  const outcome = generateOutcome();
  const p = state.players[state.currentPlayer];

  p.balls++;
  state.history[state.currentPlayer].push(outcome);

  if (outcome === 'OUT') {
    p.isOut = true;
  } else {
    p.score += outcome;
  }

  // Show outcome with animation
  showOutcome(outcome);
  els.commentaryEl.textContent = getCommentary(outcome);

  if (outcome !== 'OUT' && outcome > 0) {
    pulseScore(state.currentPlayer);
  }

  render();
  renderBallHistory();

  // Check for end conditions
  setTimeout(() => {
    if (outcome === 'OUT') {
      if (state.currentPlayer === 0) {
        // End of first innings
        showInningsBreak();
      } else {
        // Player 2 is out — game over
        showResult();
      }
    } else if (state.currentPlayer === 1 && state.target !== null && p.score >= state.target) {
      // Player 2 wins
      showResult();
    } else {
      state.animating = false;
      els.playBtn.disabled = false;
    }
  }, outcome === 'OUT' ? 800 : 300);
}

function showInningsBreak() {
  state.target = state.players[0].score + 1;
  els.inningsSummary.textContent = `${state.players[0].name} scored ${state.players[0].score} runs off ${state.players[0].balls} balls.`;
  els.targetAnnounce.textContent = `Target: ${state.target} runs`;
  els.inningsBreak.classList.remove('hidden');
}

function startSecondInnings() {
  els.inningsBreak.classList.add('hidden');
  state.currentPlayer = 1;
  state.animating = false;
  els.playBtn.disabled = false;

  // Reset display
  els.outcomeDisplay.className = 'outcome-display';
  els.outcomeText.textContent = '?';
  els.commentaryEl.textContent = `${state.players[1].name} needs ${state.target} runs to win!`;

  render();
  renderBallHistory();
}

function showResult() {
  const p1 = state.players[0];
  const p2 = state.players[1];

  els.finalP1Name.textContent = p1.name;
  els.finalP2Name.textContent = p2.name;
  els.finalP1Score.textContent = p1.score;
  els.finalP2Score.textContent = p2.score;
  els.finalP1Balls.textContent = `(${p1.balls} balls)`;
  els.finalP2Balls.textContent = `(${p2.balls} balls)`;

  // Determine winner
  const cards = els.resultOverlay.querySelectorAll('.final-score-card');
  cards.forEach(c => c.classList.remove('winner'));

  if (p2.score >= state.target) {
    els.resultIcon.textContent = '🏆';
    els.resultTitle.textContent = `${p2.name} Wins!`;
    els.resultSummary.textContent = `Chased down ${state.target} with ${p2.isOut ? 'the last wicket' : 'ease'}!`;
    cards[1].classList.add('winner');
  } else if (p1.score > p2.score) {
    els.resultIcon.textContent = '🏆';
    els.resultTitle.textContent = `${p1.name} Wins!`;
    const margin = p1.score - p2.score;
    els.resultSummary.textContent = `Defended the total by ${margin} runs!`;
    cards[0].classList.add('winner');
  } else {
    els.resultIcon.textContent = '🤝';
    els.resultTitle.textContent = 'Match Tied!';
    els.resultSummary.textContent = `Both players scored ${p1.score} runs. What a contest!`;
  }

  els.resultOverlay.classList.remove('hidden');
}

function resetGame() {
  state.phase = 'SETUP';
  state.currentPlayer = 0;
  state.target = null;
  state.animating = false;
  state.history = [[], []];
  state.players[0] = { name: 'Player 1', score: 0, balls: 0, isOut: false };
  state.players[1] = { name: 'Player 2', score: 0, balls: 0, isOut: false };

  els.resultOverlay.classList.add('hidden');
  els.gameScreen.classList.remove('active');
  els.setupScreen.classList.add('active');
  els.outcomeDisplay.className = 'outcome-display';
  els.outcomeText.textContent = '?';
  els.commentaryEl.textContent = 'Click Play to begin the innings!';
  els.ballHistory.innerHTML = '';
  els.playBtn.disabled = false;
  els.p1Name.value = '';
  els.p2Name.value = '';
}

function startGame() {
  state.players[0].name = els.p1Name.value.trim() || 'Player 1';
  state.players[1].name = els.p2Name.value.trim() || 'Player 2';
  state.phase = 'PLAYER1_BATTING';

  els.setupScreen.classList.remove('active');
  els.gameScreen.classList.add('active');

  render();
  renderBallHistory();
}

// === Event Listeners ===
els.startBtn.addEventListener('click', startGame);
els.playBtn.addEventListener('click', handlePlay);
els.continueBtn.addEventListener('click', startSecondInnings);
els.newGameBtn.addEventListener('click', resetGame);

// Allow Enter key on inputs to start game
els.p1Name.addEventListener('keydown', e => { if (e.key === 'Enter') els.p2Name.focus(); });
els.p2Name.addEventListener('keydown', e => { if (e.key === 'Enter') startGame(); });
