/**
 * SOMBRAS DE NEON — EDIÇÃO DEFINITIVA 13 ATOS + EPÍLOGO (V11 • 16-BIT 2.5D • 640x480)
 * Uma Produção Original Gemini Studios
 */

const startOverlay = document.getElementById('start-overlay');
const btnStart = document.getElementById('btn-start');
const introPlayer = document.getElementById('intro-player');
const studioFallback = document.getElementById('studio-fallback');
const canvas = document.getElementById('movie-canvas');
const ctx = canvas.getContext('2d');
const subtitleBox = document.getElementById('subtitle-box');
const speakerEl = document.getElementById('speaker-name');
const subtitleEl = document.getElementById('subtitle-text');

const INTRO_VIDEOS = [
    { src: 'assets/intros/01_fox.mp4', label: '20th CENTURY FOX\nFOX INTERACTIVE & DIGITAL' },
    { src: 'assets/intros/02_columbia.mp4', label: 'COLUMBIA PICTURES\nTRISTAR & SCREEN GEMS DIVISION' },
    { src: 'assets/intros/03_ubisoft.mp4', label: 'UBISOFT\nUBISOFT MONTREAL & FILM & TELEVISION' }
];

let currentIntroIndex = 0;

// ==========================================
// 1. SINTETIZADOR DE TRILHA SONORA & SFX CINEMATOGRÁFICOS
// ==========================================
class Synth16Bit {
    constructor() {
        this.ctx = null;
        this.isPlaying = false;
        this.mood = 'noir';
        this.step = 0;
        this.timer = null;
    }

    init() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.isPlaying = true;
        this.loop();
    }

    playNote(freq, duration, type = 'triangle', vol = 0.06, detune = 0) {
        if (!this.ctx || freq === 0) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        osc.detune.setValueAtTime(detune, this.ctx.currentTime);

        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0008, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playSlowMoGunshot() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'sawtooth';
        sub.frequency.setValueAtTime(140, now);
        sub.frequency.exponentialRampToValueAtTime(24, now + 1.8);
        subGain.gain.setValueAtTime(0.24, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
        sub.connect(subGain);
        subGain.connect(this.ctx.destination);
        sub.start(now);
        sub.stop(now + 1.95);

        const bufferSize = this.ctx.sampleRate * 2.5;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(950, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + 2.4);
        filter.Q.value = 3.5;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.28, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 2.45);

        whiteNoise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        whiteNoise.start(now);
        whiteNoise.stop(now + 2.5);
    }

    playBulletImpact() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.8);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.9);
    }

    loop() {
        if (!this.isPlaying) return;

        const tracks = {
            intro:   [110, 164.81, 220, 261.63, 246.94, 220, 164.81, 130.81],
            noir:    [220, 0, 261.63, 293.66, 329.63, 0, 293.66, 261.63],
            romance: [261.63, 329.63, 392.00, 493.88, 440.00, 392.00, 329.63, 293.66],
            tension: [110, 116.54, 110, 123.47, 110, 130.81, 116.54, 103.83],
            slowmo:  [110, 0, 0, 103.83, 0, 0, 98.00, 0],
            tragic:  [196.00, 0, 174.61, 0, 164.81, 0, 146.83, 130.81],
            credits: [220, 261.63, 329.63, 440, 392, 329.63, 293.66, 246.94]
        };

        const harmony = {
            intro:   [164.81, 220, 261.63, 329.63, 329.63, 261.63, 220, 164.81],
            noir:    [164.81, 0, 196.00, 220.00, 246.94, 0, 220.00, 196.00],
            romance: [196.00, 261.63, 329.63, 392.00, 349.23, 329.63, 261.63, 246.94],
            tension: [82.41, 87.31, 82.41, 92.50, 82.41, 98.00, 87.31, 77.78],
            slowmo:  [55, 0, 0, 51.91, 0, 0, 49.00, 0],
            tragic:  [146.83, 0, 130.81, 0, 123.47, 0, 110.00, 98.00],
            credits: [164.81, 196.00, 261.63, 329.63, 293.66, 261.63, 220.00, 196.00]
        };

        const bassLine = {
            intro:   [55, 55, 65.41, 82.41],
            noir:    [110, 110, 87.31, 87.31],
            romance: [130.81, 130.81, 110, 110],
            tension: [55, 58.27, 55, 51.91],
            slowmo:  [36.71, 36.71, 32.70, 32.70],
            tragic:  [98.00, 87.31, 82.41, 65.41],
            credits: [110, 87.31, 130.81, 98.00]
        };

        const curMel = tracks[this.mood] || tracks.noir;
        const curHar = harmony[this.mood] || harmony.noir;
        const curBas = bassLine[this.mood] || bassLine.noir;

        const note = curMel[this.step % curMel.length];
        const harm = curHar[this.step % curHar.length];
        const bass = curBas[Math.floor(this.step / 2) % curBas.length];

        const tempo = this.mood === 'tension' ? 360 : (this.mood === 'slowmo' ? 750 : 500);

        this.playNote(note, (tempo / 1000) * 0.95, 'triangle', 0.055, -5);
        this.playNote(harm, (tempo / 1000) * 0.95, 'sine', 0.04, 6);

        if (this.step % 2 === 0) {
            this.playNote(bass, ((tempo * 2) / 1000) * 0.95, 'sawtooth', 0.045, 0);
        }

        this.step++;
        this.timer = setTimeout(() => this.loop(), tempo);
    }

    stop() {
        this.isPlaying = false;
        clearTimeout(this.timer);
    }
}

const soundtrack = new Synth16Bit();

// ==========================================
// 2. CONTROLE DOS VÍDEOS DE ABERTURA E RETORNO AO INÍCIO
// ==========================================
const btnSkipIntro = document.getElementById('btn-skip-intro');
let skipIntroTimer = null;
let fallbackIntroTimer = null;
let introSequenceStartedAt = 0;
let skipRemainingMs = 4000;

function clearIntroTimers() {
    if (skipIntroTimer) {
        clearTimeout(skipIntroTimer);
        skipIntroTimer = null;
    }
    if (fallbackIntroTimer) {
        clearTimeout(fallbackIntroTimer);
        fallbackIntroTimer = null;
    }
}

function scheduleSkipIntroButton(delayMs = 4000) {
    clearTimeout(skipIntroTimer);
    skipRemainingMs = delayMs;
    introSequenceStartedAt = performance.now();
    skipIntroTimer = setTimeout(() => {
        const playingIntro = !introPlayer.classList.contains('hidden') || !studioFallback.classList.contains('hidden');
        if (playingIntro && !isPaused) {
            btnSkipIntro.classList.remove('hidden');
        }
    }, delayMs);
}

function skipAllIntroVideos() {
    clearIntroTimers();
    btnSkipIntro.classList.add('hidden');
    introPlayer.onended = null;
    introPlayer.onerror = null;
    introPlayer.pause();
    introPlayer.removeAttribute('src');
    introPlayer.load();
    introPlayer.classList.add('hidden');
    studioFallback.classList.add('hidden');
    currentIntroIndex = INTRO_VIDEOS.length;
    start16BitMovie();
}

btnSkipIntro.addEventListener('click', () => {
    skipAllIntroVideos();
});

btnStart.addEventListener('click', () => {
    const docEl = document.documentElement;
    if (docEl.requestFullscreen) {
        docEl.requestFullscreen().catch(() => {});
    } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen().catch(() => {});
    }

    clearIntroTimers();
    currentIntroIndex = 0;
    isPaused = false;
    pauseOverlay.classList.add('hidden');
    btnSkipIntro.classList.add('hidden');
    btnPauseHud.innerText = '❚❚ PAUSA';
    btnPauseHud.classList.remove('hidden');
    startOverlay.classList.add('hidden');
    scheduleSkipIntroButton(4000);
    playNextIntro();
});

function playNextIntro() {
    if (currentIntroIndex >= INTRO_VIDEOS.length) {
        clearIntroTimers();
        btnSkipIntro.classList.add('hidden');
        introPlayer.classList.add('hidden');
        studioFallback.classList.add('hidden');
        start16BitMovie();
        return;
    }

    const currentVideo = INTRO_VIDEOS[currentIntroIndex];
    introPlayer.classList.remove('hidden');
    studioFallback.classList.add('hidden');
    introPlayer.src = currentVideo.src;

    introPlayer.play().catch(() => {
        triggerFallbackIntro(currentVideo.label);
    });

    introPlayer.onerror = () => {
        triggerFallbackIntro(currentVideo.label);
    };

    introPlayer.onended = () => {
        currentIntroIndex++;
        playNextIntro();
    };
}

function triggerFallbackIntro(label) {
    introPlayer.classList.add('hidden');
    studioFallback.classList.remove('hidden');
    studioFallback.innerText = label;
    clearTimeout(fallbackIntroTimer);
    fallbackIntroTimer = setTimeout(() => {
        currentIntroIndex++;
        playNextIntro();
    }, 2500);
}

function returnToStartScreen() {
    clearIntroTimers();
    soundtrack.stop();
    if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
    }
    canvas.classList.add('hidden');
    subtitleBox.classList.add('hidden');
    btnPauseHud.classList.add('hidden');
    btnSkipIntro.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    isPaused = false;
    introPlayer.classList.add('hidden');
    studioFallback.classList.add('hidden');
    currentIntroIndex = 0;
    currentSceneIdx = 0;
    startOverlay.classList.remove('hidden');
}

// ==========================================
// 3. PERSONAGENS 16-BIT ORGÂNICOS (ELENCO EXPANDIDO)
// ==========================================
const CHARACTERS = {
    julian: {
        name: 'Det. Julian Vance',
        coatLight: '#475569', coat: '#334155', coatDark: '#1e293b',
        shirt: '#f1f5f9', tie: '#b91c1c',
        hairLight: '#78350f', hair: '#451a03',
        skinLight: '#fde68a', skin: '#f1c27d', skinShade: '#d97706',
        eyeColor: '#0284c7',
        hat: true, gun: true
    },
    clara: {
        name: 'Clara Moreau',
        coatLight: '#fb7185', coat: '#e11d48', coatDark: '#9f1239',
        hairLight: '#3f3f46', hair: '#18181b',
        skinLight: '#ffedd5', skin: '#ffdbac', skinShade: '#e0ac69',
        eyeColor: '#059669',
        dress: true, necklace: true, earrings: true
    },
    julian_groom: {
        name: 'Julian Vance',
        coatLight: '#334155', coat: '#0f172a', coatDark: '#020617',
        shirt: '#ffffff', tie: '#e11d48',
        hairLight: '#78350f', hair: '#451a03',
        skinLight: '#fde68a', skin: '#f1c27d', skinShade: '#d97706',
        eyeColor: '#0284c7',
        boutonniere: true
    },
    clara_bride: {
        name: 'Clara Vance',
        coatLight: '#ffffff', coat: '#f8fafc', coatDark: '#e2e8f0',
        hairLight: '#3f3f46', hair: '#18181b',
        skinLight: '#ffedd5', skin: '#ffdbac', skinShade: '#e0ac69',
        eyeColor: '#059669',
        dress: true, bride: true, necklace: true, earrings: true
    },
    sterling: {
        name: 'Comissário Sterling',
        coatLight: '#64748b', coat: '#475569', coatDark: '#1e293b',
        shirt: '#ffffff', tie: '#1e3a8a',
        hairLight: '#f8fafc', hair: '#cbd5e1',
        skinLight: '#f3d299', skin: '#e0ac69', skinShade: '#b45309',
        eyeColor: '#334155',
        badge: true, mustache: true, epaulets: true
    },
    viper: {
        name: 'Viper (Assassino)',
        coatLight: '#27272a', coat: '#18181b', coatDark: '#09090b',
        hairLight: '#27272a', hair: '#09090b',
        skinLight: '#e5b887', skin: '#d2a679', skinShade: '#9a6b3e',
        eyeColor: '#dc2626',
        visor: true, gun: true, scarf: '#dc2626'
    },
    elena: {
        name: 'Dra. Elena Rostova',
        coatLight: '#ffffff', coat: '#f1f5f9', coatDark: '#cbd5e1',
        shirt: '#0284c7',
        hairLight: '#dc2626', hair: '#991b1b',
        skinLight: '#fde68a', skin: '#f1c27d', skinShade: '#d97706',
        eyeColor: '#0284c7',
        glasses: true, idCard: true, longHair: true
    },
    kaine: {
        name: 'Victor Kaine',
        coatLight: '#2563eb', coat: '#1d4ed8', coatDark: '#1e3a8a',
        shirt: '#fef08a', tie: '#ca8a04',
        hairLight: '#facc15', hair: '#eab308',
        skinLight: '#ffedd5', skin: '#ffdbac', skinShade: '#d97706',
        eyeColor: '#1d4ed8',
        cigar: true, ring: true
    },
    miller: {
        name: 'Sgt. Miller',
        coatLight: '#4b637e', coat: '#3b4d61', coatDark: '#1e293b',
        shirt: '#cbd5e1',
        hairLight: '#92400e', hair: '#78350f',
        skinLight: '#d99b66', skin: '#c68642', skinShade: '#8d5524',
        eyeColor: '#451a03',
        badge: true, cap: true
    },
    silas: {
        name: 'Silas (Informante)',
        coatLight: '#78716c', coat: '#57534e', coatDark: '#292524',
        shirt: '#a8a29e',
        hairLight: '#d6d3d1', hair: '#a8a29e',
        skinLight: '#c69c72', skin: '#a67c52', skinShade: '#78350f',
        eyeColor: '#57534e',
        beard: true
    },
    valeria: {
        name: 'Promotora Valéria Cruz',
        coatLight: '#a855f7', coat: '#7e22ce', coatDark: '#581c87',
        shirt: '#f8fafc',
        hairLight: '#713f12', hair: '#422006',
        skinLight: '#f3d299', skin: '#e0ac69', skinShade: '#b45309',
        eyeColor: '#581c87',
        longHair: true, earrings: true
    },
    cipher: {
        name: 'Cipher (Hacker)',
        coatLight: '#10b981', coat: '#047857', coatDark: '#064e3b',
        shirt: '#0f172a',
        hairLight: '#38bdf8', hair: '#0284c7',
        skinLight: '#fde68a', skin: '#f1c27d', skinShade: '#d97706',
        eyeColor: '#047857',
        glasses: true
    }
};

