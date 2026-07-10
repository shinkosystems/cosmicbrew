// @sos-edit: false
/**
 * Cosmic Brew — O Ritual das Essências
 * Engine do Jogo v2.0 (Original, não plágio)
 */

// ================================================================
// CONFIGURAÇÕES DO JOGO
// ================================================================
const GAME_CONFIG = {
    maxBallsPerTube: 4,
    cupFraction: 0.68, // Fração da altura do cálice que é a área da taça

    // Essências Elementais (com símbolos únicos para diferenciação visual)
    colors: [
        { id: 1, name: 'Fogo',      symbol: '🔥', primary: '#d50000', light: '#ff8a80' },
        { id: 2, name: 'Magma',     symbol: '🌋', primary: '#ff6d00', light: '#ffd180' },
        { id: 3, name: 'Luz',       symbol: '✦',  primary: '#ffd600', light: '#ffff8d' },
        { id: 4, name: 'Natureza',  symbol: '✿',  primary: '#00c853', light: '#b9f6ca' },
        { id: 5, name: 'Gelo',      symbol: '❄',  primary: '#00e5ff', light: '#84ffff' },
        { id: 6, name: 'Raio',      symbol: '⚡', primary: '#2962ff', light: '#82b1ff' },
        { id: 7, name: 'Vórtice',   symbol: '◉',  primary: '#aa00ff', light: '#ea80fc' },
        { id: 8, name: 'Cosmos',    symbol: '☽',  primary: '#cfd8dc', light: '#ffffff' }
    ],

    // Guardiões do Cosmos — 1 por essência
    guardians: {
        1: { name: 'Guardião das Chamas',    seal: '🔥' },
        2: { name: 'Guardião do Magma',       seal: '🌋' },
        3: { name: 'Guardião da Luz Eterna',  seal: '✨' },
        4: { name: 'Guardião da Floresta',    seal: '🌿' },
        5: { name: 'Guardião do Gelo Eterno', seal: '❄️' },
        6: { name: 'Guardião do Trovão',      seal: '⚡' },
        7: { name: 'Guardião do Vórtice',     seal: '🌀' },
        8: { name: 'Guardião do Cosmos',      seal: '🌌' }
    },

    // Províncias — nome e narrativas por dificuldade
    provinces: {
        easy:   { name: 'Floresta dos Sussurros', narratives: [
            'Os espíritos da floresta aguardam a ordenação sagrada...',
            'As folhas mágicas sussurram: ordene as essências e desperte o Guardião...',
            'A magia verde pulsa nos cálices de jade ancestral...'
        ]},
        medium: { name: 'Cavernas de Cristal', narratives: [
            'Nas profundezas cristalinas, as essências se entrelaçam em caos...',
            'Os cristais cantam a melodia do desalinhamento. Restaure a ordem!',
            'As cavernas guardam segredos antigos. O Guardião dorme profundamente...'
        ]},
        hard:   { name: 'Cosmos Infinito', narratives: [
            'O cosmos em desequilíbrio aguarda o Mago Supremo. Haverá um cálice selado...',
            'As estrelas choran enquanto as essências colidem. Um cálice está bloqueado!',
            'No coração do universo, o caos reina. Quebre o selo e desperte o Guardião!'
        ]}
    },

    difficulties: {
        easy:   { colorsCount: 4, extraTubes: 2 },
        medium: { colorsCount: 6, extraTubes: 2 },
        hard:   { colorsCount: 8, extraTubes: 2 }
    }
};

// ================================================================
// GERENCIADOR DE ÁUDIO (Sintetizador Procedural)
// ================================================================
const AudioManager = {
    ctx: null,

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    playSelect() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    },

    playDrop() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(261.63, this.ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    },

    playError() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.setValueAtTime(120, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.25);
    },

    playVictory() {
        this.init();
        const now = this.ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'sine';
            osc.frequency.value = freq;
            const noteStart = now + idx * 0.1;
            gain.gain.setValueAtTime(0, now);
            gain.gain.setValueAtTime(0.15, noteStart);
            gain.gain.exponentialRampToValueAtTime(0.01, noteStart + 0.4);
            osc.start(noteStart);
            osc.stop(noteStart + 0.4);
        });
    }
};

// ================================================================
// ESTADO GLOBAL DO JOGO
// ================================================================
const GameState = {
    difficulty: 'easy',
    level: 1,
    tubes: [],
    selectedTubeIndex: null,
    history: [],
    movesCount: 0,
    startTime: null,
    timerInterval: null,
    timeElapsed: 0,
    isPlaying: false,

    // Mecânica de Cálices Bloqueados (exclusiva Cosmic Brew)
    lockedTubes: {}, // { lockedTubeIdx: unlockerTubeIdx }

    // Guardião do nível atual
    levelGuardian: null,

    // Configurações do Canvas
    canvas: null,
    ctx: null,
    width: 800,
    height: 500,
    tubePositions: [],
    
    // Animação de inclinação e derramamento (activePour)
    activePour: null, // { fromIdx, toIdx, color, amount, elapsed, duration }
    
    confetti: [],
    shakeTubes: {},

    // Campo estelar animado no canvas
    stars: [],
    starTimestamp: 0
};

// ================================================================
// INICIALIZAÇÃO
// ================================================================
window.addEventListener('DOMContentLoaded', () => {
    initDOM();
    initCanvas();
    setupEventListeners();
    createStarFieldCSS(); // Injeta campo estelar CSS no menu
    initAdRotator();
});

