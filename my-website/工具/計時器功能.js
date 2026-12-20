// script.js

// DOM Elements
// 獲取倒數計時器相關的 HTML 元素
const hoursInput = document.getElementById('hours');
const minutesInput = document.getElementById('minutes');
const secondsInput = document.getElementById('seconds');
const countdownDisplay = document.getElementById('countdownDisplay');
const startCountdownBtn = document.getElementById('startCountdown');
const pauseCountdownBtn = document.getElementById('pauseCountdown');
const resetCountdownBtn = document.getElementById('resetCountdown');

// 獲取秒錶相關的 HTML 元素
const stopwatchDisplay = document.getElementById('stopwatchDisplay');
const startStopwatchBtn = document.getElementById('startStopwatch');
const musicBtn = document.getElementById('music');
const pauseStopwatchBtn = document.getElementById('pauseStopwatch');
const resetStopwatchBtn = document.getElementById('resetStopwatch');

// Countdown Timer Variables
let countdownInterval; // 用於儲存倒數計時器的 setInterval ID
let totalSecondsForCountdown; // 儲存倒數計時的總秒數
let isCountdownPaused = false; // 標記倒數計時器是否已暫停

// Stopwatch Variables
let stopwatchInterval; // 用於儲存秒錶的 setInterval ID
let elapsedSeconds = 0; // 儲存秒錶已過的秒數
let isStopwatchPaused = false; // 標記秒錶是否已暫停

// Utility function to format time (HH:MM:SS)
// 工具函數：將總秒數格式化為 時:分:秒 的字串
function formatTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// --- Countdown Timer Logic ---

// 更新倒數計時器按鈕和輸入欄位的狀態
function updateCountdownButtonsAndInputs(state) {
    // 狀態可以是: 'initial' (初始), 'running' (運行中), 'paused' (暫停), 'finished' (已完成)
    switch (state) {
        case 'initial':
            startCountdownBtn.disabled = false;
            pauseCountdownBtn.disabled = true;
            resetCountdownBtn.disabled = true;
            hoursInput.disabled = false;
            minutesInput.disabled = false;
            secondsInput.disabled = false;
            startCountdownBtn.textContent = '開始倒數';
            break;
        case 'running':
            startCountdownBtn.disabled = true;
            pauseCountdownBtn.disabled = false;
            resetCountdownBtn.disabled = false;
            hoursInput.disabled = true;
            minutesInput.disabled = true;
            secondsInput.disabled = true;
            startCountdownBtn.textContent = '開始倒數'; // Or keep as is
            break;
        case 'paused':
            startCountdownBtn.disabled = false; // "開始"按鈕此時作用為 "繼續"
            pauseCountdownBtn.disabled = true;
            resetCountdownBtn.disabled = false;
            hoursInput.disabled = true;
            minutesInput.disabled = true;
            secondsInput.disabled = true;
            startCountdownBtn.textContent = '繼續倒數';
            break;
        case 'finished':
            startCountdownBtn.disabled = false; // 允許開始新的倒數
            pauseCountdownBtn.disabled = true;
            resetCountdownBtn.disabled = false; // 允許重設已完成的狀態
            hoursInput.disabled = false;
            minutesInput.disabled = false;
            secondsInput.disabled = false;
            startCountdownBtn.textContent = '開始倒數';
            break;
    }
}

document.getElementById('Fullscreenandzoom').addEventListener('click', function() {
        var elem = document.documentElement; // 選擇整個頁面作為全屏目標
        const timersection=document.getElementById('timersection');
        const timersection2=document.getElementById('timersection2');
        const countdownDisplay=document.getElementById('countdownDisplay');
        const stopwatchDisplay=document.getElementById('stopwatchDisplay');
        let Timerandstopwatchseparated =document.getElementById('Timerandstopwatchseparated');
        if (document.fullscreenElement || document.mozFullScreenElement || document.webkitFullscreenElement || document.msFullscreenElement) {
            // 如果已全屏，則退出全屏
            if (document.exitFullscreen) { //不是全屏狀態
                document.exitFullscreen();
                timersection.style.width='80%';
                timersection2.style.width='80%';
                countdownDisplay.style.fontSize = '520%';
                stopwatchDisplay.style.fontSize = '520%';
                if(!Timerandstopwatchseparated){
                    const newBr = document.createElement('br');
                    newBr.id= 'Timerandstopwatchseparated';
                    timersection.insertAdjacentElement('afterend', newBr);
                    Timerandstopwatchseparated = newBr;
                }}
        }else {
            elem.requestFullscreen();
            timersection.style.width='100%';
            timersection2.style.width='100%';
            countdownDisplay.style.fontSize = '1314%';
            stopwatchDisplay.style.fontSize = '400%';
            if(Timerandstopwatchseparated){
                Timerandstopwatchseparated.remove();
                Timerandstopwatchseparated = null;
            }
        }
});

