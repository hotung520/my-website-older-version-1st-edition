const canvas = document.getElementById('mazeCanvas');
const ctx = canvas.getContext('2d');
const cellSize = 50;
const rows = 10;
const cols = 10;
let maze = [];
let turnPoints = [];
let isDrawing = false;
let path = [];
let lastPoint = null;

function initializeMaze() {
    maze = [];
    turnPoints = [];
    const LineMaximum = parseFloat(document.getElementById('LineMaximum').value) || 20;
    const LineMinimum = parseFloat(document.getElementById('LineMinimum').value) || 3;
    const ThickLineProbability = parseFloat(document.getElementById('ThickLineProbability').value) || 0.5;

    for (let i = 0; i < rows; i++) {
        maze[i] = [];
        for (let j = 0; j < cols; j++) {
            maze[i][j] = { 
                top: true, 
                right: true, 
                bottom: true, 
                left: true, 
                visited: false,
                topWidth: Math.random() < ThickLineProbability ? LineMaximum : LineMinimum,
                rightWidth: Math.random() < ThickLineProbability ? LineMaximum : LineMinimum,
                bottomWidth: Math.random() < ThickLineProbability ? LineMaximum : LineMinimum,
                leftWidth: Math.random() < ThickLineProbability ? LineMaximum : LineMinimum
            };
        }
    }
}

function generateMaze() {
    initializeMaze();
    const stack = [];
    let current = { x: 0, y: 0 };
    maze[0][0].visited = true;
    stack.push(current);

    while (stack.length > 0) {
        const neighbors = [];
        const { x, y } = current;

        if (y > 0 && !maze[y - 1][x].visited) neighbors.push({ x, y: y - 1, wall: 'top', from: 'bottom' });
        if (x < cols - 1 && !maze[y][x + 1].visited) neighbors.push({ x: x + 1, y, wall: 'right', from: 'left' });
        if (y < rows - 1 && !maze[y + 1][x].visited) neighbors.push({ x, y: y + 1, wall: 'bottom', from: 'top' });
        if (x > 0 && !maze[y][x - 1].visited) neighbors.push({ x: x - 1, y, wall: 'left', from: 'right' });

        if (neighbors.length > 0) {
            const next = neighbors[Math.floor(Math.random() * neighbors.length)];
            maze[current.y][current.x][next.wall] = false;
            maze[next.y][next.x][next.from] = false;
            maze[next.y][next.x].visited = true;

            const openWalls = ['top', 'right', 'bottom', 'left'].filter(w => !maze[current.y][current.x][w]).length;
            if (openWalls > 2) {
                turnPoints.push({ x: current.x, y: current.y });
            }

            stack.push(next);
            current = next;
        } else {
            current = stack.pop();
        }
    }

    let stages = document.getElementById('ContentText').value.split(',').map(s => s.trim()).filter(s => s.length > 0);
    if (stages.length === 0) {
        stages = ['自我懷疑', '家人不信任', '朋友諒解', '接受治療'];
    }
    turnPoints = turnPoints.slice(0, Math.min(turnPoints.length, stages.length));
    turnPoints.forEach((point, index) => {
        point.text = stages[index];
    });

    drawMaze();
    resetDrawing();
}

function drawMaze() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'black';

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const cell = maze[y][x];
            const px = x * cellSize;
            const py = y * cellSize;

            ctx.beginPath();
            if (cell.top) {
                ctx.lineWidth = cell.topWidth;
                ctx.moveTo(px, py);
                ctx.lineTo(px + cellSize, py);
            }
            if (cell.right) {
                ctx.lineWidth = cell.rightWidth;
                ctx.moveTo(px + cellSize, py);
                ctx.lineTo(px + cellSize, py + cellSize);
            }
            if (cell.bottom) {
                ctx.lineWidth = cell.bottomWidth;
                ctx.moveTo(px, py + cellSize);
                ctx.lineTo(px + cellSize, py + cellSize);
            }
            if (cell.left) {
                ctx.lineWidth = cell.leftWidth;
                ctx.moveTo(px, py);
                ctx.lineTo(px, py + cellSize);
            }
            ctx.stroke();
        }
    }

    ctx.fillStyle = '#00ff00';
    ctx.fillRect(5, 5, cellSize - 10, cellSize - 10);
    ctx.fillStyle = '#ff0000';
    ctx.fillRect((cols - 1) * cellSize + 5, (rows - 1) * cellSize + 5, cellSize - 10, cellSize - 10);

    ctx.fillStyle = 'red';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    turnPoints.forEach(point => {
        const px = point.x * cellSize + cellSize / 2;
        const py = point.y * cellSize + cellSize / 2;
        ctx.fillText(point.text, px, py);
    });

    drawPath();
}