function initDOM() {
    GameState.canvas = document.getElementById('game-canvas');
    GameState.ctx = GameState.canvas.getContext('2d');
}

function initCanvas() {
    const canvas = GameState.canvas;
    const rect = canvas.parentNode.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    GameState.width = rect.width || 800;
    GameState.height = rect.height || 500;
    canvas.width = GameState.width * dpr;
    canvas.height = GameState.height * dpr;
    canvas.style.width = `${GameState.width}px`;
    canvas.style.height = `${GameState.height}px`;
    GameState.ctx.scale(dpr, dpr);

    // Gera estrelas do canvas (posições fixas, animadas por opacity)
    GameState.stars = Array.from({ length: 160 }, () => ({
        x: Math.random() * GameState.width,
        y: Math.random() * GameState.height,
        r: Math.random() * 1.4 + 0.3,
        baseOpacity: Math.random() * 0.5 + 0.2,
        twinkleSpeed: Math.random() * 0.025 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2
    }));
}

// ================================================================
// EVENT LISTENERS
// ================================================================
function setupEventListeners() {
    window.addEventListener('resize', () => {
        initCanvas();
        recalculateLayout();
    });

    document.querySelectorAll('.btn-difficulty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.btn-difficulty').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            GameState.difficulty = e.currentTarget.dataset.difficulty;
        });
    });

    document.getElementById('btn-play').addEventListener('click', () => {
        AudioManager.init();
        showScreen('game-screen');
        startGame();
    });

    document.getElementById('btn-home').addEventListener('click', () => {
        stopTimer();
        showScreen('start-screen');
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
        startGame();
    });

    document.getElementById('btn-undo').addEventListener('click', () => {
        performUndo();
    });

    document.getElementById('btn-shuffle').addEventListener('click', () => {
        performShuffle();
    });

    document.getElementById('btn-next-level').addEventListener('click', () => {
        document.getElementById('victory-modal').classList.remove('active');
        GameState.level++;
        startGame();
    });

    GameState.canvas.addEventListener('click', handleCanvasClick);
    GameState.canvas.addEventListener('touchstart', handleCanvasTouch, { passive: true });
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// ================================================================
// DIFICULDADE DINÂMICA E ESCALÁVEL POR FASE (PROGRESSÃO)
// ================================================================
function getDifficultyConfig(difficulty, level) {
    let colorsCount = 4;
    let extraTubes = 2;
    let lockedCount = 0;

    if (difficulty === 'easy') {
        if (level === 1) colorsCount = 3;
        else if (level <= 3) colorsCount = 4;
        else if (level <= 6) colorsCount = 5;
        else colorsCount = 6;
    } else if (difficulty === 'medium') {
        if (level <= 2) colorsCount = 5;
        else if (level <= 5) colorsCount = 6;
        else colorsCount = 7;

        // Cadeados mágicos a partir do nível 4
        if (level >= 4) lockedCount = 1;
    } else { // hard
        if (level <= 2) {
            colorsCount = 7;
            lockedCount = 1;
        } else {
            colorsCount = 8;
            lockedCount = 2;
        }
    }
    return { colorsCount, extraTubes, lockedCount };
}

// ================================================================
// INICIALIZA PARTIDA
// ================================================================
function startGame() {
    GameState.movesCount = 0;
    GameState.timeElapsed = 0;
    GameState.history = [];
    GameState.selectedTubeIndex = null;
    GameState.isPlaying = true;
    GameState.confetti = [];
    GameState.shakeTubes = {};
    GameState.lockedTubes = {};
    GameState.activePour = null;

    // Configuração de dificuldade progressiva
    const config = getDifficultyConfig(GameState.difficulty, GameState.level);

    // Atribui guardião ao nível (baseado no nível e dificuldade)
    const guardianId = ((GameState.level - 1) % config.colorsCount) + 1;
    GameState.levelGuardian = GAME_CONFIG.guardians[guardianId];

    // Exibe número do Ritual em algarismos romanos
    document.getElementById('current-level').innerText = toRomanNumeral(GameState.level);
    document.getElementById('moves-count').innerText = '0';
    document.getElementById('btn-undo').disabled = true;

    // Exibe narrativa da província
    const province = GAME_CONFIG.provinces[GameState.difficulty];
    const narratives = province.narratives;
    const narrative = narratives[(GameState.level - 1) % narratives.length];
    const narrativeEl = document.getElementById('narrative-text');
    if (narrativeEl) narrativeEl.innerText = narrative;

    generateLevel();
    recalculateLayout();
    startTimer();
    requestAnimationFrame(gameLoop);
}

// ================================================================
// GERAÇÃO DE NÍVEL
// ================================================================
function generateLevel() {
    const config = getDifficultyConfig(GameState.difficulty, GameState.level);
    const colorsCount = config.colorsCount;
    const activeColors = [...GAME_CONFIG.colors].slice(0, colorsCount);

    // Cria e embaralha as poções elementais (Fisher-Yates)
    let allLiquids = [];
    activeColors.forEach(color => {
        for (let i = 0; i < GAME_CONFIG.maxBallsPerTube; i++) {
            allLiquids.push({ ...color });
        }
    });
    for (let i = allLiquids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allLiquids[i], allLiquids[j]] = [allLiquids[j], allLiquids[i]];
    }

    // Distribui nos cálices
    GameState.tubes = [];
    for (let t = 0; t < colorsCount; t++) {
        const tubeLiquids = [];
        for (let b = 0; b < GAME_CONFIG.maxBallsPerTube; b++) {
            tubeLiquids.push(allLiquids.pop());
        }
        GameState.tubes.push(tubeLiquids);
    }

    // Cálices extras (vazios)
    for (let t = 0; t < config.extraTubes; t++) {
        GameState.tubes.push([]);
    }

    // MECÂNICA EXCLUSIVA: Cálices Bloqueados Dinâmicos
    if (config.lockedCount > 0) {
        for (let l = 0; l < config.lockedCount; l++) {
            const lockedIdx = 2 + l;
            const unlockerIdx = 0 + l;
            GameState.lockedTubes[lockedIdx] = unlockerIdx;
        }
    }
}

