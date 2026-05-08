// ============================================================
// CONFIG — themes with card variants and cover image
// Browser cannot scan folders, so filenames are listed here.
// ============================================================
const THEMES = [
  {
    name: 'Pohádky',
    folder: 'Pohádky',
    cover: 'cover.png',
    cards: {
      babicka: ['babicka_1.png', 'babicka_2.png'],
      fanda:   ['fanda_1.png',   'fanda_2.png'],
      lenka:   ['lenka_1.png',   'lenka_2.png'],
      mamka:   ['mamka_1.png',   'mamka_2.png'],
      michal:  ['michal_1.png',  'michal_2.png'],
      tatka:   ['tatka_1.png',   'tatka_2.png'],
    }
  },
  {
    name: 'Zvířata',
    folder: 'Zvířata',
    cover: 'cover.png',
    cards: {
      babicka: ['babicka_1.png', 'babicka_2.png', 'babicka_3.png'],
      fanda:   ['fanda_1.png',   'fanda_2.png',   'fanda_3.png'],
      lenka:   ['lenka_1.png',   'lenka_2.png',   'lenka_3.png'],
      mamka:   ['mamka_1.png',   'mamka_2.png',   'mamka_3.png'],
      michal:  ['michal_1.png',  'michal_2.png',  'michal_3.png'],
      tatka:   ['tatka_1.png',   'tatka_2.png',   'tatka_3.png'],
    }
  }
];

// ============================================================
// STATE
// ============================================================
let currentTheme = null;
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let isLocked = false;
let evalTimeout = null;

// ============================================================
// INIT
// ============================================================
function initGame() {
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  isLocked = false;

  clearTimeout(evalTimeout);
  clearConfetti();
  hideFeedback();

  document.getElementById('move-count').textContent = '0';
  document.getElementById('win-overlay').classList.add('hidden');

  const label = document.getElementById('theme-label');
  label.textContent = currentTheme.name;
  label.classList.remove('hidden');

  // For each unique card name pick exactly one random variant,
  // then duplicate to make 6 pairs and shuffle the 12 cards.
  const selected = Object.values(currentTheme.cards).map(variants =>
    variants[Math.floor(Math.random() * variants.length)]
  );

  const cardImages = [...selected, ...selected].sort(() => Math.random() - 0.5);
  renderBoard(cardImages);
}

function renderBoard(cardImages) {
  const board = document.getElementById('game-board');
  board.innerHTML = '';
  cardImages.forEach(img => board.appendChild(createCard(img)));
}

function createCard(imgFile) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.image = imgFile;

  const inner = document.createElement('div');
  inner.className = 'card-inner';

  const back = document.createElement('div');
  back.className = 'card-face card-back';
  const backImg = document.createElement('img');
  backImg.src = `témata/${currentTheme.folder}/${currentTheme.cover}`;
  backImg.alt = '';
  back.appendChild(backImg);

  const front = document.createElement('div');
  front.className = 'card-face card-front';
  const frontImg = document.createElement('img');
  frontImg.src = `témata/${currentTheme.folder}/${imgFile}`;
  frontImg.alt = '';
  front.appendChild(frontImg);

  inner.appendChild(back);
  inner.appendChild(front);
  card.appendChild(inner);

  card.addEventListener('click', () => onCardClick(card));
  return card;
}

// ============================================================
// GAMEPLAY
// ============================================================
function onCardClick(card) {
  if (isLocked) return;
  if (card.classList.contains('flipped')) return;
  if (card.classList.contains('matched')) return;

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    isLocked = true;
    moves++;
    document.getElementById('move-count').textContent = moves;
    // Wait for the flip animation to finish before evaluating
    evalTimeout = setTimeout(checkMatch, 620);
  }
}

function checkMatch() {
  const [a, b] = flippedCards;
  const isMatch = a.dataset.image === b.dataset.image;

  if (isMatch) {
    showFeedback('match');
    a.classList.add('matched');
    b.classList.add('matched');
    matchedPairs++;
    flippedCards = [];
    isLocked = false;
    setTimeout(hideFeedback, 1200);

    if (matchedPairs === 6) {
      setTimeout(showWin, 1000);
    }
  } else {
    showFeedback('nomatch');
    evalTimeout = setTimeout(() => {
      a.classList.remove('flipped');
      b.classList.remove('flipped');
      flippedCards = [];
      isLocked = false;
      hideFeedback();
    }, 1500);
  }
}

// ============================================================
// FEEDBACK
// ============================================================
function showFeedback(type) {
  const el = document.getElementById('feedback');
  el.className = 'feedback'; // strip old state classes

  if (type === 'match') {
    el.innerHTML = 'Super, turisto! <span class="emoji-clap">👏</span>';
    el.classList.add('feedback-match');
  } else {
    el.textContent = 'Zkus to znovu';
    el.classList.add('feedback-nomatch');
  }
}

function hideFeedback() {
  document.getElementById('feedback').className = 'feedback hidden';
}

// ============================================================
// WIN
// ============================================================
function showWin() {
  document.getElementById('win-message').textContent =
    `Úspěšně jsem dohrali hru pexeso za ${moves} tahů!`;
  document.getElementById('win-overlay').classList.remove('hidden');
  createConfetti();
}

function createConfetti() {
  const emojis = ['🎉', '⭐', '🌟', '✨', '🎊', '🎈', '🏆', '🌈', '💫'];
  const colors = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#00d2d3', '#1dd1a1', '#ff9f43', '#a29bfe'];

  for (let i = 0; i < 45; i++) {
    const el = document.createElement('div');
    const useEmoji = Math.random() > 0.4;

    if (useEmoji) {
      el.className = 'confetti confetti-emoji';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.fontSize = (Math.random() * 24 + 14) + 'px';
    } else {
      el.className = 'confetti confetti-shape';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.width  = (Math.random() * 14 + 6) + 'px';
      el.style.height = (Math.random() * 14 + 6) + 'px';
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
    }

    el.style.left = (Math.random() * 100) + 'vw';
    el.style.animationDuration = (Math.random() * 2.5 + 1.5) + 's';
    el.style.animationDelay = (Math.random() * 2.5) + 's';
    document.body.appendChild(el);
  }
}

function clearConfetti() {
  document.querySelectorAll('.confetti').forEach(el => el.remove());
}

// ============================================================
// THEME PICKER
// ============================================================
function showThemePicker() {
  const grid = document.getElementById('picker-grid');
  grid.innerHTML = '';

  THEMES.forEach((theme, i) => {
    const card = document.createElement('div');
    card.className = 'picker-card theme-card';
    card.style.animationDelay = (i * 0.1) + 's';

    const label = document.createElement('div');
    label.className = 'theme-card-label';
    label.textContent = theme.name;
    card.appendChild(label);

    const img = document.createElement('img');
    img.src = `témata/${theme.folder}/${theme.cover}`;
    img.alt = theme.name;
    card.appendChild(img);

    card.addEventListener('click', () => {
      currentTheme = theme;
      document.getElementById('picker-overlay').classList.add('hidden');
      initGame();
    });

    grid.appendChild(card);
  });

  document.getElementById('picker-overlay').classList.remove('hidden');
}

// ============================================================
// PLAY AGAIN
// ============================================================
document.getElementById('play-again-btn').addEventListener('click', showThemePicker);

// Kick off with the theme picker!
showThemePicker();