// 開始或繼續倒數計時
function startOrResumeCountdown() {
    if (!isCountdownPaused && countdownInterval && totalSecondsForCountdown > 0) {
        // 如果正在運行中 (不是暫停狀態，且計時器存在，時間大於0)，則不執行任何操作
        return;
    }

    if (isCountdownPaused) { // 如果是暫停狀態，則繼續
        isCountdownPaused = false;
        // totalSecondsForCountdown 已經是剩餘時間，無需重新設定
    } else { // 否則，開始新的倒數
        clearInterval(countdownInterval); // 清除任何可能存在的舊計時器
        const h = parseInt(hoursInput.value) || 0;
        const m = parseInt(minutesInput.value) || 0;
        const s = parseInt(secondsInput.value) || 0;
        totalSecondsForCountdown = h * 3600 + m * 60 + s;

        if (totalSecondsForCountdown <= 0) {
            alert("😄請輸入有效的倒數計時😄");
            resetCountdown(); // 如果時間無效，重設到初始狀態
            return;
        }
    }

    updateCountdownButtonsAndInputs('running');
    countdownDisplay.textContent = formatTime(totalSecondsForCountdown); // 在計時器開始前立即更新顯示

    countdownInterval = setInterval(() => {
        if (totalSecondsForCountdown > 0) {
            totalSecondsForCountdown--;
            countdownDisplay.textContent = formatTime(totalSecondsForCountdown);
        } else {
            if (isPlaying) {
                audio.pause(); // 如果正在播放，則暫停
                audio.currentTime = audio.currentTime; // 將播放進度重置到暫時停狀態
            } else {
                audio.play(); // 如果未播放，則播放
                audio.currentTime = audio.currentTime; // 將播放進度重置到暫時停狀態
            }
            isPlaying = !isPlaying; // 切換播放狀態       
            clearInterval(countdownInterval);
            countdownInterval = null; // Clear interval ID
            alert("倒數計時結束！");
            updateCountdownButtonsAndInputs('finished');
        }
    }, 1000);

}

// 暫停倒數計時
function pauseCountdown() {
    if (!countdownInterval) return; // 如果沒有在計時，則不執行
    clearInterval(countdownInterval);
    isCountdownPaused = true;
    updateCountdownButtonsAndInputs('paused');
}

// 重設倒數計時器
function resetCountdown() {            
    if (isPlaying) {
        audio.pause(); // 如果正在播放，則暫停
        audio.currentTime = 0 //將播放進度重置到開頭
        isPlaying = !isPlaying; // 切換播放狀態   
      }         
    clearInterval(countdownInterval);
    countdownInterval = null;
    totalSecondsForCountdown = 0;
    isCountdownPaused = false;
    countdownDisplay.textContent = formatTime(0);
    hoursInput.value = '';
    minutesInput.value = '';
    secondsInput.value = '';
    updateCountdownButtonsAndInputs('initial');
}

// --- Stopwatch Logic ---

// 更新秒錶按鈕的狀態
function updateStopwatchButtons(state) {
    // 狀態可以是: 'initial' (初始), 'running' (運行中), 'paused' (暫停)
    switch (state) {
        case 'initial':
            startStopwatchBtn.disabled = false;
            pauseStopwatchBtn.disabled = true;
            resetStopwatchBtn.disabled = true;
            musicBtn.disabled = true;
            startStopwatchBtn.textContent = '開始秒錶';
            break;
        case 'running':
            startStopwatchBtn.disabled = true;
            pauseStopwatchBtn.disabled = false;
            resetStopwatchBtn.disabled = false;
            musicBtn.disabled = false;
            startStopwatchBtn.textContent = '開始秒錶';
            break;
        case 'paused':
            startStopwatchBtn.disabled = false; // "開始"按鈕此時作用為 "繼續"
            pauseStopwatchBtn.disabled = true;
            resetStopwatchBtn.disabled = false;
            musicBtn.disabled = false;
            startStopwatchBtn.textContent = '繼續秒錶';
            if (isPlaying) return;
                audio.pause(); // 如果正在播放，則暫停
                audio.currentTime = audio.currentTime; // 將播放進度重置到暫時停狀態
            break;
    }
}