// ================================================================
// LAYOUT — Calcula posições dos cálices
// ================================================================
function recalculateLayout() {
    const numTubes = GameState.tubes.length;
    GameState.tubePositions = [];

    const useTwoRows = numTubes > 7;
    const maxTubesPerRow = useTwoRows ? Math.ceil(numTubes / 2) : numTubes;

    const tubeWidth = Math.min(55, GameState.width / (maxTubesPerRow * 1.5));
    const tubeHeight = tubeWidth * 3.6; // Altura total do cálice (cup + stem + base)
    const ballRadius = tubeWidth * 0.38;

    if (useTwoRows) {
        const row1Count = Math.ceil(numTubes / 2);
        const row2Count = numTubes - row1Count;

        const startX1 = (GameState.width - (row1Count * tubeWidth + (row1Count - 1) * (tubeWidth * 0.6))) / 2;
        const y1 = GameState.height * 0.18;
        for (let i = 0; i < row1Count; i++) {
            GameState.tubePositions.push({
                x: startX1 + i * (tubeWidth * 1.6) + tubeWidth / 2,
                y: y1, width: tubeWidth, height: tubeHeight, ballRadius
            });
        }

        const startX2 = (GameState.width - (row2Count * tubeWidth + (row2Count - 1) * (tubeWidth * 0.6))) / 2;
        const y2 = GameState.height * 0.55;
        for (let i = 0; i < row2Count; i++) {
            GameState.tubePositions.push({
                x: startX2 + i * (tubeWidth * 1.6) + tubeWidth / 2,
                y: y2, width: tubeWidth, height: tubeHeight, ballRadius
            });
        }
    } else {
        const startX = (GameState.width - (numTubes * tubeWidth + (numTubes - 1) * (tubeWidth * 0.6))) / 2;
        const y = GameState.height * 0.3;
        for (let i = 0; i < numTubes; i++) {
            GameState.tubePositions.push({
                x: startX + i * (tubeWidth * 1.6) + tubeWidth / 2,
                y, width: tubeWidth, height: tubeHeight, ballRadius
            });
        }
    }
}

// ================================================================
// TIMER
// ================================================================
function startTimer() {
    stopTimer();
    GameState.startTime = Date.now();
    GameState.timerInterval = setInterval(() => {
        GameState.timeElapsed = Math.floor((Date.now() - GameState.startTime) / 1000);
        updateTimerDisplay();
    }, 1000);
}

function stopTimer() {
    if (GameState.timerInterval) {
        clearInterval(GameState.timerInterval);
        GameState.timerInterval = null;
    }
}

function updateTimerDisplay() {
    const m = Math.floor(GameState.timeElapsed / 60).toString().padStart(2, '0');
    const s = (GameState.timeElapsed % 60).toString().padStart(2, '0');
    document.getElementById('game-timer').innerText = `${m}:${s}`;
}

// ================================================================
// INPUT — Clique e Toque
// ================================================================
function handleCanvasTouch(e) {
    if (e.touches.length > 0) {
        const touch = e.touches[0];
        const rect = GameState.canvas.getBoundingClientRect();
        processSelectionAt(touch.clientX - rect.left, touch.clientY - rect.top);
    }
}

function handleCanvasClick(e) {
    const rect = GameState.canvas.getBoundingClientRect();
    processSelectionAt(e.clientX - rect.left, e.clientY - rect.top);
}

function processSelectionAt(clickX, clickY) {
    if (!GameState.isPlaying || GameState.activePour) return;

    let clickedTubeIndex = -1;
    for (let i = 0; i < GameState.tubePositions.length; i++) {
        const pos = GameState.tubePositions[i];
        const cupH = pos.height * GAME_CONFIG.cupFraction;
        if (
            clickX >= pos.x - pos.width * 0.7 &&
            clickX <= pos.x + pos.width * 0.7 &&
            clickY >= pos.y - 50 &&
            clickY <= pos.y + cupH + 20
        ) {
            clickedTubeIndex = i;
            break;
        }
    }

    if (clickedTubeIndex === -1) return;
    handleTubeInteraction(clickedTubeIndex);
}

// ================================================================
// LÓGICA DE MOVIMENTAÇÃO DE LÍQUIDOS (POURING)
// ================================================================

function getConsecutiveTopBallsCount(tube) {
    if (tube.length === 0) return 0;
    const topColorId = tube[tube.length - 1].id;
    let count = 0;
    for (let i = tube.length - 1; i >= 0; i--) {
        if (tube[i].id === topColorId) count++;
        else break;
    }
    return count;
}