const rainDrops = Array.from({ length: 160 }, (_, i) => ({
    x: Math.random() * 680 - 20,
    y: Math.random() * 480,
    z: i % 3,
    speed: 3.5 + (i % 3) * 1.8
}));

function fillRoundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}

function draw16BitCharacter(charKey, x, y, zScale = 1, flip = false, fallen = false, walkCycle = 0, showGun = false, isTalking = false, talkPhase = 0, recoilTilt = 0) {
    const c = CHARACTERS[charKey];
    if (!c) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(zScale * 1.38, zScale * 1.38);

    if (fallen) {
        ctx.translate(0, 22);
        ctx.rotate(Math.PI / 2);
    } else {
        if (flip) ctx.scale(-1, 1);
        if (recoilTilt !== 0) ctx.rotate(recoilTilt);
    }

    const bob = (!fallen && walkCycle > 0) ? Math.sin(walkCycle * 14) * 1.6 : 0;
    const legSwing = (!fallen && walkCycle > 0) ? Math.sin(walkCycle * 14) * 3.8 : 0;

    if (!fallen) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.beginPath();
        ctx.ellipse(0, 26, 16, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // Pernas e sapatos
    ctx.fillStyle = '#090d16';
    fillRoundRect(-8 + legSwing, 8, 7, 15, 3);
    ctx.fillStyle = '#1e293b';
    fillRoundRect(-7 + legSwing, 8, 3, 14, 1.5);
    ctx.fillStyle = '#020617';
    fillRoundRect(-8 + legSwing, 21, 9, 4.5, 2);

    ctx.fillStyle = '#0f172a';
    fillRoundRect(1 - legSwing, 8, 7, 15, 3);
    ctx.fillStyle = '#334155';
    fillRoundRect(2 - legSwing, 8, 3, 14, 1.5);
    ctx.fillStyle = '#020617';
    fillRoundRect(1 - legSwing, 21, 9, 4.5, 2);
    ctx.fillStyle = '#64748b';
    fillRoundRect(3 - legSwing, 21.5, 4, 1.2, 0.6);

    ctx.translate(0, bob);

    // Braço traseiro
    ctx.fillStyle = c.coatDark;
    fillRoundRect(-14, -14, 5, 16, 2.5);
    ctx.fillStyle = c.skinShade;
    ctx.beginPath();
    ctx.arc(-11.5, 3, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Tronco / Casaco
    ctx.fillStyle = c.coatDark;
    fillRoundRect(-12, -16, 24, 26, 6);
    ctx.fillStyle = c.coat;
    fillRoundRect(-11, -16, 22, 25, 5);
    ctx.fillStyle = c.coatLight;
    fillRoundRect(-10, -15, 4, 22, 2);

    if (c.shirt) {
        ctx.fillStyle = c.shirt;
        ctx.beginPath();
        ctx.moveTo(-4, -16);
        ctx.lineTo(4, -16);
        ctx.lineTo(1, -3);
        ctx.lineTo(-1, -3);
        ctx.closePath();
        ctx.fill();
    }
    if (c.tie) {
        ctx.fillStyle = c.tie;
        fillRoundRect(-1, -13, 2.5, 11, 1);
    }
    if (c.dress) {
        ctx.fillStyle = '#ffe4e6';
        ctx.beginPath();
        ctx.ellipse(0, -14.5, 4.5, 2.2, 0, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = c.coatLight;
        fillRoundRect(-7, -11, 2.5, 18, 1.2);
        fillRoundRect(4.5, -11, 2.5, 18, 1.2);
    }
    if (c.necklace) {
        ctx.fillStyle = c.bride ? '#facc15' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, -11.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
    }
    if (c.boutonniere) {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(5, -10.5, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(4.2, -9, 1.6, 2.5);
    }
    if (c.bride) {
        // Buquê de rosas na mão
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(11.5, 1.5, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(10.5, 0.5, 2.0, 0, Math.PI * 2);
        ctx.arc(13.0, 1.5, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(11.5, -0.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = '#0f172a';
    fillRoundRect(-11, 2, 22, 2.5, 1);
    ctx.fillStyle = '#eab308';
    fillRoundRect(0, 1.8, 3.5, 2.8, 0.8);

    if (c.badge) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(5, -10, 2.2, 0, Math.PI * 2);
        ctx.fill();
    }
    if (c.idCard) {
        ctx.fillStyle = '#38bdf8';
        fillRoundRect(4, -10, 4, 5, 1);
    }
    if (c.scarf) {
        ctx.fillStyle = c.scarf;
        fillRoundRect(-10, -16, 20, 4, 2);
        fillRoundRect(-8, -13, 4, 9, 2);
    }
    if (c.epaulets) {
        ctx.fillStyle = '#eab308';
        fillRoundRect(-12, -16, 5, 2.5, 1);
        fillRoundRect(7, -16, 5, 2.5, 1);
    }

    // Braço dianteiro e arma
    if (c.gun && showGun && !fallen) {
        ctx.fillStyle = c.coat;
        fillRoundRect(6, -13, 14, 5, 2.5);
        ctx.fillStyle = c.skin;
        ctx.beginPath();
        ctx.arc(20, -10.5, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1e293b';
        fillRoundRect(21, -13.5, 12, 3.8, 1);
        ctx.fillStyle = '#94a3b8';
        fillRoundRect(21, -13.2, 11, 1.3, 0.5);
        ctx.fillStyle = '#0f172a';
        fillRoundRect(21, -10.5, 3.5, 4.2, 1);
    } else {
        ctx.fillStyle = c.coat;
        fillRoundRect(9, -14, 5, 16, 2.5);
        ctx.fillStyle = c.coatLight;
        fillRoundRect(9.5, -13, 2, 14, 1);
        ctx.fillStyle = c.skin;
        ctx.beginPath();
        ctx.arc(11.5, 3, 2.4, 0, Math.PI * 2);
        ctx.fill();
        if (c.ring) {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(12.2, 3.5, 0.9, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Pescoço e cabeça
    ctx.fillStyle = c.skinShade;
    fillRoundRect(-3.5, -19, 7, 4, 2);

    if (c.dress || c.longHair) {
        ctx.fillStyle = c.hair;
        fillRoundRect(-11, -34, 22, 24, 8);
    }

    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.ellipse(0.5, -27, 9.2, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = c.skinLight;
    ctx.beginPath();
    ctx.ellipse(-1, -30, 5.5, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = c.skinShade;
    ctx.beginPath();
    ctx.ellipse(-8.5, -26.5, 2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (c.earrings) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-8.5, -23.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
    }

    // Dois olhos expressivos
    ctx.fillStyle = c.hair;
    fillRoundRect(-2.5, -31.5, 4.2, 1.2, 0.6);
    fillRoundRect(3.5, -31.5, 4.2, 1.2, 0.6);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-0.3, -28.5, 2.3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.eyeColor || '#09090b';
    ctx.beginPath();
    ctx.arc(0.3, -28.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0.5, -29.2, 0.6, 0.6);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(5.5, -28.5, 2.4, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.eyeColor || '#09090b';
    ctx.beginPath();
    ctx.arc(6.1, -28.5, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6.3, -29.2, 0.6, 0.6);

    // Nariz
    ctx.strokeStyle = c.skinShade;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2.8, -28);
    ctx.lineTo(3.8, -25.2);
    ctx.lineTo(2.4, -24.8);
    ctx.stroke();

    // Boca articulada
    const mouthOpen = (!fallen && isTalking) ? (Math.sin(talkPhase * 28) > 0) : false;
    if (mouthOpen) {
        ctx.fillStyle = '#450a0a';
        ctx.beginPath();
        ctx.ellipse(3.0, -21.5, 2.5, 1.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.ellipse(3.0, -20.8, 1.4, 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
    } else {
        ctx.strokeStyle = c.dress ? '#be123c' : c.skinShade;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(1.2, -21.8);
        ctx.quadraticCurveTo(3.0, -21.0, 4.8, -21.8);
        ctx.stroke();
    }

    if (c.glasses) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-2.8, -30.5, 5.0, 3.8);
        ctx.strokeRect(3.0, -30.5, 5.0, 3.8);
        ctx.beginPath();
        ctx.moveTo(2.2, -28.8);
        ctx.lineTo(3.0, -28.8);
        ctx.stroke();
    }
    if (c.visor) {
        ctx.fillStyle = 'rgba(255, 0, 85, 0.78)';
        fillRoundRect(-3.2, -30.5, 12.2, 3.8, 1.8);
        ctx.fillStyle = '#ffe4e6';
        fillRoundRect(-1.5, -29.6, 8.5, 1.0, 0.5);
    }
    if (c.mustache) {
        ctx.fillStyle = c.hair;
        fillRoundRect(0.2, -24.2, 5.8, 2.0, 1);
    }
    if (c.beard) {
        ctx.fillStyle = c.hair;
        ctx.beginPath();
        ctx.ellipse(1.0, -21.0, 7.8, 4.5, 0, 0, Math.PI);
        ctx.fill();
    }
    if (c.cigar) {
        ctx.fillStyle = '#78350f';
        fillRoundRect(4.5, -22.2, 7.5, 1.5, 0.7);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(12.2, -21.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.ellipse(0, -33.5, 9.8, 5.2, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    fillRoundRect(-9.5, -34, 3.5, 8, 1.5);
    ctx.fillStyle = c.hairLight;
    fillRoundRect(-5, -36.5, 8, 1.6, 0.8);

    if (c.bride) {
        // Véu translúcido e tiara dourada
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        fillRoundRect(-14, -35, 14, 34, 6);
        ctx.fillStyle = '#facc15';
        fillRoundRect(-7, -36.5, 14, 2.2, 1);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-0.8, -37.5, 1.6, 1.6);
    }

    if (c.hat) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(0.5, -34.5, 14.5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        fillRoundRect(-7.5, -42, 16, 8, 4);
        ctx.fillStyle = '#475569';
        fillRoundRect(-7.5, -36.5, 16, 1.6, 0.5);
    }
    if (c.cap) {
        ctx.fillStyle = '#1e293b';
        fillRoundRect(-8.5, -40, 17, 6, 3);
        fillRoundRect(-1, -35.5, 12, 2.2, 1);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(2.5, -37.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

// ==========================================
// 4. CENÁRIOS 16-BIT 2.5D DETALHADOS (12 AMBIENTES ENRIQUECIDOS)
// ==========================================
function drawWetAsphaltReflections(neonColors) {
    // Reflexos de neon e poças d'água no asfalto molhado
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    for (let sx = -60; sx < 700; sx += 52) {
        ctx.fillRect(sx, 368, 28, 4);
    }
    neonColors.forEach((nc, i) => {
        const px = 60 + i * 190;
        const py = 392 + (i % 2) * 28;
        ctx.fillStyle = nc;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.ellipse(px, py, 58, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.fillRect(px - 34, py - 2, 68, 3);
        ctx.globalAlpha = 1;
    });
}

function draw16BitBackground(sceneType, camX, camY) {
    ctx.save();
    ctx.translate(-camX * 0.15, -camY * 0.15);
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 326);
    if (sceneType === 'daylight_park' || sceneType === 'wedding_church') {
        skyGrad.addColorStop(0, '#0284c7');
        skyGrad.addColorStop(0.6, '#38bdf8');
        skyGrad.addColorStop(1, '#bae6fd');
    } else {
        skyGrad.addColorStop(0, '#040814');
        skyGrad.addColorStop(0.6, '#0d1b33');
        skyGrad.addColorStop(1, '#172a4a');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-100, -60, 840, 400);

    if (sceneType === 'daylight_park' || sceneType === 'wedding_church') {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.beginPath();
        ctx.arc(520, 74, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(520, 74, 22, 0, Math.PI * 2);
        ctx.fill();
        // Nuvens 16-bit suaves no céu azul
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        [[110, 66, 36], [138, 62, 28], [84, 70, 24], [330, 88, 34], [358, 84, 26], [304, 92, 22]].forEach(([cx, cy, cr]) => {
            ctx.beginPath();
            ctx.arc(cx, cy, cr, 0, Math.PI * 2);
            ctx.fill();
        });
    } else {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.08)';
        ctx.beginPath();
        ctx.arc(510, 76, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(510, 76, 21, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(-camX * 0.45, -camY * 0.45);
    if (['alley', 'docks', 'residential_street', 'subway_station'].includes(sceneType)) {
        for (let i = -80; i < 720; i += 58) {
            const h = 125 + ((i * 23) % 95);
            ctx.fillStyle = '#09101d';
            ctx.fillRect(i, 326 - h, 48, h);
            ctx.fillStyle = '#111c30';
            ctx.fillRect(i, 326 - h, 6, h);
            for (let wy = 340 - h; wy < 312; wy += 18) {
                ctx.fillStyle = ((i + wy) % 3 === 0) ? '#00e5ff' : '#1e293b';
                ctx.fillRect(i + 11, wy, 7, 7);
                ctx.fillRect(i + 27, wy, 7, 7);
            }
        }
    }
    ctx.restore();

    ctx.save();
    ctx.translate(-camX, -camY);

    if (sceneType === 'alley') {
        ctx.fillStyle = '#162033';
        ctx.fillRect(-40, 40, 152, 286);
        ctx.fillStyle = '#0b111e';
        ctx.fillRect(112, 40, 26, 286);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.5;
        for (let fy = 85; fy < 280; fy += 46) {
            ctx.strokeRect(16, fy, 68, 16);
            ctx.beginPath();
            ctx.moveTo(24, fy + 16);
            ctx.lineTo(72, fy + 46);
            ctx.stroke();
        }
        ctx.fillStyle = '#1b263b';
        ctx.fillRect(446, 20, 174, 306);
        ctx.fillStyle = '#0d1522';
        ctx.fillRect(420, 20, 26, 306);
        ctx.fillStyle = '#ff0055';
        fillRoundRect(24, 102, 68, 18, 4);
        ctx.fillStyle = '#00e5ff';
        fillRoundRect(474, 82, 84, 18, 4);
        ctx.fillStyle = '#064e3b';
        fillRoundRect(156, 286, 64, 40, 4);
        ctx.fillStyle = '#18202c';
        ctx.fillRect(-100, 326, 840, 180);
        ctx.fillStyle = '#283347';
        ctx.fillRect(-100, 326, 840, 28);

    } else if (sceneType === 'residential_street') {
        ctx.fillStyle = '#18202c';
        ctx.fillRect(-100, 326, 840, 180);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-100, 326, 840, 32);
        ctx.fillStyle = '#3b232b';
        ctx.fillRect(22, 126, 186, 200);
        ctx.fillStyle = '#181014';
        ctx.beginPath();
        ctx.moveTo(10, 126);
        ctx.lineTo(115, 68);
        ctx.lineTo(220, 126);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        fillRoundRect(45, 156, 34, 42, 3);
        fillRoundRect(136, 156, 34, 42, 3);
        ctx.fillStyle = '#451a03';
        fillRoundRect(90, 236, 38, 90, 4);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(300, 146, 206, 180);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(286, 146);
        ctx.lineTo(403, 88);
        ctx.lineTo(520, 146);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        fillRoundRect(330, 178, 40, 40, 3);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(248, 114, 8, 212);
        ctx.fillStyle = '#fef08a';
        fillRoundRect(241, 106, 22, 12, 4);

    } else if (sceneType === 'julian_apartment') {
        ctx.fillStyle = '#1a202c';
        ctx.fillRect(-100, -25, 840, 351);
        ctx.fillStyle = '#262f40';
        ctx.fillRect(-25, 34, 690, 292);
        ctx.fillStyle = '#050914';
        ctx.fillRect(56, 70, 152, 140);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 4;
        ctx.strokeRect(56, 70, 152, 140);
        ctx.fillStyle = '#334155';
        fillRoundRect(246, 78, 126, 90, 4);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(280, 246, 140, 80);
        ctx.fillStyle = '#2d1b12';
        ctx.fillRect(-100, 326, 840, 180);

    } else if (sceneType === 'mansion_interior') {
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(-100, -25, 840, 351);
        ctx.fillStyle = '#44403c';
        ctx.fillRect(48, 26, 42, 300);
        ctx.fillRect(546, 26, 42, 300);
        ctx.fillStyle = '#292524';
        ctx.fillRect(230, 186, 180, 140);
        ctx.fillStyle = '#ea580c';
        fillRoundRect(288, 286, 64, 38, 8);
        ctx.fillStyle = '#292524';
        ctx.fillRect(-100, 326, 840, 180);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(106, 326, 428, 180);

    } else if (sceneType === 'precinct') {
        ctx.fillStyle = '#15202b';
        ctx.fillRect(-100, -25, 840, 351);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(240, 64, 194, 114);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(240, 64, 194, 114);
        ctx.fillStyle = '#334155';
        ctx.fillRect(466, 260, 114, 66);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-100, 326, 840, 180);

    } else if (sceneType === 'club') {
        ctx.fillStyle = '#240f1d';
        ctx.fillRect(-100, -25, 840, 351);
        for (let x = -40; x < 680; x += 42) {
            ctx.fillStyle = (x % 84 === 0) ? '#4c0519' : '#310411';
            ctx.fillRect(x, 0, 42, 326);
        }
        ctx.fillStyle = '#3b1d22';
        ctx.fillRect(326, 296, 294, 30);
        ctx.fillStyle = '#181014';
        ctx.fillRect(-100, 326, 840, 180);

    } else if (sceneType === 'docks') {
        ctx.fillStyle = '#141c2b';
        ctx.fillRect(-40, 40, 146, 286);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(520, 326);
        ctx.lineTo(546, 106);
        ctx.lineTo(414, 152);
        ctx.stroke();
        ctx.fillStyle = '#1b2230';
        ctx.fillRect(-100, 326, 534, 180);
        ctx.fillStyle = '#061624';
        ctx.fillRect(434, 326, 306, 180);

    } else if (sceneType === 'hospital') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-100, -25, 840, 351);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-100, 210, 840, 116);
        ctx.fillStyle = '#475569';
        fillRoundRect(240, 96, 160, 230, 4);
        ctx.fillStyle = '#38bdf8';
        fillRoundRect(260, 120, 50, 70, 2);
        fillRoundRect(330, 120, 50, 70, 2);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(312, 46, 16, 36);
        ctx.fillRect(302, 56, 36, 16);
        ctx.fillStyle = '#0f172a';
        fillRoundRect(90, 140, 72, 48, 4);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(98, 164);
        ctx.lineTo(116, 164);
        ctx.lineTo(124, 148);
        ctx.lineTo(132, 178);
        ctx.lineTo(140, 164);
        ctx.lineTo(154, 164);
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-100, 326, 840, 180);

    } else if (sceneType === 'hacker_bunker') {
        ctx.fillStyle = '#060c14';
        ctx.fillRect(-100, -25, 840, 351);
        for (let sx = 40; sx <= 520; sx += 220) {
            ctx.fillStyle = '#111827';
            ctx.fillRect(sx, 60, 90, 266);
            for (let ly = 80; ly < 300; ly += 22) {
                ctx.fillStyle = (ly % 44 === 0) ? '#10b981' : '#00e5ff';
                ctx.fillRect(sx + 16, ly, 12, 4);
                ctx.fillRect(sx + 42, ly, 28, 4);
            }
        }
        ctx.fillStyle = '#022c22';
        fillRoundRect(200, 80, 240, 140, 6);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3;
        ctx.strokeRect(200, 80, 240, 140);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(220, 110, 180, 8);
        ctx.fillRect(220, 134, 140, 8);
        ctx.fillRect(220, 158, 200, 8);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-100, 326, 840, 180);

    } else if (sceneType === 'courtroom') {
        ctx.fillStyle = '#291509';
        ctx.fillRect(-100, -25, 840, 351);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(40, 40, 560, 286);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(150, 40, 8, 286);
        ctx.fillRect(482, 40, 8, 286);
        ctx.fillStyle = '#78350f';
        fillRoundRect(210, 176, 220, 150, 6);
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(320, 116, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(-100, 326, 840, 180);

    } else if (sceneType === 'daylight_park') {
        ctx.fillStyle = '#15803d';
        ctx.fillRect(-100, 290, 840, 40);
        for (let tx = 60; tx <= 540; tx += 220) {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(tx, 210, 18, 116);
            ctx.fillStyle = '#16a34a';
            ctx.beginPath();
            ctx.arc(tx + 9, 195, 48, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.arc(tx - 10, 185, 32, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#cbd5e1';
        fillRoundRect(290, 220, 60, 106, 4);
        ctx.fillStyle = '#facc15';
        fillRoundRect(305, 240, 30, 18, 2);
        // Bancos de madeira e flores no parque
        ctx.fillStyle = '#78350f';
        fillRoundRect(150, 304, 54, 14, 2);
        fillRoundRect(436, 304, 54, 14, 2);
        ['#f43f5e', '#facc15', '#38bdf8', '#f472b6'].forEach((fc, idx) => {
            ctx.fillStyle = fc;
            ctx.beginPath();
            ctx.arc(115 + idx * 125, 320, 4, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-100, 326, 840, 180);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-100, 326, 840, 12);

    } else if (sceneType === 'wedding_church') {
        // Jardim da Catedral de Cristal ao ar livre — Casamento de Julian & Clara
        ctx.fillStyle = '#15803d';
        ctx.fillRect(-100, 286, 840, 44);

        // Fachada da Catedral em mármore claro ao fundo
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(140, 88, 360, 238);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(124, 130, 392, 196);

        // Torre central e vitral rosácea colorido
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(255, 88);
        ctx.lineTo(320, 24);
        ctx.lineTo(385, 88);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(317, 8, 6, 20);
        ctx.fillRect(311, 13, 18, 5);

        // Vitral rosácea
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(320, 132, 28, 0, Math.PI * 2);
        ctx.fill();
        ['#38bdf8', '#f43f5e', '#facc15', '#a855f7'].forEach((vc, idx) => {
            ctx.fillStyle = vc;
            ctx.beginPath();
            ctx.moveTo(320, 132);
            ctx.arc(320, 132, 24, idx * Math.PI / 2, (idx + 1) * Math.PI / 2);
            ctx.closePath();
            ctx.fill();
        });

        // Arco floral do altar
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(320, 260, 56, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(264, 260, 8, 66);
        ctx.fillRect(368, 260, 8, 66);

        // Flores e guirlandas no arco
        for (let a = Math.PI; a <= Math.PI * 2; a += 0.28) {
            const fx = 320 + Math.cos(a) * 56;
            const fy = 260 + Math.sin(a) * 56;
            ctx.fillStyle = (Math.round(a * 10) % 2 === 0) ? '#fb7185' : '#fef08a';
            ctx.beginPath();
            ctx.arc(fx, fy, 6, 0, Math.PI * 2);
            ctx.fill();
        }

        // Gramado cerimonial e tapete vermelho com pétalas douradas
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(-100, 326, 840, 180);
        ctx.fillStyle = '#be123c';
        ctx.fillRect(190, 326, 260, 180);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(190, 326, 6, 180);
        ctx.fillRect(444, 326, 6, 180);

        // Pétalas espalhadas no tapete
        for (let p = 0; p < 24; p++) {
            ctx.fillStyle = (p % 2 === 0) ? '#fecdd3' : '#fef08a';
            ctx.fillRect(205 + ((p * 37) % 230), 336 + ((p * 29) % 120), 4, 3);
        }
    }

    // Adiciona reflexos de neon no chão molhado para cenas urbanas noturnas
    if (sceneType === 'alley') {
        drawWetAsphaltReflections(['#ff0055', '#00e5ff', '#ff0055']);
    } else if (sceneType === 'residential_street') {
        drawWetAsphaltReflections(['#fef08a', '#38bdf8', '#fbbf24']);
    } else if (sceneType === 'docks') {
        drawWetAsphaltReflections(['#00e5ff', '#f43f5e', '#38bdf8']);
    }

    ctx.restore();
}

function draw16BitRain(camX, camY, speedFactor = 1.0) {
    for (let d of rainDrops) {
        const parallax = 0.6 + d.z * 0.4;
        const alpha = 0.25 + d.z * 0.18;
        const length = 8 + d.z * 5;
        ctx.fillStyle = `rgba(140, 225, 255, ${alpha})`;

        const rx = ((d.x - camX * parallax) % 660 + 660) % 660 - 10;
        const ry = ((d.y - camY * parallax) % 480 + 480) % 480;

        ctx.fillRect(rx, ry, 1.8, length);
        d.y += d.speed * speedFactor;
        d.x -= 0.6 * parallax * speedFactor;
        if (d.y > 480) {
            d.y = -10;
        }
    }
}

// ==========================================
// 5. EFEITOS DE CÂMERA LENTA (BULLET TIME)
// ==========================================
function drawSlowMoBulletSequence(progress, camX, camY) {
    ctx.save();
    ctx.translate(-camX, -camY);

    const muzzleX = 424;
    const muzzleY = 332;
    const targetX = 324;
    const targetY = 332;

    if (progress < 0.25) {
        const flashRatio = 1 - (progress / 0.25);
        ctx.fillStyle = `rgba(255, 237, 213, ${flashRatio * 0.9})`;
        ctx.beginPath();
        ctx.arc(muzzleX, muzzleY, 26 * flashRatio, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(249, 115, 22, ${flashRatio * 0.75})`;
        ctx.beginPath();
        ctx.moveTo(muzzleX, muzzleY);
        ctx.lineTo(muzzleX - 48 * flashRatio, muzzleY - 14 * flashRatio);
        ctx.lineTo(muzzleX - 36 * flashRatio, muzzleY);
        ctx.lineTo(muzzleX - 48 * flashRatio, muzzleY + 14 * flashRatio);
        ctx.closePath();
        ctx.fill();
    }

    if (progress >= 0.06 && progress <= 0.75) {
        const bulletT = Math.min((progress - 0.06) / 0.66, 1);
        const bx = muzzleX + (targetX - muzzleX) * bulletT;
        const by = muzzleY + Math.sin(bulletT * Math.PI) * -2;

        const trailGrad = ctx.createLinearGradient(muzzleX, muzzleY, bx, by);
        trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        trailGrad.addColorStop(0.6, 'rgba(255, 180, 100, 0.28)');
        trailGrad.addColorStop(1, 'rgba(255, 240, 200, 0.85)');
        ctx.fillStyle = trailGrad;
        ctx.beginPath();
        ctx.moveTo(muzzleX, muzzleY - 1.5);
        ctx.lineTo(bx, by - 5);
        ctx.lineTo(bx, by + 5);
        ctx.lineTo(muzzleX, muzzleY + 1.5);
        ctx.closePath();
        ctx.fill();

        for (let r = 1; r <= 3; r++) {
            const ringX = bx + r * 14;
            if (ringX < muzzleX) {
                ctx.strokeStyle = `rgba(224, 242, 254, ${0.45 - r * 0.12})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(ringX, by, 3, 9 + r * 3, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(bx, by, 7, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(bx - 3, by, 2.5, 0, Math.PI * 2);
        ctx.fill();
    }

    if (progress >= 0.72) {
        const hitT = (progress - 0.72) / 0.28;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - hitT) * 0.85})`;
        ctx.lineWidth = 3 * (1 - hitT);
        ctx.beginPath();
        ctx.arc(targetX, targetY, 8 + hitT * 46, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 14; i++) {
            const angle = (i / 14) * Math.PI * 2 + 0.3;
            const dist = hitT * (22 + (i % 4) * 9);
            const px = targetX + Math.cos(angle) * dist;
            const py = targetY + Math.sin(angle) * dist;
            ctx.fillStyle = (i % 2 === 0) ? '#ef4444' : '#facc15';
            ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
        }
    }

    ctx.restore();

    if (progress >= 0.72) {
        const hitT = (progress - 0.72) / 0.28;
        ctx.fillStyle = `rgba(185, 28, 28, ${(1 - hitT) * 0.32})`;
        ctx.fillRect(0, 0, 640, 480);
    }
}

// ==========================================
// 6. TELAS DE CRÉDITOS, DIVISÃO DE ATOS E LOGO (640x480)
// ==========================================
function drawStudioCreditCard(title, subtitle, accentColor, progress) {
    ctx.fillStyle = '#03050a';
    ctx.fillRect(0, 0, 640, 480);

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 568, 408);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.strokeRect(44, 44, 552, 392);

    const alpha = progress < 0.15 ? progress / 0.15 : (progress > 0.85 ? (1 - progress) / 0.15 : 1);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    ctx.textAlign = 'center';
    ctx.fillStyle = accentColor;
    ctx.font = '15px "Press Start 2P", monospace';
    ctx.fillText(title, 320, 220);

    if (subtitle) {
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '10.5px "Press Start 2P", monospace';
        ctx.fillText(subtitle, 320, 264);
    }
    ctx.globalAlpha = 1;
}

function drawActTitleCard(actNumber, actTitle, progress) {
    ctx.fillStyle = '#04060d';
    ctx.fillRect(0, 0, 640, 480);

    const alpha = progress < 0.2 ? progress / 0.2 : (progress > 0.8 ? (1 - progress) / 0.2 : 1);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    const lineHalfWidth = Math.min(progress * 540, 260);
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(320 - lineHalfWidth, 152, lineHalfWidth * 2, 5);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(320 - lineHalfWidth, 326, lineHalfWidth * 2, 5);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff0055';
    ctx.font = '28px "Press Start 2P", monospace';
    ctx.fillText(actNumber, 323, 223);
    ctx.fillStyle = '#ffcc00';
    ctx.font = '28px "Press Start 2P", monospace';
    ctx.fillText(actNumber, 320, 220);

    ctx.fillStyle = '#ffffff';
    ctx.font = '16px "Press Start 2P", monospace';
    ctx.fillText(actTitle, 320, 282);

    ctx.globalAlpha = 1;
}

function drawMovieLogoScreen(progress) {
    draw16BitBackground('residential_street', progress * 18, 0);
    draw16BitRain(progress * 18, 0);

    ctx.fillStyle = 'rgba(3, 6, 14, 0.56)';
    ctx.fillRect(0, 0, 640, 480);

    const scale = 0.96 + progress * 0.04;
    ctx.save();
    ctx.translate(320, 235);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#0f172a';
    fillRoundRect(-235, -96, 470, 192, 12);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-235, -96, 470, 192, 12);
    ctx.stroke();
    ctx.strokeStyle = '#ff0055';
    ctx.beginPath();
    ctx.roundRect(-226, -87, 452, 174, 8);
    ctx.stroke();

    ctx.fillStyle = '#ff0055';
    fillRoundRect(-22, -72, 44, 24, 4);
    ctx.fillStyle = '#ffcc00';
    fillRoundRect(-7, -64, 14, 10, 2);

    ctx.textAlign = 'center';
    ctx.font = '25px "Press Start 2P", monospace';
    ctx.fillStyle = '#ff0055';
    ctx.fillText('SOMBRAS DE NEON', 4, -6);
    ctx.fillStyle = '#00e5ff';
    ctx.fillText('SOMBRAS DE NEON', 0, -10);

    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffcc00';
    ctx.fillText('13 ATOS + EPÍLOGO', 0, 34);

    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('GEMINI STUDIOS • NOVA VERIDIA', 0, 64);

    ctx.restore();
}

function drawRollingCredits(progress) {
    ctx.fillStyle = '#03050a';
    ctx.fillRect(0, 0, 640, 480);

    const creditsLines = [
        { text: 'SOMBRAS DE NEON — EDIÇÃO DEFINITIVA + EPÍLOGO (V11)', color: '#00e5ff', size: 14 },
        { text: 'UMA PRODUÇÃO ORIGINAL GEMINI STUDIOS', color: '#ffcc00', size: 10.5 },
        { text: '', color: '#fff', size: 10 },

        { text: 'DIREÇÃO GERAL E SHOWRUNNERS', color: '#ff0055', size: 11.5 },
        { text: 'RAFAEL MONTEIRO • HELENA VANCE-KERR', color: '#ffffff', size: 10 },
        { text: 'DIREÇÃO DE SEGUNDA UNIDADE: CAIO ALBUQUERQUE', color: '#cbd5e1', size: 9 },
        { text: 'ASSISTENTE DE DIREÇÃO: ISABELA MONTENEGRO', color: '#cbd5e1', size: 9 },
        { text: '', color: '#fff', size: 10 },

        { text: 'ROTEIRO E NARRATIVA NEO-NOIR', color: '#00e5ff', size: 11.5 },
        { text: 'ROTEIRO ORIGINAL: LORENZO FALCÃO & CLARA LINS', color: '#ffffff', size: 9.5 },
        { text: 'ADAPTAÇÃO DOS 13 ATOS: EDUARDO BITTENCOURT', color: '#e2e8f0', size: 9 },
        { text: 'CONSULTORIA POLICIAL: CMTE. ROBERTO VASCONCELOS', color: '#cbd5e1', size: 8.5 },
        { text: '', color: '#fff', size: 10 },

        { text: 'PRODUÇÃO EXECUTIVA E GESTÃO', color: '#ffcc00', size: 11.5 },
        { text: 'GABRIEL CASTELLO • CAMILA NOGUEIRA', color: '#ffffff', size: 10 },
        { text: 'PRODUTOR ASSOCIADO: HENRIQUE VALADARES', color: '#e2e8f0', size: 9.5 },
        { text: 'GERENTE DE PRODUÇÃO: PATRÍCIA DRUMMOND', color: '#e2e8f0', size: 9 },
        { text: 'COORDENAÇÃO DE PÓS: RODRIGO TAVARES', color: '#cbd5e1', size: 9 },
        { text: '', color: '#fff', size: 10 },

        { text: 'ELENCO PRINCIPAL DE VOZES E CAPTURA', color: '#00e5ff', size: 11.5 },
        { text: 'MARCUS VANCE ........ DET. JULIAN VANCE', color: '#ffffff', size: 9.5 },
        { text: 'ELENA VALE ............ CLARA MOREAU', color: '#ffffff', size: 9.5 },
        { text: 'ARTHUR PENDELTON ...... COM. STERLING', color: '#ffffff', size: 9.5 },
        { text: 'VIKTOR KROV ........... VICTOR KAINE', color: '#ffffff', size: 9.5 },
        { text: 'SORA TAKAHASHI .... DRA. ELENA ROSTOVA', color: '#ffffff', size: 9.5 },
        { text: 'DAMON CROSS .......... VIPER (ASSASSINO)', color: '#ffffff', size: 9.5 },
        { text: 'LUCAS MERCER ........... SGT. MILLER', color: '#ffffff', size: 9.5 },
        { text: 'TOBIAS REED ......... SILAS (INFORMANTE)', color: '#ffffff', size: 9.5 },
        { text: 'SOFIA ALENCAR ... PROM. VALÉRIA CRUZ', color: '#ffffff', size: 9.5 },
        { text: 'KAI TAKEDA .......... CIPHER (HACKER)', color: '#ffffff', size: 9.5 },
        { text: '', color: '#fff', size: 10 },

        { text: 'ELENCO DE APOIO E VOZES ADICIONAIS', color: '#38bdf8', size: 11 },
        { text: 'RENATO GUSMÃO ..... JUIZ SUPREMO ALMEIDA', color: '#e2e8f0', size: 9 },
        { text: 'FERNANDA SALLES ..... ÂNCORA TELEJORNAL', color: '#e2e8f0', size: 9 },
        { text: 'BRUNO CALDEIRA ...... CAPITÃO DA SWAT', color: '#e2e8f0', size: 9 },
        { text: 'LARISSA MENDES ...... ENFERMEIRA CHEFE UTI', color: '#e2e8f0', size: 9 },
        { text: 'OTÁVIO PEIXOTO ...... GUARDA DO CAIS', color: '#e2e8f0', size: 9 },
        { text: '', color: '#fff', size: 10 },

        { text: 'DIREÇÃO DE ARTE E ANIMAÇÃO 16-BIT', color: '#ff0055', size: 11.5 },
        { text: 'DIRETOR DE ARTE: MATEUS VALENÇA', color: '#ffffff', size: 9.5 },
        { text: 'ANIMADOR LÍDER: LUCAS FERRAZ', color: '#e2e8f0', size: 9.5 },
        { text: 'DESIGN DE PERSONAGENS: MARINA SOLIS', color: '#e2e8f0', size: 9.5 },
        { text: 'ANIMAÇÃO LABIAL (LIP-SYNC): JULIANA PRADO', color: '#e2e8f0', size: 9 },
        { text: 'CENÁRIOS PARALLAX 2.5D: THIAGO ARAÚJO', color: '#e2e8f0', size: 9.5 },
        { text: 'ILUMINAÇÃO NEON & SHADERS: BEATRIZ LIMA', color: '#e2e8f0', size: 9.5 },
        { text: 'COREOGRAFIA BULLET-TIME: DIEGO SANTANA', color: '#e2e8f0', size: 9 },
        { text: '', color: '#fff', size: 10 },

        { text: 'TRILHA SONORA E DESIGN DE ÁUDIO 16-BIT', color: '#ffcc00', size: 11.5 },
        { text: 'COMPOSITORA PRINCIPAL: CLARA VANDENBERG', color: '#ffffff', size: 9.5 },
        { text: 'SÍNTESE FM & CHIPTUNE: ANDRÉ KOWALSKI', color: '#e2e8f0', size: 9 },
        { text: 'FOLEY E EFEITOS SONOROS: NATHALIA RIBEIRO', color: '#e2e8f0', size: 9 },
        { text: 'MIXAGEM E MASTERIZAÇÃO: FELIPE BORGES', color: '#e2e8f0', size: 9 },
        { text: '', color: '#fff', size: 10 },

        { text: 'ENGENHARIA DE ENGINE E FERRAMENTAS', color: '#00e5ff', size: 11.5 },
        { text: 'ARQUITETO DE ENGINE: VINÍCIUS BARROS', color: '#ffffff', size: 9.5 },
        { text: 'PROGRAMAÇÃO WEB AUDIO: GUSTAVO NASCIMENTO', color: '#e2e8f0', size: 9 },
        { text: 'ASEPRITE PRO 1.3 (SPRITES & ANIMAÇÃO LABIAL)', color: '#38bdf8', size: 8.8 },
        { text: 'GRAPHICSGALE & PYXEL EDIT (TILESETS 2.5D)', color: '#38bdf8', size: 8.8 },
        { text: 'BLENDER 4.2 COMPOSITOR (CÂMERA PARALLAX)', color: '#38bdf8', size: 8.8 },
        { text: 'FAMISTUDIO & DEFLESK FM (TRILHA 16-BIT)', color: '#38bdf8', size: 8.8 },
        { text: 'HTML5 CANVAS ENGINE & WEB AUDIO API', color: '#38bdf8', size: 8.8 },
        { text: '', color: '#fff', size: 10 },

        { text: 'CONTROLE DE QUALIDADE (QA) E TESTES', color: '#ff0055', size: 11 },
        { text: 'LÍDER DE QA: DANIELE FONSECA', color: '#ffffff', size: 9 },
        { text: 'TESTADORES: PEDRO HENRIQUE • AMANDA COSTA • IGOR LOPES', color: '#cbd5e1', size: 8.5 },
        { text: '', color: '#fff', size: 10 },

        { text: 'ESTÚDIOS E SUBDIVISÕES PARCEIRAS', color: '#00e5ff', size: 11.5 },
        { text: 'GEMINI STUDIOS — DIVISÃO INTERACTIVE & NOIR LABS', color: '#ffffff', size: 9 },
        { text: '20TH CENTURY FOX — FOX INTERACTIVE & DIGITAL', color: '#e2e8f0', size: 8.5 },
        { text: 'COLUMBIA PICTURES — TRISTAR & SCREEN GEMS DIVISION', color: '#e2e8f0', size: 8.5 },
        { text: 'UBISOFT — UBISOFT MONTREAL & FILM & TELEVISION', color: '#e2e8f0', size: 8.5 },
        { text: '', color: '#fff', size: 10 },

        { text: 'AGRADECIMENTOS ESPECIAIS', color: '#ffcc00', size: 11 },
        { text: 'A TODOS OS FÃS DE CINEMA NEO-NOIR E PIXEL ART 16-BIT', color: '#e2e8f0', size: 8.8 },
        { text: 'NOVA VERIDIA NUNCA DORME.', color: '#38bdf8', size: 9.5 },
        { text: '', color: '#fff', size: 10 },

        { text: 'OBRIGADO POR ASSISTIR', color: '#ff0055', size: 15 }
    ];

    const startY = 500;
    const totalScroll = 2550;
    const offsetY = startY - progress * totalScroll;

    ctx.textAlign = 'center';
    creditsLines.forEach((line, idx) => {
        const y = offsetY + idx * 32;
        if (y > -40 && y < 520 && line.text) {
            ctx.fillStyle = line.color;
            ctx.font = `${line.size}px "Press Start 2P", monospace`;
            ctx.fillText(line.text, 320, y);
        }
    });
}

// ==========================================
// 7. ROTEIRO COMPLETO: 13 ATOS (~1 MINUTO POR ATO) + CRÉDITOS EXTENSOS
// ==========================================
const SCRIPT = [
    {
        duration: 4000,
        type: 'credit',
        mood: 'intro',
        title: 'GEMINI STUDIOS APRESENTA',
        subtitle: 'EM ASSOCIAÇÃO COM FOX INTERACTIVE & DIGITAL',
        color: '#00e5ff'
    },
    {
        duration: 4000,
        type: 'credit',
        mood: 'intro',
        title: 'COLUMBIA TRISTAR & UBISOFT FILM',
        subtitle: 'UMA EXPERIÊNCIA CINEMATOGRÁFICA 16-BIT 2.5D',
        color: '#ffcc00'
    },
    {
        duration: 3800,
        type: 'credit',
        mood: 'intro',
        title: 'ESTRELANDO',
        subtitle: 'MARCUS VANCE • ELENA VALE • ARTHUR PENDELTON',
        color: '#ffffff'
    },
    {
        duration: 6000,
        type: 'logo',
        mood: 'noir'
    },

    // ====================================================
    // ATO I (~60s)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'noir',
        actNumber: 'ATO I',
        actTitle: 'A CHUVA SOBRE NOVA VERIDIA'
    },
    {
        duration: 14000,
        scene: 'residential_street',
        rain: true,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'julian',
        camStart: { x: -16, y: 0, zoom: 1.0, tilt: 0 },
        camEnd:   { x: 14, y: 4, zoom: 1.06, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Nova Veridia, 2084. Nas ruas residenciais antigas, cada janela iluminada esconde um segredo que o departamento prefere ignorar.',
        actors: [
            { id: 'julian', x: 126, y: 348, targetX: 220, yTarget: 348, z: 1.04, walk: true },
            { id: 'miller', x: 66, y: 340, targetX: 156, yTarget: 340, z: 0.96, walk: true }
        ]
    },
    {
        duration: 14000,
        scene: 'residential_street',
        rain: true,
        mood: 'noir',
        emotion: 'fear',
        talkingId: 'miller',
        camStart: { x: 18, y: 5, zoom: 1.10, tilt: 0 },
        camEnd:   { x: 26, y: 7, zoom: 1.15, tilt: 0 },
        speaker: 'Sgt. Miller',
        text: 'Detetive Vance! O rádio acabou de disparar: invadiram a mansão de Victor Kaine no topo da colina e levaram o Chip Ômega!',
        actors: [
            { id: 'julian', x: 220, y: 348, z: 1.04 },
            { id: 'miller', x: 156, y: 340, z: 0.96 }
        ]
    },
    {
        duration: 14000,
        scene: 'residential_street',
        rain: true,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'julian',
        camStart: { x: 26, y: 7, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 20, y: 5, zoom: 1.12, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'O cofre de Kaine tem segurança militar, Miller. Ninguém entra lá sem ajuda de dentro... Vamos até o Beco Escarlate ouvir Silas.',
        actors: [
            { id: 'julian', x: 220, y: 348, z: 1.04 },
            { id: 'miller', x: 156, y: 340, z: 0.96 }
        ]
    },
    {
        duration: 14000,
        scene: 'residential_street',
        rain: true,
        mood: 'noir',
        emotion: 'whisper',
        talkingId: 'miller',
        camStart: { x: 20, y: 5, zoom: 1.12, tilt: 0 },
        camEnd:   { x: 30, y: 8, zoom: 1.16, tilt: 0 },
        speaker: 'Sgt. Miller',
        text: 'O Comissário Sterling ordenou que a divisão de elite assumisse o caso sozinha. Ele não quer você farejando perto de Kaine.',
        actors: [
            { id: 'julian', x: 220, y: 348, z: 1.04 },
            { id: 'miller', x: 156, y: 340, z: 0.96 }
        ]
    },

    // ====================================================
    // ATO II (~60s)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'noir',
        actNumber: 'ATO II',
        actTitle: 'SUSSURROS NO BECO ESCARLATE'
    },
    {
        duration: 14000,
        scene: 'alley',
        rain: true,
        mood: 'noir',
        emotion: 'whisper',
        talkingId: 'silas',
        camStart: { x: 24, y: 6, zoom: 1.08, tilt: 0 },
        camEnd:   { x: 42, y: 10, zoom: 1.16, tilt: 0 },
        speaker: 'Silas (Informante)',
        text: 'Psiu... aqui nas sombras, detetive. Eu vi uma mulher de vestido vermelho correndo com uma maleta blindada da Kaine Corp...',
        actors: [
            { id: 'julian', x: 234, y: 348, z: 1.05 },
            { id: 'silas', x: 414, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'alley',
        rain: true,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'julian',
        camStart: { x: 42, y: 10, zoom: 1.16, tilt: 0 },
        camEnd:   { x: 34, y: 8, zoom: 1.14, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Vestido vermelho? Só pode ser Clara Moreau. Ela era arquivista da fundação... Por que arriscaria a vida roubando Kaine?',
        actors: [
            { id: 'julian', x: 234, y: 348, z: 1.05 },
            { id: 'silas', x: 414, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'alley',
        rain: true,
        mood: 'noir',
        emotion: 'fear',
        talkingId: 'silas',
        camStart: { x: 34, y: 8, zoom: 1.14, tilt: 0 },
        camEnd:   { x: 46, y: 10, zoom: 1.18, tilt: 0 },
        speaker: 'Silas (Informante)',
        text: 'Tome cuidado, Vance! Um mercenário de visor vermelho passou perguntando por ela há dez minutos. Ele parecia pronto para matar.',
        actors: [
            { id: 'julian', x: 234, y: 348, z: 1.05 },
            { id: 'silas', x: 414, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'alley',
        rain: true,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'julian',
        camStart: { x: 46, y: 10, zoom: 1.18, tilt: 0 },
        camEnd:   { x: 36, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Viper... Ele estava na prisão federal até ontem à noite. Se está solto nas ruas, alguém muito poderoso abriu as celas.',
        actors: [
            { id: 'julian', x: 234, y: 348, z: 1.05 },
            { id: 'silas', x: 414, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // ATO III (~60s)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'tension',
        actNumber: 'ATO III',
        actTitle: 'O PACTO DA MANSÃO KAINE'
    },
    {
        duration: 14000,
        scene: 'mansion_interior',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'kaine',
        camStart: { x: -10, y: 4, zoom: 1.04, tilt: 0 },
        camEnd:   { x: 18, y: 8, zoom: 1.14, tilt: 0 },
        speaker: 'Victor Kaine',
        text: 'EU FINANCIO METADE DA SUA DELEGACIA, STERLING! SE AQUELE CHIP VAZAR PARA A IMPRENSA, NÓS DOIS VAMOS PARA A CADEIA!',
        actors: [
            { id: 'kaine', x: 260, y: 348, z: 1.06 },
            { id: 'sterling', x: 386, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'mansion_interior',
        rain: false,
        mood: 'tension',
        emotion: 'whisper',
        talkingId: 'sterling',
        camStart: { x: 18, y: 8, zoom: 1.14, tilt: 0 },
        camEnd:   { x: 30, y: 10, zoom: 1.20, tilt: 0 },
        speaker: 'Comissário Sterling',
        text: 'Controle-se, Victor. Já liberei Viper das celas federais. Quando ele alcançar a garota, o assunto estará encerrado para sempre.',
        actors: [
            { id: 'kaine', x: 260, y: 348, z: 1.06 },
            { id: 'sterling', x: 386, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'mansion_interior',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'kaine',
        camStart: { x: 30, y: 10, zoom: 1.20, tilt: 0 },
        camEnd:   { x: 22, y: 8, zoom: 1.16, tilt: 0 },
        speaker: 'Victor Kaine',
        text: 'E quanto ao detetive Julian Vance? Ele fareja mentiras como um cão de caça e já está fazendo perguntas no submundo!',
        actors: [
            { id: 'kaine', x: 260, y: 348, z: 1.06 },
            { id: 'sterling', x: 386, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'mansion_interior',
        rain: false,
        mood: 'tension',
        emotion: 'whisper',
        talkingId: 'sterling',
        camStart: { x: 22, y: 8, zoom: 1.16, tilt: 0 },
        camEnd:   { x: 32, y: 10, zoom: 1.20, tilt: 0 },
        speaker: 'Comissário Sterling',
        text: 'Se Julian cruzar o caminho de Viper, receberá um funeral com honras militares. Ninguém desafia a cúpula de Nova Veridia.',
        actors: [
            { id: 'kaine', x: 260, y: 348, z: 1.06 },
            { id: 'sterling', x: 386, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // ATO IV (~60s)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'tension',
        actNumber: 'ATO IV',
        actTitle: 'BALÍSTICA E TRAIÇÃO'
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'tension',
        emotion: 'fear',
        talkingId: 'elena',
        camStart: { x: 0, y: 4, zoom: 1.05, tilt: 0 },
        camEnd:   { x: 22, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Dra. Elena Rostova',
        text: 'Julian, olhe o laudo balístico! O chefe de segurança de Kaine não foi morto por invasores... a bala veio de uma arma oficial da polícia!',
        actors: [
            { id: 'elena', x: 214, y: 348, z: 1.05 },
            { id: 'julian', x: 340, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'julian',
        camStart: { x: 22, y: 8, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 30, y: 10, zoom: 1.20, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Sterling executou a própria testemunha para incriminar a Clara! Preciso encontrá-la antes que os matadores cheguem ao prédio dela.',
        actors: [
            { id: 'elena', x: 214, y: 348, z: 1.05 },
            { id: 'julian', x: 340, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'tension',
        emotion: 'whisper',
        talkingId: 'elena',
        camStart: { x: 30, y: 10, zoom: 1.20, tilt: 0 },
        camEnd:   { x: 24, y: 8, zoom: 1.16, tilt: 0 },
        speaker: 'Dra. Elena Rostova',
        text: 'Tranquei uma cópia criptografada deste laudo no meu cofre pessoal. Se algo acontecer com você, entregarei tudo à Promotoria.',
        actors: [
            { id: 'elena', x: 214, y: 348, z: 1.05 },
            { id: 'julian', x: 340, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'tension',
        emotion: 'noir',
        talkingId: 'julian',
        camStart: { x: 24, y: 8, zoom: 1.16, tilt: 0 },
        camEnd:   { x: 18, y: 6, zoom: 1.12, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Obrigado, Elena. A partir de agora, não confie em nenhum distintivo dentro deste prédio. Estou indo para casa.',
        actors: [
            { id: 'elena', x: 214, y: 348, z: 1.05 },
            { id: 'julian', x: 340, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // ATO V (~60s)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'romance',
        actNumber: 'ATO V',
        actTitle: 'REFÚGIO ENTRE SOMBRAS'
    },
    {
        duration: 14000,
        scene: 'julian_apartment',
        rain: false,
        mood: 'romance',
        emotion: 'fear',
        talkingId: 'clara',
        camStart: { x: -10, y: 4, zoom: 1.04, tilt: 0 },
        camEnd:   { x: 16, y: 8, zoom: 1.14, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Julian... perdoe-me por invadir seu apartamento. Cercaram minha rua inteira... Você era a única pessoa em quem eu podia confiar.',
        actors: [
            { id: 'clara', x: 374, y: 348, z: 1.06, flip: true },
            { id: 'julian', x: 186, y: 348, targetX: 286, yTarget: 348, z: 1.06, walk: true }
        ]
    },
    {
        duration: 14000,
        scene: 'julian_apartment',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'julian',
        camStart: { x: 16, y: 8, zoom: 1.14, tilt: 0 },
        camEnd:   { x: 26, y: 10, zoom: 1.20, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Respire fundo, Clara. Enquanto eu estiver de pé, nenhum homem de Sterling vai atravessar aquela porta.',
        actors: [
            { id: 'clara', x: 374, y: 348, z: 1.06, flip: true },
            { id: 'julian', x: 300, y: 348, z: 1.06 }
        ]
    },
    {
        duration: 14000,
        scene: 'julian_apartment',
        rain: false,
        mood: 'romance',
        emotion: 'grief',
        talkingId: 'clara',
        camStart: { x: 26, y: 10, zoom: 1.20, tilt: 0 },
        camEnd:   { x: 20, y: 8, zoom: 1.16, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Meu irmão descobriu que a Kaine Corp adulterava remédios nos bairros pobres... Eles o calaram. Este chip contém todas as transferências.',
        actors: [
            { id: 'clara', x: 374, y: 348, z: 1.06, flip: true },
            { id: 'julian', x: 300, y: 348, z: 1.06 }
        ]
    },
    {
        duration: 14000,
        scene: 'julian_apartment',
        rain: false,
        mood: 'romance',
        emotion: 'noir',
        talkingId: 'julian',
        camStart: { x: 20, y: 8, zoom: 1.16, tilt: 0 },
        camEnd:   { x: 26, y: 9, zoom: 1.18, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Não podemos transmiti-lo da delegacia, os servidores estão grampeados. Vamos ao clube Blue Velvet encontrar um contato seguro.',
        actors: [
            { id: 'clara', x: 374, y: 348, z: 1.06, flip: true },
            { id: 'julian', x: 300, y: 348, z: 1.06 }
        ]
    },

    // ====================================================
    // ATO VI (~60s)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'romance',
        actNumber: 'ATO VI',
        actTitle: 'ÚLTIMA VALSA NO BLUE VELVET'
    },
    {
        duration: 14000,
        scene: 'club',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'clara',
        camStart: { x: 0, y: 4, zoom: 1.05, tilt: 0 },
        camEnd:   { x: 26, y: 9, zoom: 1.16, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Quando enviarmos esses arquivos para a rede global, Julian... me prometa que vamos deixar Nova Veridia para trás.',
        actors: [
            { id: 'clara', x: 380, y: 346, z: 1.06, flip: true },
            { id: 'julian', x: 314, y: 348, z: 1.06 }
        ]
    },
    {
        duration: 14000,
        scene: 'club',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'julian',
        camStart: { x: 26, y: 9, zoom: 1.16, tilt: 0 },
        camEnd:   { x: 20, y: 7, zoom: 1.14, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Eu prometo. O satélite do cais abre janela de transmissão à meia-noite. Amanhã estaremos longe desta chuva.',
        actors: [
            { id: 'clara', x: 380, y: 346, z: 1.06, flip: true },
            { id: 'julian', x: 314, y: 348, z: 1.06 }
        ]
    },
    {
        duration: 14000,
        scene: 'club',
        rain: false,
        mood: 'romance',
        emotion: 'whisper',
        talkingId: 'clara',
        camStart: { x: 20, y: 7, zoom: 1.14, tilt: 0 },
        camEnd:   { x: 28, y: 9, zoom: 1.18, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Antes de conhecer você, eu achava que não restava ninguém honesto nesta cidade. Obrigada por não soltar a minha mão.',
        actors: [
            { id: 'clara', x: 380, y: 346, z: 1.06, flip: true },
            { id: 'julian', x: 314, y: 348, z: 1.06 }
        ]
    },
    {
        duration: 14000,
        scene: 'club',
        rain: false,
        mood: 'tension',
        emotion: 'noir',
        talkingId: 'julian',
        camStart: { x: 28, y: 9, zoom: 1.18, tilt: 0 },
        camEnd:   { x: 18, y: 6, zoom: 1.12, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'O relógio marca onze e quarenta. Avisei Miller para dar cobertura discreta no perímetro do porto. Vamos agora.',
        actors: [
            { id: 'clara', x: 380, y: 346, z: 1.06, flip: true },
            { id: 'julian', x: 314, y: 348, z: 1.06 }
        ]
    },

    // ====================================================
    // ATO VII (~60s)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'tension',
        actNumber: 'ATO VII',
        actTitle: 'EMBOSCADA NO CAIS NEBLINADO'
    },
    {
        duration: 14000,
        scene: 'docks',
        rain: true,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'viper',
        camStart: { x: 18, y: 7, zoom: 1.06, tilt: 0 },
        camEnd:   { x: 40, y: 10, zoom: 1.16, tilt: 0 },
        speaker: 'Viper (Assassino)',
        text: 'PARADOS! LARGUE A MALETA, VANCE! Ordens diretas do Comissário Sterling: ninguém sai vivo deste píer!',
        actors: [
            { id: 'julian', x: 186, y: 350, z: 1.06, showGun: true },
            { id: 'clara', x: 126, y: 344, z: 1.0 },
            { id: 'viper', x: 454, y: 350, z: 1.06, flip: true, showGun: true },
            { id: 'miller', x: 514, y: 340, z: 0.96, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'docks',
        rain: true,
        mood: 'tension',
        emotion: 'grief',
        talkingId: 'miller',
        camStart: { x: 40, y: 10, zoom: 1.16, tilt: 0 },
        camEnd:   { x: 50, y: 10, zoom: 1.20, tilt: 0 },
        speaker: 'Sgt. Miller',
        text: 'Me perdoe, Julian... Sterling pagou a cirurgia da minha filha. Eu fui fraco e entreguei a rota de vocês...',
        actors: [
            { id: 'julian', x: 186, y: 350, z: 1.06, showGun: true },
            { id: 'viper', x: 454, y: 350, z: 1.06, flip: true, showGun: true },
            { id: 'miller', x: 514, y: 340, z: 0.96, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'docks',
        rain: true,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'julian',
        camStart: { x: 50, y: 10, zoom: 1.20, tilt: 0 },
        camEnd:   { x: 38, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Abaixe a arma, Miller! Ainda dá tempo de escolher o lado certo do distintivo! Não deixe o medo destruir sua honra!',
        actors: [
            { id: 'julian', x: 186, y: 350, z: 1.06, showGun: true },
            { id: 'viper', x: 454, y: 350, z: 1.06, flip: true, showGun: true },
            { id: 'miller', x: 514, y: 340, z: 0.96, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'docks',
        rain: true,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'viper',
        camStart: { x: 38, y: 8, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 46, y: 10, zoom: 1.18, tilt: 0 },
        speaker: 'Viper (Assassino)',
        text: 'Chega de sermão, detetive! A janela do satélite abriu e a garota vai morrer agora mesmo!',
        actors: [
            { id: 'julian', x: 186, y: 350, z: 1.06, showGun: true },
            { id: 'clara', x: 126, y: 344, z: 1.0 },
            { id: 'viper', x: 454, y: 350, z: 1.06, flip: true, showGun: true }
        ]
    },

    // ====================================================
    // ATO VIII (~60s) - COM O TIRO ÉPICO EM CÂMERA LENTA
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'tragic',
        actNumber: 'ATO VIII',
        actTitle: 'O PREÇO DA VERDADE'
    },
    {
        duration: 12000,
        scene: 'docks',
        rain: true,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'julian',
        camStart: { x: 26, y: 8, zoom: 1.12, tilt: 0 },
        camEnd:   { x: 44, y: 12, zoom: 1.18, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'CLARA, CORRA PARA O TERMINAL AGORA! INICIE O UPLOAD! EU SEGURO O FOGO DELES AQUI!',
        actors: [
            { id: 'julian', x: 210, y: 350, targetX: 280, yTarget: 350, z: 1.06, walk: true, showGun: true },
            { id: 'clara', x: 150, y: 346, targetX: 256, yTarget: 344, z: 1.02, walk: true },
            { id: 'viper', x: 454, y: 350, z: 1.06, flip: true, showGun: true }
        ]
    },
    {
        duration: 11000,
        scene: 'docks',
        rain: true,
        mood: 'slowmo',
        emotion: 'fear',
        talkingId: 'clara',
        isSlowMoShot: true,
        camStart: { x: 34, y: 12, zoom: 1.24, tilt: -0.015 },
        camEnd:   { x: 58, y: 18, zoom: 1.38, tilt: 0.015 },
        speaker: 'Clara Moreau',
        text: 'JULIAN, NÃO!!',
        actors: [
            { id: 'julian', x: 280, y: 350, targetX: 320, yTarget: 350, z: 1.08, showGun: true, isHeroShield: true },
            { id: 'clara', x: 256, y: 344, targetX: 274, yTarget: 344, z: 1.02 },
            { id: 'viper', x: 454, y: 350, z: 1.08, flip: true, showGun: true, isShooter: true }
        ]
    },
    {
        duration: 16500,
        scene: 'docks',
        rain: true,
        mood: 'tragic',
        emotion: 'grief',
        talkingId: 'clara',
        camStart: { x: 56, y: 14, zoom: 1.18, tilt: 0 },
        camEnd:   { x: 66, y: 16, zoom: 1.24, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'VOCÊ ENTROU NA FRENTE DO DISPARO! POR FAVOR, FICA COMIGO, JULIAN, NÃO FECHA OS OLHOS!',
        actors: [
            { id: 'julian', x: 324, y: 364, z: 1.06, fallen: true },
            { id: 'clara', x: 376, y: 348, z: 1.06, flip: true },
            { id: 'viper', x: 486, y: 364, z: 1.05, fallen: true }
        ]
    },
    {
        duration: 16500,
        scene: 'docks',
        rain: true,
        mood: 'tragic',
        emotion: 'whisper',
        talkingId: 'julian',
        camStart: { x: 66, y: 16, zoom: 1.24, tilt: 0 },
        camEnd:   { x: 58, y: 14, zoom: 1.18, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Miller acertou o Viper... e a barra chegou a 100%... Você está livre, Clara... Não deixe a verdade morrer...',
        actors: [
            { id: 'julian', x: 324, y: 364, z: 1.06, fallen: true },
            { id: 'clara', x: 374, y: 348, z: 1.06, flip: true }
        ]
    },

    // ====================================================
    // ATO IX (~60s): ENTRE A VIDA E A MORTE
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'tragic',
        actNumber: 'ATO IX',
        actTitle: 'ENTRE A VIDA E A MORTE'
    },
    {
        duration: 14000,
        scene: 'hospital',
        rain: false,
        mood: 'tragic',
        emotion: 'grief',
        talkingId: 'clara',
        camStart: { x: -10, y: 4, zoom: 1.04, tilt: 0 },
        camEnd:   { x: 16, y: 8, zoom: 1.14, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Doutora Elena, diga a verdade! Faz quatro horas que Julian entrou na sala de cirurgia... Ele vai sobreviver?',
        actors: [
            { id: 'clara', x: 240, y: 348, z: 1.05 },
            { id: 'elena', x: 360, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'hospital',
        rain: false,
        mood: 'tragic',
        emotion: 'whisper',
        talkingId: 'elena',
        camStart: { x: 16, y: 8, zoom: 1.14, tilt: 0 },
        camEnd:   { x: 24, y: 10, zoom: 1.18, tilt: 0 },
        speaker: 'Dra. Elena Rostova',
        text: 'A bala parou a milímetros do coração, Clara. Os cirurgiões conseguiram remover o projétil, mas ele está em coma induzido.',
        actors: [
            { id: 'clara', x: 240, y: 348, z: 1.05 },
            { id: 'elena', x: 360, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'hospital',
        rain: false,
        mood: 'tension',
        emotion: 'fear',
        talkingId: 'miller',
        camStart: { x: 24, y: 10, zoom: 1.18, tilt: 0 },
        camEnd:   { x: 32, y: 10, zoom: 1.20, tilt: 0 },
        speaker: 'Sgt. Miller',
        text: 'Clara! Sterling bloqueou o sinal do satélite antes da transmissão terminar! Os arquivos foram fragmentados na rede subterrânea!',
        actors: [
            { id: 'clara', x: 220, y: 348, z: 1.05 },
            { id: 'elena', x: 320, y: 348, z: 1.05, flip: true },
            { id: 'miller', x: 430, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'hospital',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'clara',
        camStart: { x: 32, y: 10, zoom: 1.20, tilt: 0 },
        camEnd:   { x: 20, y: 7, zoom: 1.14, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Julian deu o próprio sangue para salvar essas provas. Miller, me leve até o único hacker capaz de reconstruir o Chip Ômega!',
        actors: [
            { id: 'clara', x: 220, y: 348, z: 1.05 },
            { id: 'miller', x: 430, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // ATO X (~60s): O CÓDIGO FANTASMA
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'noir',
        actNumber: 'ATO X',
        actTitle: 'O CÓDIGO FANTASMA'
    },
    {
        duration: 14000,
        scene: 'hacker_bunker',
        rain: false,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'cipher',
        camStart: { x: -12, y: 4, zoom: 1.05, tilt: 0 },
        camEnd:   { x: 18, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Cipher (Hacker)',
        text: 'Que obra de arte, Clara! O algoritmo militar da Kaine Corp usa criptografia quântica de três camadas... mas nada é invencível.',
        actors: [
            { id: 'cipher', x: 220, y: 348, z: 1.05 },
            { id: 'clara', x: 340, y: 348, z: 1.05, flip: true },
            { id: 'miller', x: 430, y: 348, z: 1.02, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'hacker_bunker',
        rain: false,
        mood: 'tension',
        emotion: 'fear',
        talkingId: 'clara',
        camStart: { x: 18, y: 8, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 26, y: 10, zoom: 1.18, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Quanto tempo você precisa, Cipher? Os esquadrões táticos de Sterling estão varrendo todos os túneis do setor sul.',
        actors: [
            { id: 'cipher', x: 220, y: 348, z: 1.05 },
            { id: 'clara', x: 340, y: 348, z: 1.05, flip: true },
            { id: 'miller', x: 430, y: 348, z: 1.02, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'hacker_bunker',
        rain: false,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'cipher',
        camStart: { x: 26, y: 10, zoom: 1.18, tilt: 0 },
        camEnd:   { x: 20, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Cipher (Hacker)',
        text: 'Bingo! Reconstruí 100% dos registros bancários e as ordens de assassinato assinadas pelo Comissário Sterling e por Victor Kaine!',
        actors: [
            { id: 'cipher', x: 220, y: 348, z: 1.05 },
            { id: 'clara', x: 340, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'hacker_bunker',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'miller',
        camStart: { x: 20, y: 8, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 30, y: 10, zoom: 1.20, tilt: 0 },
        speaker: 'Sgt. Miller',
        text: 'Vou me entregar à Promotora Valéria Cruz como testemunha-chave. Com meu depoimento e esse arquivo, eles não têm escapatória!',
        actors: [
            { id: 'clara', x: 340, y: 348, z: 1.05, flip: true },
            { id: 'miller', x: 430, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // ATO XI (~60s): O CERCO À DELEGACIA CENTRAL
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'tension',
        actNumber: 'ATO XI',
        actTitle: 'O CERCO À DELEGACIA CENTRAL'
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'sterling',
        camStart: { x: -10, y: 4, zoom: 1.05, tilt: 0 },
        camEnd:   { x: 18, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Comissário Sterling',
        text: 'CORTEM TODAS AS COMUNICAÇÕES DO PRÉDIO! Ninguém entra e ninguém sai até que eu recupere o disco da Promotoria!',
        actors: [
            { id: 'sterling', x: 210, y: 348, z: 1.06 },
            { id: 'valeria', x: 360, y: 348, z: 1.05, flip: true },
            { id: 'elena', x: 440, y: 348, z: 1.04, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'valeria',
        camStart: { x: 18, y: 8, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 26, y: 10, zoom: 1.18, tilt: 0 },
        speaker: 'Promotora Valéria Cruz',
        text: 'É tarde demais, Sterling! Os telões de toda Nova Veridia já estão transmitindo suas gravações ao vivo! Sua tropa acabou de abaixar as armas!',
        actors: [
            { id: 'sterling', x: 210, y: 348, z: 1.06 },
            { id: 'valeria', x: 360, y: 348, z: 1.05, flip: true },
            { id: 'elena', x: 440, y: 348, z: 1.04, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'tension',
        emotion: 'fear',
        talkingId: 'sterling',
        camStart: { x: 26, y: 10, zoom: 1.18, tilt: 0 },
        camEnd:   { x: 20, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Comissário Sterling',
        text: 'Não... isso é impossível! Eu construí este departamento com as minhas próprias mãos! Vocês não podem me algemar!',
        actors: [
            { id: 'sterling', x: 210, y: 348, z: 1.06 },
            { id: 'valeria', x: 360, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'precinct',
        rain: false,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'elena',
        camStart: { x: 20, y: 8, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 28, y: 9, zoom: 1.18, tilt: 0 },
        speaker: 'Dra. Elena Rostova',
        text: 'A justiça chegou, Comissário. E Victor Kaine já foi interceptado no aeroporto particular antes de conseguir decolar.',
        actors: [
            { id: 'sterling', x: 210, y: 348, z: 1.06 },
            { id: 'elena', x: 440, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // ATO XII (~60s): O JULGAMENTO DE NOVA VERIDIA
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'noir',
        actNumber: 'ATO XII',
        actTitle: 'O JULGAMENTO DE NOVA VERIDIA'
    },
    {
        duration: 14000,
        scene: 'courtroom',
        rain: false,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'valeria',
        camStart: { x: -10, y: 4, zoom: 1.04, tilt: 0 },
        camEnd:   { x: 16, y: 8, zoom: 1.14, tilt: 0 },
        speaker: 'Promotora Valéria Cruz',
        text: 'Meritíssimo, as provas do Chip Ômega, o laudo balístico e a confissão do Sargento Miller comprovam cada crime desta organização.',
        actors: [
            { id: 'valeria', x: 210, y: 348, z: 1.05 },
            { id: 'kaine', x: 360, y: 348, z: 1.05, flip: true },
            { id: 'sterling', x: 440, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'courtroom',
        rain: false,
        mood: 'tension',
        emotion: 'anger',
        talkingId: 'kaine',
        camStart: { x: 16, y: 8, zoom: 1.14, tilt: 0 },
        camEnd:   { x: 26, y: 10, zoom: 1.18, tilt: 0 },
        speaker: 'Victor Kaine',
        text: 'Vocês não entendem! Sem o dinheiro da Kaine Corp, esta cidade vai ruir em menos de seis meses!',
        actors: [
            { id: 'valeria', x: 210, y: 348, z: 1.05 },
            { id: 'kaine', x: 360, y: 348, z: 1.05, flip: true },
            { id: 'sterling', x: 440, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'courtroom',
        rain: false,
        mood: 'noir',
        emotion: 'noir',
        talkingId: 'clara',
        camStart: { x: 26, y: 10, zoom: 1.18, tilt: 0 },
        camEnd:   { x: 20, y: 8, zoom: 1.15, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Uma cidade construída sobre vidas inocentes não merece ficar de pé, Victor. Hoje Nova Veridia começa a se reerguer.',
        actors: [
            { id: 'clara', x: 210, y: 348, z: 1.05 },
            { id: 'kaine', x: 360, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'courtroom',
        rain: false,
        mood: 'romance',
        emotion: 'whisper',
        talkingId: 'elena',
        camStart: { x: 20, y: 8, zoom: 1.15, tilt: 0 },
        camEnd:   { x: 28, y: 9, zoom: 1.18, tilt: 0 },
        speaker: 'Dra. Elena Rostova',
        text: 'Clara! Acabei de receber uma ligação do Hospital Central... Os monitores dispararam... Julian acordou do coma!',
        actors: [
            { id: 'clara', x: 210, y: 348, z: 1.05 },
            { id: 'elena', x: 340, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // ATO XIII (~60s): AMANHECER SEM NEON
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'romance',
        actNumber: 'ATO XIII',
        actTitle: 'AMANHECER SEM NEON'
    },
    {
        duration: 14000,
        scene: 'daylight_park',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'clara',
        camStart: { x: -12, y: 4, zoom: 1.04, tilt: 0 },
        camEnd:   { x: 16, y: 6, zoom: 1.12, tilt: 0 },
        speaker: 'Clara Moreau',
        text: 'Olhe para o céu, Julian... Pela primeira vez em anos, o sol atravessou as nuvens cinzentas de Nova Veridia.',
        actors: [
            { id: 'julian', x: 240, y: 348, z: 1.06 },
            { id: 'clara', x: 330, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'daylight_park',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'julian',
        camStart: { x: 16, y: 6, zoom: 1.12, tilt: 0 },
        camEnd:   { x: 24, y: 8, zoom: 1.16, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'Os médicos disseram que eu tive sorte, Clara... mas a verdade é que eu tinha um motivo muito forte para voltar.',
        actors: [
            { id: 'julian', x: 240, y: 348, z: 1.06 },
            { id: 'clara', x: 330, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'daylight_park',
        rain: false,
        mood: 'romance',
        emotion: 'noir',
        talkingId: 'elena',
        camStart: { x: 24, y: 8, zoom: 1.16, tilt: 0 },
        camEnd:   { x: 18, y: 6, zoom: 1.12, tilt: 0 },
        speaker: 'Dra. Elena Rostova',
        text: 'A Promotoria acabou de anunciar a reforma total da polícia e a devolução dos fundos desviados aos hospitais dos bairros.',
        actors: [
            { id: 'julian', x: 220, y: 348, z: 1.06 },
            { id: 'clara', x: 310, y: 348, z: 1.05, flip: true },
            { id: 'elena', x: 420, y: 348, z: 1.05, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'daylight_park',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'julian',
        camStart: { x: 18, y: 6, zoom: 1.12, tilt: 0 },
        camEnd:   { x: 10, y: 4, zoom: 1.08, tilt: 0 },
        speaker: 'Det. Julian Vance',
        text: 'As sombras finalmente recuaram, Clara. Nossa história está apenas começando.',
        actors: [
            { id: 'julian', x: 240, y: 348, z: 1.06 },
            { id: 'clara', x: 330, y: 348, z: 1.05, flip: true }
        ]
    },

    // ====================================================
    // EPÍLOGO (~60s): VOTOS SOB O SOL DE NOVA VERIDIA (CASAMENTO)
    // ====================================================
    {
        duration: 4000,
        type: 'act_card',
        mood: 'romance',
        actNumber: 'EPÍLOGO',
        actTitle: 'VOTOS SOB O SOL DE NOVA VERIDIA'
    },
    {
        duration: 14000,
        scene: 'wedding_church',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'sterling',
        camStart: { x: -10, y: 4, zoom: 1.04, tilt: 0 },
        camEnd:   { x: 10, y: 6, zoom: 1.10, tilt: 0 },
        speaker: 'Juiz de Paz & Convidados',
        text: 'Diante de toda Nova Veridia libertada, celebramos hoje a união de Julian Vance e Clara Moreau, que provaram que a verdade sempre vence.',
        actors: [
            { id: 'elena', x: 136, y: 348, z: 1.02 },
            { id: 'miller', x: 196, y: 348, z: 1.03 },
            { id: 'julian_groom', x: 286, y: 350, z: 1.07 },
            { id: 'clara_bride', x: 354, y: 350, z: 1.07, flip: true },
            { id: 'valeria', x: 446, y: 348, z: 1.03, flip: true },
            { id: 'cipher', x: 506, y: 348, z: 1.02, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'wedding_church',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'julian_groom',
        camStart: { x: 8, y: 5, zoom: 1.08, tilt: 0 },
        camEnd:   { x: 14, y: 6, zoom: 1.12, tilt: 0 },
        speaker: 'Julian Vance',
        text: 'Clara, nas noites mais escuras desta cidade, você foi a única luz que me guiou. Prometo proteger e amar você por todos os nossos dias.',
        actors: [
            { id: 'elena', x: 136, y: 348, z: 1.02 },
            { id: 'miller', x: 196, y: 348, z: 1.03 },
            { id: 'julian_groom', x: 286, y: 350, z: 1.07 },
            { id: 'clara_bride', x: 354, y: 350, z: 1.07, flip: true },
            { id: 'valeria', x: 446, y: 348, z: 1.03, flip: true },
            { id: 'cipher', x: 506, y: 348, z: 1.02, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'wedding_church',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'clara_bride',
        camStart: { x: 14, y: 6, zoom: 1.12, tilt: 0 },
        camEnd:   { x: 10, y: 5, zoom: 1.10, tilt: 0 },
        speaker: 'Clara Vance',
        text: 'Você arriscou a própria vida por mim no cais, Julian. Hoje não temos mais sombras nem segredos... Eu aceito, para sempre.',
        actors: [
            { id: 'elena', x: 136, y: 348, z: 1.02 },
            { id: 'miller', x: 196, y: 348, z: 1.03 },
            { id: 'julian_groom', x: 286, y: 350, z: 1.07 },
            { id: 'clara_bride', x: 354, y: 350, z: 1.07, flip: true },
            { id: 'valeria', x: 446, y: 348, z: 1.03, flip: true },
            { id: 'cipher', x: 506, y: 348, z: 1.02, flip: true }
        ]
    },
    {
        duration: 14000,
        scene: 'wedding_church',
        rain: false,
        mood: 'romance',
        emotion: 'romance',
        talkingId: 'elena',
        camStart: { x: 10, y: 5, zoom: 1.08, tilt: 0 },
        camEnd:   { x: 0, y: 2, zoom: 1.02, tilt: 0 },
        speaker: 'Dra. Elena Rostova & Sgt. Miller',
        text: 'VIVA OS NOIVOS! Que a paz de hoje dure por gerações em Nova Veridia!',
        actors: [
            { id: 'elena', x: 136, y: 348, z: 1.02 },
            { id: 'miller', x: 196, y: 348, z: 1.03 },
            { id: 'julian_groom', x: 298, y: 350, z: 1.07 },
            { id: 'clara_bride', x: 342, y: 350, z: 1.07, flip: true },
            { id: 'valeria', x: 446, y: 348, z: 1.03, flip: true },
            { id: 'cipher', x: 506, y: 348, z: 1.02, flip: true }
        ]
    },

    // ====================================================
    // CRÉDITOS ROLANTES FINAIS (EXTENSOS E COMPLETOS - 36s)
    // ====================================================
    {
        duration: 36000,
        type: 'rolling_credits',
        mood: 'credits'
    }
];

const btnPauseHud = document.getElementById('btn-pause-hud');
const pauseOverlay = document.getElementById('pause-overlay');
const pauseSceneInfo = document.getElementById('pause-scene-info');
const btnResume = document.getElementById('btn-resume');
const btnRestart = document.getElementById('btn-restart');
const btnHome = document.getElementById('btn-home');

let currentSceneIdx = 0;
let sceneStartTime = 0;
let animFrameId = null;
let shotFiredTriggered = false;
let shotImpactTriggered = false;
let isPaused = false;
let pauseStartedAt = 0;

function togglePause(forceState) {
    const isPlayingVideo = !introPlayer.classList.contains('hidden') || !studioFallback.classList.contains('hidden');
    const isPlayingMovie = !canvas.classList.contains('hidden');
    if (!isPlayingVideo && !isPlayingMovie) return;

    isPaused = typeof forceState === 'boolean' ? forceState : !isPaused;

    if (isPaused) {
        pauseStartedAt = performance.now();
        pauseOverlay.classList.remove('hidden');
        btnPauseHud.innerText = '▶ RETOMAR';

        if (isPlayingVideo) {
            if (!introPlayer.classList.contains('hidden')) introPlayer.pause();
            if (skipIntroTimer) {
                clearTimeout(skipIntroTimer);
                skipIntroTimer = null;
                skipRemainingMs = Math.max(0, skipRemainingMs - (pauseStartedAt - introSequenceStartedAt));
            }
            pauseSceneInfo.innerText = `Abertura de Estúdio (${currentIntroIndex + 1}/3)`;
        } else {
            const sc = SCRIPT[currentSceneIdx];
            pauseSceneInfo.innerText = sc && sc.speaker
                ? `Cena ${currentSceneIdx + 1}/${SCRIPT.length} • ${sc.speaker}`
                : `Cena ${currentSceneIdx + 1}/${SCRIPT.length}`;
        }

        if (soundtrack.ctx && soundtrack.ctx.state === 'running') {
            soundtrack.ctx.suspend();
        }
    } else {
        pauseOverlay.classList.add('hidden');
        btnPauseHud.innerText = '❚❚ PAUSA';

        if (isPlayingVideo) {
            if (!introPlayer.classList.contains('hidden')) introPlayer.play().catch(() => {});
            if (btnSkipIntro.classList.contains('hidden') && skipRemainingMs > 0) {
                scheduleSkipIntroButton(skipRemainingMs);
            }
        } else {
            const pausedDuration = performance.now() - pauseStartedAt;
            sceneStartTime += pausedDuration;
        }

        if (soundtrack.ctx && soundtrack.ctx.state === 'suspended') {
            soundtrack.ctx.resume();
        }
    }
}

btnPauseHud.addEventListener('click', () => togglePause());
btnResume.addEventListener('click', () => togglePause(false));

btnRestart.addEventListener('click', () => {
    if (isPaused) togglePause(false);
    if (!introPlayer.classList.contains('hidden') || !studioFallback.classList.contains('hidden')) {
        skipAllIntroVideos();
        return;
    }
    currentSceneIdx = 0;
    sceneStartTime = performance.now();
    shotFiredTriggered = false;
    shotImpactTriggered = false;
});

btnHome.addEventListener('click', () => {
    if (!introPlayer.classList.contains('hidden')) {
        introPlayer.pause();
        introPlayer.src = '';
    }
    returnToStartScreen();
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'p' || e.key === 'P') {
        togglePause();
    }
});

function start16BitMovie() {
    canvas.classList.remove('hidden');
    btnPauseHud.classList.remove('hidden');
    soundtrack.init();
    currentSceneIdx = 0;
    sceneStartTime = performance.now();
    shotFiredTriggered = false;
    shotImpactTriggered = false;
    renderLoop();
}

function renderLoop(now = performance.now()) {
    if (isPaused) {
        animFrameId = requestAnimationFrame(renderLoop);
        return;
    }
    const sceneData = SCRIPT[currentSceneIdx];

    if (!sceneData) {
        returnToStartScreen();
        return;
    }

    const elapsed = now - sceneStartTime;
    const progress = Math.min(elapsed / sceneData.duration, 1);

    if (soundtrack.mood !== sceneData.mood) {
        soundtrack.mood = sceneData.mood;
    }

    if (sceneData.isSlowMoShot) {
        if (!shotFiredTriggered && progress >= 0.04) {
            shotFiredTriggered = true;
            soundtrack.playSlowMoGunshot();
        }
        if (!shotImpactTriggered && progress >= 0.72) {
            shotImpactTriggered = true;
            soundtrack.playBulletImpact();
        }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (sceneData.type === 'credit') {
        subtitleBox.classList.add('hidden');
        drawStudioCreditCard(sceneData.title, sceneData.subtitle, sceneData.color, progress);
    } else if (sceneData.type === 'act_card') {
        subtitleBox.classList.add('hidden');
        drawActTitleCard(sceneData.actNumber, sceneData.actTitle, progress);
    } else if (sceneData.type === 'logo') {
        subtitleBox.classList.add('hidden');
        drawMovieLogoScreen(progress);
    } else if (sceneData.type === 'rolling_credits') {
        subtitleBox.classList.add('hidden');
        drawRollingCredits(progress);
    } else {
        subtitleBox.classList.remove('hidden');
        subtitleBox.className = '';
        subtitleBox.classList.add(`emotion-${sceneData.emotion || 'noir'}`);

        speakerEl.innerText = sceneData.speaker;

        const typeSpeed = sceneData.isSlowMoShot ? 0.35 : 0.42;
        const typeProgress = Math.min(progress / typeSpeed, 1);
        const charCount = Math.floor(sceneData.text.length * typeProgress);
        subtitleEl.innerText = sceneData.text.substring(0, charCount);

        const isCurrentlyTalking = progress < 0.85;

        const cStart = sceneData.camStart || { x: 0, y: 0, zoom: 1, tilt: 0 };
        const cEnd   = sceneData.camEnd   || { x: 0, y: 0, zoom: 1, tilt: 0 };

        let camX    = cStart.x + (cEnd.x - cStart.x) * progress;
        let camY    = cStart.y + (cEnd.y - cStart.y) * progress;
        let camZoom = cStart.zoom + (cEnd.zoom - cStart.zoom) * progress;
        const camTilt = cStart.tilt + (cEnd.tilt - cStart.tilt) * progress;

        // Enquadramento dinâmico médio focado em quem está falando (sem aproximar demais)
        if (sceneData.actors && sceneData.talkingId && !sceneData.isSlowMoShot) {
            const speakerActor = sceneData.actors.find(a => a.id === sceneData.talkingId);
            if (speakerActor) {
                const spX = speakerActor.targetX !== undefined
                    ? speakerActor.x + (speakerActor.targetX - speakerActor.x) * progress
                    : speakerActor.x;
                const spY = speakerActor.yTarget !== undefined
                    ? speakerActor.y + (speakerActor.yTarget - speakerActor.y) * progress
                    : speakerActor.y;

                // Desloca suavemente o centro da câmera na direção do personagem que fala (plano médio)
                const focusShiftX = (spX - 320) * 0.42;
                const focusShiftY = (spY - 295) * 0.28;
                const easeFocus = Math.sin(Math.min(progress / 0.25, 1) * (Math.PI / 2));

                camX += focusShiftX * easeFocus;
                camY += focusShiftY * easeFocus;
                // Mantém zoom equilibrado (plano médio: nunca muito distante nem excessivamente próximo)
                camZoom = Math.min(Math.max(camZoom + 0.06 * easeFocus, 1.14), 1.24);
            }
        }

        if (sceneData.isSlowMoShot && progress >= 0.72) {
            const postHitT = Math.min((progress - 0.72) / 0.28, 1);
            const easeZoom = 1 - Math.pow(1 - postHitT, 3);

            // Zoom dramático focado no personagem atingido e caído no chão
            camZoom = camZoom + easeZoom * 0.62;
            camX = camX + easeZoom * 26;
            camY = camY + easeZoom * 88;

            if (progress <= 0.88) {
                const shakeIntensity = (1 - (progress - 0.72) / 0.16) * 7;
                camX += Math.sin(progress * 180) * shakeIntensity;
                camY += Math.cos(progress * 150) * shakeIntensity;
            }
        }

        ctx.save();
        ctx.translate(320, 240);
        ctx.scale(camZoom, camZoom);
        ctx.rotate(camTilt);
        ctx.translate(-320, -240);

        draw16BitBackground(sceneData.scene, camX, camY);

        if (sceneData.actors) {
            ctx.save();
            ctx.translate(-camX, -camY);

            const sortedActors = [...sceneData.actors].sort((a, b) => (a.z || 1) - (b.z || 1));
            sortedActors.forEach(actor => {
                let curX = actor.targetX !== undefined
                    ? actor.x + (actor.targetX - actor.x) * progress
                    : actor.x;
                let curY = actor.yTarget !== undefined
                    ? actor.y + (actor.yTarget - actor.y) * progress
                    : actor.y;

                let isFallen = Boolean(actor.fallen);
                let recoilTilt = 0;

                if (sceneData.isSlowMoShot) {
                    if (actor.isShooter && progress >= 0.05 && progress <= 0.30) {
                        recoilTilt = Math.sin(((progress - 0.05) / 0.25) * Math.PI) * 0.14;
                    }
                    if (actor.isHeroShield) {
                        if (progress < 0.72) {
                            const leapT = progress / 0.72;
                            curX = actor.x + (actor.targetX - actor.x) * leapT;
                            recoilTilt = 0.12;
                        } else {
                            // Atingido pelo tiro: cai imediatamente deitado no chão
                            const hitT = Math.min((progress - 0.72) / 0.15, 1);
                            curX = actor.targetX + 4;
                            curY = actor.yTarget + hitT * 14;
                            isFallen = true;
                            recoilTilt = 0;
                        }
                    }
                }

                const walkCycle = actor.walk ? progress : 0;
                const actorTalking = isCurrentlyTalking && (sceneData.talkingId === actor.id);

                draw16BitCharacter(
                    actor.id,
                    curX,
                    curY,
                    actor.z || 1,
                    actor.flip,
                    isFallen,
                    walkCycle,
                    actor.showGun,
                    actorTalking,
                    elapsed / 1000,
                    recoilTilt
                );
            });

            ctx.restore();
        }

        if (sceneData.isSlowMoShot) {
            drawSlowMoBulletSequence(progress, camX, camY);
        }

        if (sceneData.rain) {
            const rainSpeed = sceneData.isSlowMoShot ? 0.14 : 1.0;
            draw16BitRain(camX, camY, rainSpeed);
        }

        ctx.restore();

        const barHeight = sceneData.isSlowMoShot ? 34 : 18;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 640, barHeight);
        if (sceneData.isSlowMoShot) {
            ctx.fillRect(0, 480 - barHeight, 640, barHeight);
        }
    }

    if (elapsed >= sceneData.duration) {
        currentSceneIdx++;
        sceneStartTime = now;
        shotFiredTriggered = false;
        shotImpactTriggered = false;
    }

    animFrameId = requestAnimationFrame(renderLoop);
}