// 開始或繼續秒錶
function startOrResumeStopwatch() {
    if (!isStopwatchPaused && stopwatchInterval) {
        // 如果正在運行中 (不是暫停狀態，且計時器存在)，則不執行任何操作
        return;
    }

    if (isStopwatchPaused) { // 如果是暫停狀態，則繼續
        isStopwatchPaused = false;
        audio.play(); // 如果未播放，則播放
        audio.currentTime = audio.currentTime; // 將播放進度重置到暫時停狀態
        // elapsedSeconds 已經是已過時間，無需重新設定
    } else { // 否則，開始新的秒錶 (或從0開始，如果之前已重設)
        clearInterval(stopwatchInterval); // 清除任何可能存在的舊計時器
        // 如果不是暫停狀態且 elapsedSeconds > 0，這意味著可能是重設後重新開始
        // 如果希望 "開始" 按鈕在非暫停狀態下總是從0開始，可以取消下一行的註解
        // if (!isStopwatchPaused && elapsedSeconds > 0) elapsedSeconds = 0;
    }

    updateStopwatchButtons('running');
    stopwatchDisplay.textContent = formatTime(elapsedSeconds); // 更新顯示，以防是從0開始

    stopwatchInterval = setInterval(() => {
        elapsedSeconds++;
        stopwatchDisplay.textContent = formatTime(elapsedSeconds);
    }, 1000);
}

let isPlaying = false; // 跟踪音樂播放狀態
const audio = new Audio('夜、萤火虫和你.MP3'); // 將 audio 對象移到全局，避免重複創建
audio.loop = true;
function music() {
    if (!stopwatchInterval) return; // 如果在計時，則執行
      if (isPlaying) {
        audio.pause(); // 如果正在播放，則暫停
        audio.currentTime = audio.currentTime; // 將播放進度重置到暫時停狀態
      } else {
        audio.play(); // 如果未播放，則播放
        audio.currentTime = audio.currentTime; // 將播放進度重置到暫時停狀態
      }
    isPlaying = !isPlaying; // 切換播放狀態
}

// 暫停秒錶
function pauseStopwatch() {
    if (!stopwatchInterval) return; // 如果在計時，則執行
    clearInterval(stopwatchInterval);
    if (isPlaying) {
        audio.currentTime = audio.currentTime; // 將播放進度重置到暫時停狀態
        audio.pause(); // 如果正在播放，則暫停
      }
    isStopwatchPaused = true;
    updateStopwatchButtons('paused');
}

// 重設秒錶
function resetStopwatch() {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
    elapsedSeconds = 0;
    isStopwatchPaused = false;
    stopwatchDisplay.textContent = formatTime(0);
    if (isPlaying) {
        audio.pause(); // 如果正在播放，則暫停
        audio.currentTime = 0 //將播放進度重置到開頭
      }
    updateStopwatchButtons('initial');
}

// Event Listeners
// 為所有按鈕添加事件監聽器
startCountdownBtn.addEventListener('click', startOrResumeCountdown);
pauseCountdownBtn.addEventListener('click', pauseCountdown);
resetCountdownBtn.addEventListener('click', resetCountdown);

startStopwatchBtn.addEventListener('click', startOrResumeStopwatch);
pauseStopwatchBtn.addEventListener('click', pauseStopwatch);
musicBtn.addEventListener('click', music);
resetStopwatchBtn.addEventListener('click', resetStopwatch);

// Initial UI State on page load
// 頁面加載時初始化使用者介面
window.onload = () => {
    resetCountdown(); // 將倒數計時器設為初始狀態
    resetStopwatch(); // 將秒錶設為初始狀態
};