function handleTubeInteraction(index) {
    const selectedIdx = GameState.selectedTubeIndex;

    // MECÂNICA EXCLUSIVA: Cálice Bloqueado não pode ser selecionado nem ser destino
    if (isTubeLocked(index)) {
        AudioManager.playError();
        triggerShake(index);
        if (selectedIdx !== null) {
            GameState.selectedTubeIndex = null;
        }
        return;
    }

    // 1. Selecionar cálice de origem
    if (selectedIdx === null) {
        const tube = GameState.tubes[index];
        if (tube.length > 0) {
            GameState.selectedTubeIndex = index;
            AudioManager.playSelect();
        }
    }
    // 2. Desmarcar ao clicar no mesmo cálice
    else if (selectedIdx === index) {
        GameState.selectedTubeIndex = null;
        AudioManager.playDrop();
    }
    // 3. Derramar líquido para outro cálice
    else {
        const sourceTube = GameState.tubes[selectedIdx];
        const targetTube = GameState.tubes[index];

        const countToMove = getConsecutiveTopBallsCount(sourceTube);
        const spaceAvailable = GAME_CONFIG.maxBallsPerTube - targetTube.length;
        const actualMoveCount = Math.min(countToMove, spaceAvailable);

        if (actualMoveCount > 0 && isValidMove(sourceTube, targetTube)) {
            GameState.history.push({ from: selectedIdx, to: index, count: actualMoveCount });
            document.getElementById('btn-undo').disabled = false;

            // Inicia animação de derramar poção (activePour)
            GameState.activePour = {
                fromIdx: selectedIdx,
                toIdx: index,
                color: sourceTube[sourceTube.length - 1], // Cor sendo derramada
                amount: actualMoveCount,
                elapsed: 0,
                duration: 900 // Duração da animação (inclinação + derramamento)
            };

            GameState.isPlaying = false; // Bloqueia cliques temporariamente
            GameState.selectedTubeIndex = null;
            AudioManager.playDrop();
        } else {
            AudioManager.playError();
            triggerShake(index);
            GameState.selectedTubeIndex = null;
        }
    }
}

// Validação das regras
function isValidMove(source, target) {
    if (source.length === 0) return false;
    if (target.length >= GAME_CONFIG.maxBallsPerTube) return false;
    if (target.length === 0) return true;
    return source[source.length - 1].id === target[target.length - 1].id;
}

// ================================================================
// DESFAZER (UNDO)
// ================================================================
function performUndo() {
    if (GameState.history.length === 0 || !GameState.isPlaying || GameState.activePour) return;
    const lastMove = GameState.history.pop();
    const srcTube = GameState.tubes[lastMove.to];
    const tgtTube = GameState.tubes[lastMove.from];
    const countToReturn = lastMove.count || 1;

    for (let i = 0; i < countToReturn; i++) {
        if (srcTube.length > 0) {
            const ball = srcTube.pop();
            tgtTube.push(ball);
        }
    }

    GameState.selectedTubeIndex = null;
    GameState.movesCount++;
    document.getElementById('moves-count').innerText = GameState.movesCount;
    AudioManager.playDrop();
    if (GameState.history.length === 0) {
        document.getElementById('btn-undo').disabled = true;
    }
}

// ================================================================
// REDISTRIBUIR (SHUFFLE)
// ================================================================
function performShuffle() {
    if (!GameState.isPlaying || GameState.activePour) return;
    let allCurrentBalls = [];
    GameState.tubes.forEach(tube => allCurrentBalls.push(...tube));
    if (allCurrentBalls.length === 0) return;

    const ballsPerTube = GAME_CONFIG.maxBallsPerTube;
    const filledTubesCount = Math.floor(allCurrentBalls.length / ballsPerTube);

    for (let i = allCurrentBalls.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allCurrentBalls[i], allCurrentBalls[j]] = [allCurrentBalls[j], allCurrentBalls[i]];
    }

    GameState.tubes = GameState.tubes.map((_, idx) => {
        const tube = [];
        if (idx < filledTubesCount) {
            for (let b = 0; b < ballsPerTube; b++) {
                if (allCurrentBalls.length > 0) tube.push(allCurrentBalls.pop());
            }
        } else {
            while (allCurrentBalls.length > 0 && tube.length < ballsPerTube) {
                tube.push(allCurrentBalls.pop());
            }
        }
        return tube;
    });

    GameState.selectedTubeIndex = null;
    GameState.movesCount += 5;
    document.getElementById('moves-count').innerText = GameState.movesCount;
    AudioManager.playSelect();
}

// Tremor de cálice
function triggerShake(index) {
    GameState.shakeTubes[index] = { time: 0, duration: 220, magnitude: 8 };
}

// ================================================================
// VERIFICAÇÃO DE VITÓRIA
// ================================================================
function checkVictory() {
    let win = true;

    for (let i = 0; i < GameState.tubes.length; i++) {
        const tube = GameState.tubes[i];
        if (tube.length === 0) continue;

        if (tube.length !== GAME_CONFIG.maxBallsPerTube) {
            win = false;
            continue;
        }

        const firstColorId = tube[0].id;
        const allSame = tube.every(ball => ball.id === firstColorId);

        if (allSame) {
            checkAndUnlockTubes(i);
        } else {
            win = false;
        }
    }

    if (win) handleVictory();
}

function handleVictory() {
    GameState.isPlaying = false;
    stopTimer();
    AudioManager.playVictory();
    createConfetti();

    const guardian = GameState.levelGuardian || GAME_CONFIG.guardians[1];
    document.getElementById('guardian-name').innerText = guardian.name;
    document.getElementById('guardian-seal').innerText = guardian.seal;
    document.getElementById('final-moves').innerText = GameState.movesCount;
    const m = Math.floor(GameState.timeElapsed / 60).toString().padStart(2, '0');
    const s = (GameState.timeElapsed % 60).toString().padStart(2, '0');
    document.getElementById('final-time').innerText = `${m}:${s}`;

    setTimeout(() => {
        document.getElementById('victory-modal').classList.add('active');
    }, 700);
}

