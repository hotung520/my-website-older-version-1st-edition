const minNumInput = document.getElementById('min-num');
const maxNumInput = document.getElementById('max-num');
const numWinnersInput = document.getElementById('num-winners');
const drawBtn = document.getElementById('draw-btn');
const resetBtn = document.getElementById('reset-btn');
const resultDisplay = document.getElementById('result-display');
const winnersList = document.getElementById('winners-list');
const skipBtn = document.getElementById('skip-btn');
const skipAllBtn = document.getElementById('skip-all-btn');

let drawnNumbers = new Set(); 
let animationInterval;
let animationEndTimeout; 
let forceFinishCurrentDraw = null;
// ===== FIX 1 of 3: 宣告一個新變數來追蹤抽獎間隔的計時器 =====
let nextDrawTimeout;
function finalizeDrawingProcess() {
    const min = parseInt(minNumInput.value);
    const max = parseInt(maxNumInput.value);

    resetBtn.disabled = false;
    drawBtn.disabled = false;
    
    skipBtn.style.display = 'none';
    skipAllBtn.style.display = 'none';

    if (drawnNumbers.size >= (max - min + 1)) {
        drawBtn.disabled = true;
        alert('所有號碼都已抽出！');
    }
}

function performDraw() {
    resetDraw(); // 使用 resetDraw 來確保所有狀態都被乾淨地重置
    // ========================= FIX START =========================
    // 在每次開始新的抽獎前，先徹底清空所有舊的狀態。
    // 這可以解決結果疊加以及「全部跳過」後無法再次抽獎的問題。
    clearInterval(animationInterval);
    clearTimeout(animationEndTimeout);
    drawnNumbers.clear();
    winnersList.innerHTML = '';
    resultDisplay.textContent = '???';
    forceFinishCurrentDraw = null;
    // ========================== FIX END ==========================

    const min = parseInt(minNumInput.value);
    const max = parseInt(maxNumInput.value);
    const numWinners = parseInt(numWinnersInput.value);

    if (isNaN(min) || isNaN(max) || isNaN(numWinners)) {
        alert('請確保所有欄位都已填寫數字！');
        return;
    }
    if (min >= max) {
        alert('最大值必須大於最小值！');
        return;
    }
    const possibleNumbersCount = max - min + 1;
    // 這裡的驗證現在會基於一個乾淨的 drawnNumbers Set 來進行，所以是正確的。
    if (numWinners > possibleNumbersCount - drawnNumbers.size) {
        alert('欲抽出的數量已超過剩餘的可抽號碼數量！');
        return;
    }
    if (numWinners <= 0) {
        alert('中獎者數量必須大於 0！');
        return;
    }

    drawBtn.disabled = true;
    resetBtn.disabled = true;
    skipBtn.style.display = 'inline-block';
    skipAllBtn.style.display = 'inline-block';

    drawWinners(min, max, numWinners);
}


document.getElementById('Fullscreenandzoom2').addEventListener('click', function() {
    // 1. 判斷當前是否處於全屏狀態
    // 為了兼容性，我們需要檢查所有瀏覽器的屬性
    const isFullscreen = document.fullscreenElement || 
                         document.webkitFullscreenElement || 
                         document.mozFullScreenElement || 
                         document.msFullscreenElement;
    const RandomNumbers=document.getElementById('RandomNumbers');

    // 2. 選擇要全屏的元素
    const elem = document.documentElement; // 整個 HTML 頁面

    // 3. 根據是否已全屏，執行對應的操作
    if (!isFullscreen) {
        // 如果「不是」全屏，則請求進入全屏
        // 同樣，為了兼容性，嘗試所有可能的方法
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
            RandomNumbers.style.width='100%';
        } else if (elem.webkitRequestFullscreen) { /* Safari, Chrome */
            elem.webkitRequestFullscreen();
            RandomNumbers.style.width='100%';
        } else if (elem.mozRequestFullScreen) { /* Firefox */
            elem.mozRequestFullScreen();
            RandomNumbers.style.width='100%';
        } else if (elem.msRequestFullscreen) { /* IE/Edge */
            elem.msRequestFullscreen();
            RandomNumbers.style.width='100%';
        }
    } else {
        // 如果「是」全屏，則請求退出全屏
        if (document.exitFullscreen) {
            document.exitFullscreen();
            RandomNumbers.style.width='80%';
        } else if (document.webkitExitFullscreen) { /* Safari, Chrome */
            document.webkitExitFullscreen();
            RandomNumbers.style.width='80%';
        } else if (document.mozCancelFullScreen) { /* Firefox */
            document.mozCancelFullScreen();
            RandomNumbers.style.width='80%';
        } else if (document.msExitFullscreen) { /* IE/Edge */
            document.msExitFullscreen();
            RandomNumbers.style.width='80%';
        }
    }
});

