let animationFrameId;
let currentSettings = { min: 3, sec: 0, interval: 30, cools: 3, isDown: true };

document.addEventListener('DOMContentLoaded', () => {
    initPickers();
    loadSettings();
    setTimeout(() => switchScreen('screen-main'), 2000);

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(console.error);
    }
});

function initPickers() {
    const timerMin = document.getElementById('set-timer-min');
    const timerSec = document.getElementById('set-timer-sec');
    const intervalSec = document.getElementById('set-interval-sec');

    for (let i = 0; i <= 10; i++) timerMin.add(new Option(i, i));
    for (let i = 0; i < 60; i += 10) timerSec.add(new Option(i, i));
    for (let i = 0; i <= 60; i += 10) intervalSec.add(new Option(i, i));
}

function switchScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

const coolButtons = document.querySelectorAll('#cool-selector button');
coolButtons.forEach(btn => {
    btn.onclick = () => {
        coolButtons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        currentSettings.cools = parseInt(btn.dataset.value);
        saveSettings();
    };
});

function saveSettings() {
    currentSettings.min = document.getElementById('set-timer-min').value;
    currentSettings.sec = document.getElementById('set-timer-sec').value;
    currentSettings.interval = document.getElementById('set-interval-sec').value;
    currentSettings.isDown = document.getElementById('mode-toggle').checked;
    localStorage.setItem('mgTimerSettings', JSON.stringify(currentSettings));
}

function loadSettings() {
    const saved = localStorage.getItem('mgTimerSettings');
    if (saved) {
        currentSettings = JSON.parse(saved);
        document.getElementById('set-timer-min').value = currentSettings.min;
        document.getElementById('set-timer-sec').value = currentSettings.sec;
        document.getElementById('set-interval-sec').value = currentSettings.interval;
        document.getElementById('mode-toggle').checked = currentSettings.isDown;
        const targetBtn = document.querySelector(`#cool-selector button[data-value="${currentSettings.cools}"]`);
        if (targetBtn) targetBtn.classList.add('selected');
    }
}

document.getElementById('btn-start').onclick = () => {
    saveSettings();
    startSession();
};

async function startSession() {
    switchScreen('screen-timer');
    const totalCools = currentSettings.cools;
    const workTime = parseInt(currentSettings.min) * 60 + parseInt(currentSettings.sec);
    const restTime = parseInt(currentSettings.interval);

    for (let i = 1; i <= totalCools; i++) {
        await runTimer(workTime, `COOL ${i} / ${totalCools}`, "#007AFF");
        if (i < totalCools && restTime > 0) {
            await runTimer(restTime, "INTERVAL", "#FF9500");
        }
    }
    switchScreen('screen-main');
}

function runTimer(seconds, label, color) {
    return new Promise(resolve => {
        const startTime = performance.now();
        const duration = seconds * 1000;
        const graph = document.getElementById('pizza-graph');
        const display = document.getElementById('display-time');
        const status = document.getElementById('display-status');
        const isCountDown = currentSettings.isDown;
        
        status.innerText = label;
        graph.style.setProperty('--graph-color', color);

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // 表示時間の計算
            let remainingSec;
            if (isCountDown) {
                remainingSec = Math.max(0, Math.ceil((duration - elapsed) / 1000));
            } else {
                remainingSec = Math.floor(elapsed / 1000);
            }

            const m = Math.floor(remainingSec / 60);
            const s = remainingSec % 60;
            display.innerText = `${m}:${s.toString().padStart(2, '0')}`;

            // ピザグラフ更新（スムース）
            const percent = progress * 100;
            graph.style.background = `conic-gradient(transparent ${percent}%, ${color} ${percent}%)`;

            if (elapsed < duration) {
                animationFrameId = requestAnimationFrame(update);
            } else {
                resolve();
            }
        }
        animationFrameId = requestAnimationFrame(update);
    });
}

document.getElementById('btn-cancel').onclick = () => {
    cancelAnimationFrame(animationFrameId);
    switchScreen('screen-main');
};