// ================================================================
// CONFETE
// ================================================================
function createConfetti() {
    const colors = ['#d50000', '#ff6d00', '#ffd600', '#00c853', '#00e5ff', '#2962ff', '#aa00ff', '#cfd8dc'];
    for (let i = 0; i < 160; i++) {
        GameState.confetti.push({
            x: Math.random() * GameState.width,
            y: -10 - Math.random() * 120,
            radius: Math.random() * 5 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: Math.random() * 4 - 2,
            vy: Math.random() * 5 + 2,
            angle: Math.random() * 360,
            spin: Math.random() * 10 - 5
        });
    }
}

// ================================================================
// LOOP PRINCIPAL (60fps)
// ================================================================
let lastTime = 0;
function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = timestamp - lastTime;
    lastTime = timestamp;
    GameState.starTimestamp = timestamp;

    updateAnimations(dt);
    render();

    if (GameState.isPlaying || GameState.activePour || GameState.confetti.length > 0) {
        requestAnimationFrame(gameLoop);
    }
}

// ================================================================
// ANIMAÇÕES
// ================================================================
function updateAnimations(dt) {
    // 1. Shakes
    for (const idx in GameState.shakeTubes) {
        const shake = GameState.shakeTubes[idx];
        shake.time += dt;
        if (shake.time >= shake.duration) delete GameState.shakeTubes[idx];
    }

    // 2. Animação de Derramar Poção (Active Pour)
    if (GameState.activePour) {
        const activePour = GameState.activePour;
        activePour.elapsed += dt;
        if (activePour.elapsed >= activePour.duration) {
            // Efetiva a transferência de líquido no estado físico após fim da animação
            const sourceTube = GameState.tubes[activePour.fromIdx];
            const targetTube = GameState.tubes[activePour.toIdx];

            for (let i = 0; i < activePour.amount; i++) {
                if (sourceTube.length > 0) {
                    const item = sourceTube.pop();
                    targetTube.push(item);
                }
            }

            // Desbloqueia outros cálices
            if (targetTube.length === GAME_CONFIG.maxBallsPerTube) {
                const firstColorId = targetTube[0].id;
                const isComplete = targetTube.every(b => b.id === firstColorId);
                if (isComplete) {
                    checkAndUnlockTubes(activePour.toIdx);
                }
            }

            GameState.movesCount++;
            document.getElementById('moves-count').innerText = GameState.movesCount;

            checkVictory();

            GameState.activePour = null;
            if (!document.getElementById('victory-modal').classList.contains('active')) {
                GameState.isPlaying = true;
            }
        }
    }

    // 3. Confetes
    if (GameState.confetti.length > 0) {
        GameState.confetti.forEach((p, idx) => {
            p.x += p.vx; p.y += p.vy; p.angle += p.spin;
            if (p.y > GameState.height) GameState.confetti.splice(idx, 1);
        });
    }
}

// ================================================================
// RENDERIZAÇÃO
// ================================================================
function render() {
    const ctx = GameState.ctx;
    ctx.clearRect(0, 0, GameState.width, GameState.height);

    // 1. Campo estelar animado
    drawStarField(ctx, GameState.starTimestamp);

    // 2. Cálices
    GameState.tubePositions.forEach((pos, idx) => {
        const tube = GameState.tubes[idx];
        const isSelected = GameState.selectedTubeIndex === idx;
        const isLocked = isTubeLocked(idx);

        let isComplete = false;
        if (tube.length === GAME_CONFIG.maxBallsPerTube) {
            const firstColorId = tube[0].id;
            isComplete = tube.every(b => b.id === firstColorId);
        }

        let shakeOffset = 0;
        if (GameState.shakeTubes[idx]) {
            const shake = GameState.shakeTubes[idx];
            shakeOffset = Math.sin(shake.time * 0.08) * shake.magnitude * (1 - shake.time / shake.duration);
        }

        let yOffset = isSelected ? -14 : 0; // Float selected tube

        const drawX = pos.x + shakeOffset;
        const drawY = pos.y + yOffset;

        ctx.save();

        // Se o cálice for o de origem na transferência atual, inclina ele fisicamente
        let p = 0;
        if (GameState.activePour && GameState.activePour.fromIdx === idx) {
            const activePour = GameState.activePour;
            p = activePour.elapsed / activePour.duration;
            if (p > 1) p = 1;

            const maxTilt = 72 * Math.PI / 180;
            const tgtPos = GameState.tubePositions[activePour.toIdx];
            const direction = tgtPos.x > pos.x ? 1 : -1;

            let angle = 0;
            if (p < 0.2) {
                angle = (p / 0.2) * maxTilt * direction;
            } else if (p < 0.8) {
                angle = maxTilt * direction;
            } else {
                angle = (1 - (p - 0.8) / 0.2) * maxTilt * direction;
            }

            // Rotaciona ao redor da boca superior do cálice (centro do topo)
            ctx.translate(drawX, drawY);
            ctx.rotate(angle);
            ctx.translate(-drawX, -drawY);
        }

        // Desenha o cálice físico (suporte, taça, vidro)
        drawTube(ctx, drawX, drawY, pos.width, pos.height, isSelected, isComplete, isLocked);

        // Desenha as camadas de líquidos com clipping e ondas
        drawLiquid(ctx, drawX, drawY, pos.width, pos.height, tube, GameState.activePour, idx, p, GameState.starTimestamp);

        ctx.restore();
    });

    // 3. Desenhar feixe de derramamento (pouring stream) por cima dos copos
    if (GameState.activePour) {
        const activePour = GameState.activePour;
        const p = activePour.elapsed / activePour.duration;
        
        if (p >= 0.2 && p < 0.8) {
            const pourProgress = (p - 0.2) / 0.6;
            const srcPos = GameState.tubePositions[activePour.fromIdx];
            const tgtPos = GameState.tubePositions[activePour.toIdx];
            const targetTube = GameState.tubes[activePour.toIdx];

            const maxTilt = 72 * Math.PI / 180;
            const direction = tgtPos.x > srcPos.x ? 1 : -1;
            const angle = maxTilt * direction;

            // Ponto de origem do líquido no bico do cálice inclinado
            const lipX = srcPos.x + direction * (srcPos.width / 2) * Math.cos(angle);
            const lipY = srcPos.y + direction * (srcPos.width / 2) * Math.sin(angle);

            // Ponto de destino do líquido na boca ou superfície do alvo
            const cupBottom = tgtPos.y + tgtPos.height * GAME_CONFIG.cupFraction;
            const slotH = (tgtPos.height * GAME_CONFIG.cupFraction) / 4;
            const targetLiquidTopY = cupBottom - (targetTube.length + pourProgress * activePour.amount) * slotH;

            drawPouringStream(ctx, lipX, lipY, tgtPos.x, targetLiquidTopY, activePour.color);
        }
    }

    // 4. Confetes de vitória
    if (GameState.confetti.length > 0) {
        GameState.confetti.forEach(p => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.angle * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.radius, -p.radius / 2, p.radius * 2, p.radius);
            ctx.restore();
        });
    }
}

