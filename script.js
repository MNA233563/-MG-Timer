// --- 1. 定数と状態管理 ---
const state = {
    timer: null,
    remaining: 0,
    isAdditional: false,
    currentStudent: 1,
    wakeLock: null,
    settings: {
        time: 210, // 3:30 (秒)
        additional: 30,
        countMode: 'down',
        autoAdvance: true,
        students: 3
    }
};

// --- 2. 起動処理 (Splash Screen) ---
window.addEventListener('load', () => {
    // ドラムロール等の初期化をここで行う
    initPickers();
    
    setTimeout(() => {
        document.getElementById('splash-screen').classList.remove('active');
        document.getElementById('settings-screen').classList.add('active');
    }, 2500);
});

// --- 3. スリープ防止 (Screen Wake Lock API) ---
async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            state.wakeLock = await navigator.wakeLock.request('screen');
        }
    } catch (err) {
        console.error(`${err.name}, ${err.message}`);
    }
}

function releaseWakeLock() {
    if (state.wakeLock) {
        state.wakeLock.release();
        state.wakeLock = null;
    }
}

// --- 4. 音声合成 (Web Speech API) ---
function speak(text) {
    const uttr = new SpeechSynthesisUtterance(text);
    uttr.lang = 'en-US'; // カウントダウンは英語の方が雰囲気が出ます
    uttr.rate = 1.2;
    window.speechSynthesis.speak(uttr);
}

// --- 5. タイマー演出ロジック ---
async function startTimerSequence() {
    await requestWakeLock();
    const overlay = document.getElementById('countdown-overlay');
    
    // カウントダウン演出 (3, 2, 1, START!)
    const counts = ['3', '2', '1', 'START!'];
    for (const text of counts) {
        overlay.textContent = text;
        overlay.className = 'animate-zoom';
        speak(text);
        await new Promise(r => setTimeout(r, 1000));
        overlay.className = '';
    }
    
    runTimer();
}

function runTimer() {
    const totalTime = state.settings.time + state.settings.additional;
    let elapsed = 0;
    
    state.timer = setInterval(() => {
        elapsed += 0.1; // 滑らかな更新のため0.1秒刻み
        
        // ドーナツグラフの更新（CSSのdashoffsetを操作）
        updateProgressRing(elapsed / totalTime);
        
        // 表示時間の計算と反映
        updateDisplay(elapsed);

        if (elapsed >= totalTime) {
            clearInterval(state.timer);
            handleCycleEnd();
        }
    }, 100);
}

// --- 6. ドラムロール (ライブラリ想定の初期化) ---
function initPickers() {
    // ※ここでは概念的な実装を提示します。
    // 実際には IosPicker などのライブラリを読み込んで紐付けます。
    const minutes = Array.from({length: 10}, (_, i) => i);
    const seconds = Array.from({length: 12}, (_, i) => (i * 5).toString().padStart(2, '0'));
    
    // UIパーツに値を流し込み、変更時に state.settings を更新する処理を記述
}