function startDrawing() {
    if (!isDrawing) {
        isDrawing = true;
        path = [];
        lastPoint = null;
        document.getElementById('penButton').textContent = '繪畫中';
        document.getElementById('penButton').style.backgroundColor = '#ff4500';
    }
}

function resetDrawing() {
    isDrawing = false;
    path = [];
    lastPoint = null;
    document.getElementById('penButton').textContent = '開始畫畫';
    document.getElementById('penButton').style.backgroundColor = '#1e90ff';
    drawMaze();
}

function drawPath() {
    if (path.length > 0) {
        ctx.beginPath();
        ctx.strokeStyle = 'blue';
        ctx.lineWidth = 5;
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
            ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke();
    }
}

function checkCollision(x, y) {
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const cell = maze[row][col];
            const cellX = col * cellSize;
            const cellY = row * cellSize;

            if (cell.top && y >= cellY - cell.topWidth / 2 && y <= cellY + cell.topWidth / 2 && x >= cellX && x <= cellX + cellSize) {
                return true;
            }
            if (cell.right && x >= cellX + cellSize - cell.rightWidth / 2 && x <= cellX + cellSize + cell.rightWidth / 2 && y >= cellY && y <= cellY + cellSize) {
                return true;
            }
            if (cell.bottom && y >= cellY + cellSize - cell.bottomWidth / 2 && y <= cellY + cellSize + cell.bottomWidth / 2 && x >= cellX && x <= cellX + cellSize) {
                return true;
            }
            if (cell.left && x >= cellX - cell.leftWidth / 2 && x <= cellX + cell.leftWidth / 2 && y >= cellY && y <= cellY + cellSize) {
                return true;
            }
        }
    }
    return false;
}

function checkGreenPoint(x, y) {
    return x >= 5 && x <= cellSize - 5 && y >= 5 && y <= cellSize - 5;
}

function checkRedPoint(x, y) {
    const redX = (cols - 1) * cellSize + 5;
    const redY = (rows - 1) * cellSize + 5;
    return x >= redX && x <= redX + cellSize - 10 && y >= redY && y <= redY + cellSize - 10;
}

function getCoordinates(e) {
    const rect = canvas.getBoundingClientRect();
    let x, y;
    if (e.type.startsWith('touch')) {
        const touch = e.touches[0] || e.changedTouches[0]; // Use first touch point
        x = touch.clientX - rect.left;
        y = touch.clientY - rect.top;
    } else {
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
    }
    return { x, y };
}

function handleStart(e) {
    if (!isDrawing) return;
    e.preventDefault(); // Prevent default behaviors
    const { x, y } = getCoordinates(e);

    if (path.length === 0 && !checkGreenPoint(x, y)) {
        alert('請從綠點開始！');
        return;
    }

    path.push({ x, y });
    lastPoint = { x, y };
    drawMaze();
}

function handleMove(e) {
    if (!isDrawing || !lastPoint) return;
    e.preventDefault(); // Prevent default behaviors
    const { x, y } = getCoordinates(e);

    if (checkCollision(x, y)) {
        alert('碰到牆壁！遊戲失敗，請重新開始！');
        resetDrawing();
        return;
    }

    if (checkRedPoint(x, y)) {
        alert('恭喜！到達紅點，遊戲成功！');
        resetDrawing();
        return;
    }

    path.push({ x, y });
    lastPoint = { x, y };
    drawMaze();
}

function handleEnd(e) {
    if (isDrawing) {
        e.preventDefault(); // Prevent default behaviors
        alert('筆跡中斷！請重新開始！');
        resetDrawing();
    }
}

// Disable context menu
canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Mouse event listeners
canvas.addEventListener('mousedown', handleStart);
canvas.addEventListener('mousemove', handleMove);
canvas.addEventListener('mouseup', handleEnd);
canvas.addEventListener('mouseleave', handleEnd);

// Touch event listeners
canvas.addEventListener('touchstart', handleStart, { passive: false });
canvas.addEventListener('touchmove', handleMove, { passive: false });
canvas.addEventListener('touchend', handleEnd, { passive: false });
canvas.addEventListener('touchcancel', handleEnd, { passive: false });

generateMaze();