// ================================================================
// DESENHO DO CÁLICE (Vidro e Suporte)
// ================================================================
function drawTube(ctx, x, y, width, height, isSelected, isComplete, isLocked) {
    ctx.save();

    const cupH  = height * GAME_CONFIG.cupFraction;
    const stemH = height * 0.20;
    const stemW = width * 0.16;
    const baseW = width * 0.85;
    const r = width * 0.44;

    // Cores baseadas no estado
    let strokeColor = 'rgba(212, 175, 55, 0.30)';
    let glowColor   = 'rgba(0,0,0,0)';
    let strokeWidth = 2.5;
    let fillAlpha   = 0.04;

    if (isLocked) {
        strokeColor = 'rgba(100, 80, 40, 0.45)';
        fillAlpha   = 0.02;
    } else if (isSelected) {
        strokeColor = '#d4af37';
        glowColor   = 'rgba(212, 175, 55, 0.55)';
        strokeWidth = 4;
        fillAlpha   = 0.08;
    } else if (isComplete) {
        strokeColor = '#00e676';
        glowColor   = 'rgba(0, 230, 118, 0.4)';
        strokeWidth = 3.5;
        fillAlpha   = 0.08;
    }

    if (glowColor !== 'rgba(0,0,0,0)') {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 22;
    } else {
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 8;
    }

    // --- CORPO DO CÁLICE (taça) ---
    ctx.beginPath();
    ctx.moveTo(x - width / 2, y);
    ctx.lineTo(x - width / 2, y + cupH - r);
    ctx.arcTo(x - width / 2, y + cupH, x + width / 2, y + cupH, r);
    ctx.arcTo(x + width / 2, y + cupH, x + width / 2, y, r);
    ctx.lineTo(x + width / 2, y);

    const glassGrad = ctx.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
    glassGrad.addColorStop(0, `rgba(212, 175, 55, ${fillAlpha})`);
    glassGrad.addColorStop(0.5, `rgba(255, 240, 180, ${fillAlpha * 2})`);
    glassGrad.addColorStop(1, `rgba(212, 175, 55, ${fillAlpha})`);
    ctx.fillStyle = glassGrad;
    ctx.fill();

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();

    // --- HASTE DO CÁLICE ---
    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    ctx.moveTo(x - stemW / 2, y + cupH);
    ctx.lineTo(x - stemW * 0.35, y + cupH + stemH * 0.6);
    ctx.lineTo(x - stemW * 0.35, y + cupH + stemH);
    ctx.lineTo(x + stemW * 0.35, y + cupH + stemH);
    ctx.lineTo(x + stemW * 0.35, y + cupH + stemH * 0.6);
    ctx.lineTo(x + stemW / 2, y + cupH);
    ctx.closePath();
    ctx.fillStyle = `rgba(212, 175, 55, ${fillAlpha * 1.5})`;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth * 0.6;
    ctx.stroke();

    // --- BASE DO CÁLICE ---
    ctx.beginPath();
    ctx.ellipse(x, y + cupH + stemH, baseW / 2, height * 0.04, 0, 0, 2 * Math.PI);
    ctx.fillStyle = `rgba(212, 175, 55, ${fillAlpha * 1.5})`;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth * 0.7;
    ctx.stroke();

    // --- BORDA SUPERIOR (rim) ---
    ctx.beginPath();
    ctx.ellipse(x, y, width / 2 + 2, 4, 0, 0, 2 * Math.PI);
    ctx.fillStyle = `rgba(255, 240, 150, ${fillAlpha * 2})`;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth * 0.8;
    ctx.stroke();

    // --- REFLEXO DE VIDRO ---
    ctx.beginPath();
    ctx.moveTo(x - width / 2 + 5, y + 8);
    ctx.lineTo(x - width / 2 + 5, y + cupH * 0.8);
    ctx.strokeStyle = 'rgba(255, 240, 150, 0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // --- CADEADO (cálice bloqueado) ---
    if (isLocked) {
        drawLock(ctx, x, y + cupH * 0.38, width * 0.36);
    }

    ctx.restore();
}