function drawWinners(min, max, numWinners) {
    let drawCount = 0;

    const processWinner = (winnerNumber) => {
        clearInterval(animationInterval);
        clearTimeout(animationEndTimeout); 

        resultDisplay.textContent = winnerNumber;
        
        const winnerItem = document.createElement('li');
        winnerItem.textContent = winnerNumber;
        winnersList.appendChild(winnerItem);

        forceFinishCurrentDraw = null;

        drawCount++;
        if (drawCount < numWinners) {
            // ===== FIX 2 of 3: 將計時器 ID 存儲到新變數中 =====
            nextDrawTimeout = setTimeout(drawOne, 1000);
        } else {
            resultDisplay.textContent = '抽獎完成!';
            finalizeDrawingProcess();
        }
    };
    const drawOne = () => {
        let randomNumber;
        do {
            randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
        } while (drawnNumbers.has(randomNumber));
        
        drawnNumbers.add(randomNumber);

        forceFinishCurrentDraw = () => {
            processWinner(randomNumber);
        };

        animationInterval = setInterval(() => {
            const tempNumber = Math.floor(Math.random() * (max - min + 1)) + min;
            resultDisplay.textContent = tempNumber;
        }, 50);

        animationEndTimeout = setTimeout(() => {
            processWinner(randomNumber);
        }, 2000);
    };

    drawOne();
}

function skipAllAndFinish() {
    // ===== FIX 3 of 3: 在這裡也清除抽獎間隔的計時器 =====
    clearTimeout(nextDrawTimeout);
    clearInterval(animationInterval);
    clearTimeout(animationEndTimeout);
    forceFinishCurrentDraw = null;

    const min = parseInt(minNumInput.value);
    const max = parseInt(maxNumInput.value);
    const numWinners = parseInt(numWinnersInput.value);
    
    const remainingWinnersCount = numWinners - winnersList.children.length;
    if (remainingWinnersCount <= 0) {
        resultDisplay.textContent = '抽獎完成!';
        finalizeDrawingProcess();
        return;
    }

    for (let i = 0; i < remainingWinnersCount; i++) {
        let randomNumber;
        if (drawnNumbers.size >= (max - min + 1)) {
            break; 
        }
        do {
            randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
        } while (drawnNumbers.has(randomNumber));
        
        drawnNumbers.add(randomNumber);
        
        const winnerItem = document.createElement('li');
        winnerItem.textContent = randomNumber;
        winnersList.appendChild(winnerItem);
    }

    resultDisplay.textContent = '抽獎完成!';
    finalizeDrawingProcess();
}

function resetDraw() {
    clearInterval(animationInterval);
    clearTimeout(animationEndTimeout);
    
    drawnNumbers.clear();
    winnersList.innerHTML = '';
    resultDisplay.textContent = '???';
    drawBtn.disabled = false;
    resetBtn.disabled = false;
    
    skipBtn.style.display = 'none';
    skipAllBtn.style.display = 'none';
    forceFinishCurrentDraw = null;
}

drawBtn.addEventListener('click', performDraw);
resetBtn.addEventListener('click', resetDraw);
skipBtn.addEventListener('click', () => {
    if (typeof forceFinishCurrentDraw === 'function') {
        forceFinishCurrentDraw();
    }
});
skipAllBtn.addEventListener('click', skipAllAndFinish);