// ================================================================
// DESENHO DOS LÍQUIDOS DENTRO DOS CÁLICES (Potions)
// ================================================================
function drawLiquid(ctx, x, y, width, height, tube, activePour, idx, p, timestamp) {
    const cupH = height * GAME_CONFIG.cupFraction;
    const cupBottom = y + cupH;
    const slotH = cupH / 4;
    const r = width * 0.44;

    ctx.save();
    
    // 1. Clipping do líquido para seguir a curvatura das paredes da taça
    ctx.beginPath();
    ctx.moveTo(x - width / 2 + 2.5, y + 2.5);
    ctx.lineTo(x - width / 2 + 2.5, y + cupH - r);
    ctx.arcTo(x - width / 2 + 2.5, y + cupH - 2.5, x + width / 2 - 2.5, y + cupH - 2.5, r - 2.5);
    ctx.arcTo(x + width / 2 - 2.5, y + cupH - 2.5, x + width / 2 - 2.5, y + 2.5, r - 2.5);
    ctx.lineTo(x + width / 2 - 2.5, y + 2.5);
    ctx.closePath();
    ctx.clip();

    // 2. Calcula as alturas das camadas temporárias se houver transferência ativa
    let liquidsToRender = [];

    if (activePour && idx === activePour.fromIdx) {
        // Copo de origem: derramando
        let pourProgress = 0;
        if (p >= 0.2 && p < 0.8) pourProgress = (p - 0.2) / 0.6;
        else if (p >= 0.8) pourProgress = 1;

        const drainAmount = activePour.amount * pourProgress;
        const remainingUnits = tube.length - drainAmount;

        for (let i = 0; i < tube.length; i++) {
            const color = tube[i];
            if (i < Math.floor(remainingUnits)) {
                liquidsToRender.push({ color, height: 1 });
            } else if (i === Math.floor(remainingUnits)) {
                const fraction = remainingUnits - Math.floor(remainingUnits);
                if (fraction > 0) {
                    liquidsToRender.push({ color, height: fraction });
                }
            }
        }
    } else if (activePour && idx === activePour.toIdx) {
        // Copo de destino: enchendo
        let pourProgress = 0;
        if (p >= 0.2 && p < 0.8) pourProgress = (p - 0.2) / 0.6;
        else if (p >= 0.8) pourProgress = 1;

        const fillAmount = activePour.amount * pourProgress;

        // Desenha primeiro o que já estava lá
        for (let i = 0; i < tube.length; i++) {
            liquidsToRender.push({ color: tube[i], height: 1 });
        }
        // Desenha a quantidade fluindo do topo
        if (fillAmount > 0) {
            liquidsToRender.push({ color: activePour.color, height: fillAmount });
        }
    } else {
        // Estado estático normal
        for (let i = 0; i < tube.length; i++) {
            liquidsToRender.push({ color: tube[i], height: 1 });
        }
    }

    // 3. Renderiza as camadas de líquido da base ao topo
    let currentY = cupBottom;
    for (let i = 0; i < liquidsToRender.length; i++) {
        const item = liquidsToRender[i];
        const layerH = item.height * slotH;
        const bottomY = currentY;
        const topY = currentY - layerH;
        currentY = topY;

        // Cria gradiente 3D para o líquido parecer viscoso
        const liquidGrad = ctx.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
        liquidGrad.addColorStop(0, adjustColorBrightness(item.color.primary, -15));
        liquidGrad.addColorStop(0.3, item.color.primary);
        liquidGrad.addColorStop(0.7, item.color.light);
        liquidGrad.addColorStop(1, adjustColorBrightness(item.color.primary, -25));

        ctx.fillStyle = liquidGrad;

        if (i === liquidsToRender.length - 1) {
            // Onda animada no topo do líquido
            ctx.beginPath();
            ctx.moveTo(x - width, bottomY);
            ctx.lineTo(x - width, topY);

            const waveHeight = 2.4;
            const waveSpeed = 0.007;
            const phase = (timestamp || 0) * waveSpeed;

            for (let wx = x - width; wx <= x + width; wx += 2) {
                const wy = topY + Math.sin((wx - x) * 0.15 + phase) * waveHeight;
                ctx.lineTo(wx, wy);
            }
            ctx.lineTo(x + width, bottomY);
            ctx.closePath();
            ctx.fill();

            // Símbolo do elemento no centro (para fácil identificação visual das essências)
            if (item.color.symbol && layerH > slotH * 0.3) {
                ctx.save();
                ctx.font = 'bold 12px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
                ctx.fillText(item.color.symbol, x, bottomY - layerH * 0.5);
                ctx.restore();
            }
        } else {
            // Camadas internas (retas)
            ctx.fillRect(x - width, topY, width * 2, layerH + 0.5);
        }
    }

    ctx.restore();
}

// ================================================================
// FEIXE DE DERRAMAMENTO (Streaming Line)
// ================================================================
function drawPouringStream(ctx, startX, startY, endX, endY, color) {
    ctx.save();
    
    // Sombra brilhante
    ctx.strokeStyle = color.primary;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = color.primary;
    ctx.shadowBlur = 10;

    // Curva de escoamento elegante
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    const cpX = startX + (endX - startX) * 0.25;
    const cpY = Math.min(startY, endY) - 15;
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();

    // Destaque brilhante central
    ctx.strokeStyle = color.light;
    ctx.lineWidth = 1.8;
    ctx.shadowBlur = 0;
    ctx.stroke();

    ctx.restore();
}

// ================================================================
// MECÂNICA DE CÁLICE BLOQUEADO
// ================================================================
function isTubeLocked(index) {
    return GameState.lockedTubes && index in GameState.lockedTubes;
}

function checkAndUnlockTubes(completedTubeIndex) {
    if (!GameState.lockedTubes) return;
    for (const lockedIdx in GameState.lockedTubes) {
        if (GameState.lockedTubes[lockedIdx] === completedTubeIndex) {
            delete GameState.lockedTubes[lockedIdx];
            triggerShake(parseInt(lockedIdx));
        }
    }
}

function drawLock(ctx, x, y, size) {
    ctx.save();
    const s = size;

    ctx.fillStyle = 'rgba(8, 5, 28, 0.85)';
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const bx = x - s * 0.4;
    const by = y - s * 0.15;
    const bw = s * 0.8;
    const bh = s * 0.55;
    ctx.roundRect(bx, by, bw, bh, 4);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y - s * 0.15, s * 0.24, Math.PI, 0);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y + s * 0.1, s * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(212, 175, 55, 0.6)';
    ctx.fill();
    ctx.fillRect(x - s * 0.04, y + s * 0.1, s * 0.08, s * 0.14);

    ctx.restore();
}

// ================================================================
// CAMPO ESTELAR NO CANVAS
// ================================================================
function drawStarField(ctx, timestamp) {
    const t = timestamp * 0.001;
    GameState.stars.forEach(star => {
        const alpha = star.baseOpacity + Math.sin(t * star.twinkleSpeed + star.twinklePhase) * 0.3;
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(1, alpha))})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

// ================================================================
// CAMPO ESTELAR CSS
// ================================================================
function createStarFieldCSS() {
    const generateBoxShadows = (count, size) => {
        const shadows = [];
        for (let i = 0; i < count; i++) {
            const x = Math.floor(Math.random() * 2500);
            const y = Math.floor(Math.random() * 1500);
            const opacity = (Math.random() * 0.6 + 0.2).toFixed(2);
            shadows.push(`${x}px ${y}px rgba(255,255,255,${opacity})`);
        }
        return shadows.join(', ');
    };

    const style = document.createElement('style');
    style.textContent = `
        .star-sm::before {
            content: '';
            position: absolute;
            width: 1px;
            height: 1px;
            background: transparent;
            border-radius: 50%;
            box-shadow: ${generateBoxShadows(250, 1)};
            animation: starTwinkleSm 4s infinite alternate ease-in-out;
        }
        .star-md::before {
            content: '';
            position: absolute;
            width: 2px;
            height: 2px;
            background: transparent;
            border-radius: 50%;
            box-shadow: ${generateBoxShadows(100, 2)};
            animation: starTwinkleMd 6s infinite alternate ease-in-out;
            animation-delay: -3s;
        }
    `;
    document.head.appendChild(style);
}

// ================================================================
// UTILITÁRIOS
// ================================================================
function toRomanNumeral(num) {
    const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    const syms = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
    let result = '';
    vals.forEach((v, i) => {
        while (num >= v) { result += syms[i]; num -= v; }
    });
    return result;
}

function adjustColorBrightness(hex, percent) {
    let R = parseInt(hex.substring(1, 3), 16);
    let G = parseInt(hex.substring(3, 5), 16);
    let B = parseInt(hex.substring(5, 7), 16);
    R = Math.max(0, Math.min(255, parseInt(R * (100 + percent) / 100)));
    G = Math.max(0, Math.min(255, parseInt(G * (100 + percent) / 100)));
    B = Math.max(0, Math.min(255, parseInt(B * (100 + percent) / 100)));
    return `#${R.toString(16).padStart(2, '0')}${G.toString(16).padStart(2, '0')}${B.toString(16).padStart(2, '0')}`;
}

// ================================================================
// ANÚNCIOS ROTATIVOS
// ================================================================
function initAdRotator() {
    const ads = [
        { title: '🧪 Obtenha <strong>Ingredientes Raros</strong> com 50% de desconto na Loja de Alquimia Cósmica!', button: 'Comprar Poções' },
        { title: '📱 Cansado de propagandas? Adquira a <strong>Versão Premium sem Ads</strong> por apenas R$ 4,90!', button: 'Remover Ads' },
        { title: '🧩 Precisa de ajuda? Baixe o <strong>Cosmic Brew: Guia dos Guardiões</strong> na App Store!', button: 'Baixar Grátis' },
        { title: '⚔️ O Grande Torneio Elemental começou! Junte-se ao <strong>Alchemist Clash 2D</strong>!', button: 'Jogar Clash' },
        { title: '🌌 Construa seu observatório e torne-se o <strong>Mago Supremo do Cosmos!</strong>', button: 'Ver na Steam' }
    ];

    const adSlot = document.getElementById('ad-slot-banner');
    if (!adSlot) return;

    function displayRandomAd() {
        const ad = ads[Math.floor(Math.random() * ads.length)];
        adSlot.innerHTML = `
            <div class="ad-mockup">
                <span class="ad-title">${ad.title}</span>
                <button class="btn-ad-mockup">${ad.button}</button>
            </div>
        `;
    }

    displayRandomAd();
    setInterval(displayRandomAd, 10000);
}
