      /**
 * Calculator 對象，儲存計算器的狀態
 */
      const calculator = {
        currentDisplay: '0',      // 答案行顯示內容：計算結果或輸入過程中保持 '0'
        formulaDisplay: '',       // 算式行顯示內容：用戶看到的完整表達式
        expressionForEval: '',    // 內部用於 eval() 的表達式字符串
        openParenthesesCount: 0,  // 未閉合的左括號數量
        justCalculated: false,    // 是否剛完成一次等於計算
        operatorPressedLast: false, // 最後按下的鍵是否為運算符
        isDegreeMode: true,       // 三角函數角度模式：true 為度，false 為弧度
        lastResult: '0'           // 儲存最近的計算結果，用於 ANS 功能
    };
    
    /**
     * DOM 元素引用，假設 HTML 中存在對應的 class
     */
    const displayScreenEl = document.querySelector('.calculator-screen'); // 答案行輸入框
    const formulaScreenEl = document.querySelector('.formula-screen');    // 算式行顯示區域
    const keys = document.querySelector('.calculator-keys');              // 按鈕容器
    
    /**
     * 更新答案行顯示
     * 根據內容長度動態調整字體大小
     */
    function updateDisplay() {
        displayScreenEl.value = calculator.currentDisplay;
        const maxChars = 10; // 最大顯示字符數
        if (calculator.currentDisplay.length > maxChars) {
            // 當顯示內容過長時，縮小字體
            displayScreenEl.style.fontSize = (2.2 * maxChars / calculator.currentDisplay.length) + 'em';
        } else {
            // 恢復默認字體大小
            displayScreenEl.style.fontSize = '2.2em';
        }
    }
    
    /**
     * 更新算式行顯示
     * 確保顯示最新算式並自動滾動到最右側
     */
    function updateFormulaDisplay() {
        formulaScreenEl.textContent = calculator.formulaDisplay;
        formulaScreenEl.scrollLeft = formulaScreenEl.scrollWidth; // 自動滾動到最新內容
    }
    
    /**
     * 將角度從度轉換為弧度
     * @param {number} degrees - 角度值（度）
     * @returns {number} 弧度值
     */
    function toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }
    
    /**
     * 初始化計算器顯示
     */
    updateDisplay();
    updateFormulaDisplay();
    
    /**
     * 為按鈕容器添加點擊事件監聽器
     * 處理所有按鈕的輸入邏輯
     */
    if (keys) { // 確保按鈕容器存在
        keys.addEventListener('click', (event) => {
            const { target } = event;
            const { value } = target; // 獲取按鈕的 value 屬性
    
            if (!target.matches('button')) return; // 忽略非按鈕點擊
    
            // 如果剛計算完且輸入數字或小數點，重置計算器以開始新表達式
            // 但允許運算符、括號等繼續操作
            if (calculator.justCalculated &&
                ((value >= '0' && value <= '9') || value === '.') &&
                !['+', '-', '*', '/', '^', '%', ')', '=', 'sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'square', 'nthRoot', 'negate', 'pi', 'e_const'].includes(value)
            ) {
                resetCalculator();
            }
    
            // 重置 justCalculated 狀態，除非再次按等於
            if (value !== '=') {
                calculator.justCalculated = false;
            }
    
            // 根據按鈕值分派處理函數
            switch (value) {
                case '+': case '-': case '*': case '/': case '^':
                    handleOperator(value); // 處理基本運算符
                    break;
                case '.':
                    inputDecimal(); // 處理小數點
                    break;
                case 'all-clear':
                    resetCalculator(); // 清空計算器
                    break;
                case '=':
                    handleEqualSign(); // 執行計算
                    break;
                case 'delete':
                    handleDelete(); // 刪除最後輸入
                    break;
                case '(': case ')':
                    handleParenthesis(value); // 處理括號
                    break;
                case '%':
                    handlePercentage(); // 處理百分比
                    break;
                case 'negate':
                    handleNegate(); // 處理負號
                    break;
                case 'sin': case 'cos': case 'tan': case 'log': case 'ln': case 'sqrt':
                    handleScientificFunction(value + '('); // 處理科學函數
                    break;
                case 'square':
                    handleSquare(); // 處理平方
                    break;
                case 'nthRoot':
                    handleNthRoot(); // 處理 y√x
                    break;
                case 'pi':
                    inputConstant(Math.PI, 'π'); // 輸入 π 常數
                    break;
                case 'e_const':
                    inputConstant(Math.E, 'e'); // 輸入 e 常數
                    break;
                case 'ans':
                    handleAns(); // 處理 ANS（上次結果）
                    break;
                default:
                    if (value >= '0' && value <= '9') {
                        inputDigit(value); // 處理數字輸入
                    }
            }
    
            // 更新顯示
            updateDisplay();
            updateFormulaDisplay();
        });
    }
    
    /**
     * 處理 ANS 按鈕，將上次計算結果插入表達式
     */
    function handleAns() {
        const lastChar = calculator.formulaDisplay.slice(-1); // 獲取算式最後字符
        if (calculator.justCalculated) {
            // 如果剛計算完，直接使用上次結果
            calculator.formulaDisplay += calculator.lastResult;
            calculator.expressionForEval += calculator.lastResult;
        } else {
            if (lastChar >= '0' && lastChar <= '9') {
                // 如果最後是數字，插入乘號後添加結果
                calculator.formulaDisplay += '*' + calculator.lastResult;
                calculator.expressionForEval += '*' + calculator.lastResult;
            } else {
                // 直接插入 ANS
                calculator.formulaDisplay += 'ANS';
                calculator.expressionForEval += 'ANS';
            }
        }
        calculator.operatorPressedLast = false; // 允許後續輸入數字
    }
    
    /**
     * 處理數字輸入
     * @param {string} digit - 輸入的數字
     */
    function inputDigit(digit) {
        if (calculator.justCalculated) {
            resetCalculator(); // 剛計算完後輸入數字，重置狀態
        }
        calculator.currentDisplay = '0'; // 答案行保持 '0'
        calculator.formulaDisplay += digit; // 添加到算式
        calculator.expressionForEval += digit; // 添加到內部表達式
        calculator.operatorPressedLast = false; // 標記非運算符
    }
    
    /**
     * 處理小數點輸入
     * 確保每個數字段只有一個小數點
     */
    function inputDecimal() {
        if (calculator.justCalculated) resetCalculator(); // 剛計算完，重置
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        // 檢查當前數字段是否已有小數點
        const currentNumberSegment = calculator.formulaDisplay.split(/[+\-×÷^()]/).pop() || "";
        if (!currentNumberSegment.includes('.')) {
            if (calculator.operatorPressedLast || calculator.formulaDisplay === '' || ['(', '^', '/', '*', '+', '-'].includes(calculator.formulaDisplay.slice(-1))) {
                // 在運算符或空表達式後，自動補 '0.'
                calculator.formulaDisplay += '0.';
                calculator.expressionForEval += '0.';
            } else {
                // 直接添加小數點
                calculator.formulaDisplay += '.';
                calculator.expressionForEval += '.';
            }
        }
        calculator.operatorPressedLast = false; // 允許後續數字
    }
    
    /**
     * 處理常數輸入（如 π 或 e）
     * @param {number} val - 常數值
     * @param {string} displayChar - 顯示字符
     */
    function inputConstant(val, displayChar) {
        if (calculator.justCalculated) resetCalculator(); // 剛計算完，重置
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        const lastCharFormula = calculator.formulaDisplay.slice(-1);
        if ((lastCharFormula >= '0' && lastCharFormula <= '9') || lastCharFormula === ')' || lastCharFormula === 'π' || lastCharFormula === 'e') {
            // 在數字或右括號後，插入乘號
            calculator.formulaDisplay += '×' + displayChar;
            calculator.expressionForEval += '*' + val.toString();
        } else {
            // 直接插入常數
            calculator.formulaDisplay += displayChar;
            calculator.expressionForEval += val.toString();
        }
        calculator.operatorPressedLast = false; // 允許後續數字
    }
    
    /**
     * 處理運算符（+、-、*、/、^）
     * @param {string} op - 運算符
     */
    function handleOperator(op) {
        if (calculator.justCalculated && op !== '=') {
            // 剛計算完，使用結果繼續新表達式
            calculator.formulaDisplay = calculator.expressionForEval;
        }
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        // 轉換顯示和計算用的運算符
        const displayOp = op === '*' ? '×' : op === '/' ? '÷' : op === '^' ? '^' : op;
        const evalOp = op === '^' ? '**' : op;
    
        const lastFormulaChar = calculator.formulaDisplay.slice(-1);
        if (['×', '÷', '+', '-', '^', '('].includes(lastFormulaChar) && !(op === '-' && lastFormulaChar !== '-')) {
            if (calculator.formulaDisplay.endsWith('^(1/')) {
                // 允許 y√x 後輸入數字
            } else if (lastFormulaChar !== '(') {
                // 替換上一個運算符
                calculator.formulaDisplay = calculator.formulaDisplay.slice(0, -1) + displayOp;
                const lastEvalOpLength = (calculator.expressionForEval.endsWith('**') || calculator.expressionForEval.endsWith('**(1/')) ? (calculator.expressionForEval.endsWith('**(1/') ? 5 : 2) : 1;
                calculator.expressionForEval = calculator.expressionForEval.slice(0, -lastEvalOpLength) + evalOp;
            } else {
                // 在左括號後，僅允許負號
                if (op === '+' || op === '*' || op === '/' || op === '^') return;
                calculator.formulaDisplay += displayOp;
                calculator.expressionForEval += evalOp;
            }
        } else if (calculator.formulaDisplay !== '' || op === '-') {
            // 添加新運算符
            calculator.formulaDisplay += displayOp;
            calculator.expressionForEval += evalOp;
        }
        calculator.operatorPressedLast = true; // 標記為運算符
    }
    
    /**
     * 處理括號輸入
     * @param {string} paren - 括號類型 '(' 或 ')'
     */
    function handleParenthesis(paren) {
        if (calculator.justCalculated) resetCalculator(); // 剛計算完，重置
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        const lastCharFormula = calculator.formulaDisplay.slice(-1);
        if (paren === '(') {
            if ((lastCharFormula >= '0' && lastCharFormula <= '9') || lastCharFormula === ')' || lastCharFormula === 'π' || lastCharFormula === 'e') {
                // 在數字或右括號後，插入乘號
                calculator.formulaDisplay += '×(';
                calculator.expressionForEval += '*(';
            } else {
                // 直接插入左括號
                calculator.formulaDisplay += '(';
                calculator.expressionForEval += '(';
            }
            calculator.openParenthesesCount++; // 增加括號計數
        } else if (paren === ')' && calculator.openParenthesesCount > 0) {
            // 僅在有未閉合括號且前不是運算符時添加右括號
            if (!['+', '-', '*', '/', '^', '('].includes(lastCharFormula)) {
                calculator.formulaDisplay += ')';
                calculator.expressionForEval += ')';
                calculator.openParenthesesCount--; // 減少括號計數
            }
        }
        calculator.operatorPressedLast = (paren === '('); // 左括號後允許數字或負號
    }
    
    /**
     * 處理科學函數（如 sin、cos、log）
     * @param {string} funcNameWithParen - 函數名加左括號（如 'sin('）
     */
    function handleScientificFunction(funcNameWithParen) {
        if (calculator.justCalculated) resetCalculator(); // 剛計算完，重置
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        const funcNameForEval = funcNameWithParen.toLowerCase();
        const lastCharFormula = calculator.formulaDisplay.slice(-1);
        if ((lastCharFormula >= '0' && lastCharFormula <= '9') || lastCharFormula === ')' || lastCharFormula === 'π' || lastCharFormula === 'e') {
            // 在數字或右括號後，插入乘號
            calculator.formulaDisplay += '×' + funcNameWithParen;
            calculator.expressionForEval += '*' + funcNameForEval;
        } else {
            // 直接插入函數
            calculator.formulaDisplay += funcNameWithParen;
            calculator.expressionForEval += funcNameForEval;
        }
        calculator.openParenthesesCount++; // 增加括號計數
        calculator.operatorPressedLast = true; // 標記為運算符
    }
    
    /**
     * 處理平方操作（x²）
     */
    function handleSquare() {
        if (calculator.justCalculated) {
            calculator.formulaDisplay = calculator.expressionForEval; // 使用計算結果
        }
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        const lastCharFormula = calculator.formulaDisplay.slice(-1);
        if (calculator.formulaDisplay !== '' && !['+', '-', '*', '/', '^', '('].includes(lastCharFormula)) {
            // 僅在有效數字後添加平方
            calculator.formulaDisplay += '²';
            calculator.expressionForEval += '**2';
            calculator.operatorPressedLast = false; // 允許後續運算
        }
    }
    
    /**
     * 處理百分比操作
     */
    function handlePercentage() {
        if (calculator.justCalculated) {
            calculator.formulaDisplay = calculator.expressionForEval; // 使用計算結果
        }
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        const lastCharFormula = calculator.formulaDisplay.slice(-1);
        if (calculator.formulaDisplay !== '' && !['+', '-', '*', '/', '^', '(', '%'].includes(lastCharFormula)) {
            // 僅在有效數字後添加百分比
            calculator.formulaDisplay += '%';
            calculator.expressionForEval += '%';
            calculator.operatorPressedLast = false; // 允許後續運算
        }
    }
    
    /**
     * 處理負號操作
     * 在表達式開始或運算符後插入 '(-'
     */
    function handleNegate() {
        if (calculator.justCalculated) resetCalculator(); // 剛計算完，重置
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        const lastChar = calculator.formulaDisplay.slice(-1);
        if (calculator.formulaDisplay === '' || ['+', '-', '*', '/', '^', '('].includes(lastChar)) {
            calculator.formulaDisplay += '(-';
            calculator.expressionForEval += '(-';
            calculator.openParenthesesCount++; // 增加括號計數
            calculator.operatorPressedLast = true; // 期待數字
        }
    }
    
    /**
     * 處理 y√x 操作（即 x^(1/y)）
     */
    function handleNthRoot() {
        if (calculator.justCalculated) {
            calculator.formulaDisplay = calculator.expressionForEval; // 使用計算結果
        }
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        const lastCharFormula = calculator.formulaDisplay.slice(-1);
        if (calculator.formulaDisplay !== '' && !['+', '-', '*', '/', '^', '('].includes(lastCharFormula)) {
            // 僅在有效數字後添加 ^(1/
            calculator.formulaDisplay += '^(1/';
            calculator.expressionForEval += '**(1/';
            calculator.openParenthesesCount++; // 增加括號計數
            calculator.operatorPressedLast = true; // 期待數字
        }
    }
    
    /**
     * 處理刪除操作
     * 刪除最後一個字符或多字符操作符，並更新括號計數
     */
    function handleDelete() {
        calculator.currentDisplay = '0'; // 答案行保持 '0'
    
        if (calculator.formulaDisplay === '' && calculator.expressionForEval === '') {
            resetCalculator(); // 表達式已空，重置
            return;
        }
    
        let lastCharFormula = calculator.formulaDisplay.slice(-1); // 最後字符
        let removedLengthFormula = 1; // 預設刪除一個字符
        let removedLengthEval = 1; // 預設刪除一個字符（內部表達式）
    
        // 多字符操作符清單
        const multiCharOps = [
            { display: 'sin(', eval: 'sin(', paren: true },
            { display: 'cos(', eval: 'cos(', paren: true },
            { display: 'tan(', eval: 'tan(', paren: true },
            { display: 'log(', eval: 'log(', paren: true },
            { display: 'ln(', eval: 'ln(', paren: true },
            { display: 'sqrt(', eval: 'sqrt(', paren: true },
            { display: '^(1/', eval: '**(1/', paren: true },
            { display: '(-', eval: '(-', paren: true }
        ];
    
        let opFound = false;
        for (const op of multiCharOps) {
            if (calculator.formulaDisplay.endsWith(op.display)) {
                // 匹配到多字符操作符
                removedLengthFormula = op.display.length;
                removedLengthEval = op.eval.length;
                if (op.paren && calculator.openParenthesesCount > 0) {
                    // 減少括號計數，防止負值
                    calculator.openParenthesesCount--;
                }
                opFound = true;
                break;
            }
        }
    
        if (!opFound) {
            // 處理單字符或其他特殊情況
            if (calculator.formulaDisplay.endsWith('²')) {
                removedLengthFormula = 1;
                removedLengthEval = 3; // 刪除 '**2'
            } else if (calculator.formulaDisplay.endsWith('^')) {
                removedLengthFormula = 1;
                removedLengthEval = 2; // 刪除 '**'
            } else if (lastCharFormula === '(') {
                if (calculator.openParenthesesCount > 0) {
                    calculator.openParenthesesCount--; // 刪除左括號
                }
            } else if (lastCharFormula === ')') {
                calculator.openParenthesesCount++; // 撤銷右括號
            }
        }
    
        // 執行刪除
        calculator.formulaDisplay = calculator.formulaDisplay.slice(0, -removedLengthFormula);
        calculator.expressionForEval = calculator.expressionForEval.slice(0, -removedLengthEval);
    
        if (calculator.formulaDisplay === '') {
            resetCalculator(); // 表達式清空，重置
        } else {
            // 更新運算符狀態
            const newLastChar = calculator.formulaDisplay.slice(-1);
            calculator.operatorPressedLast = ['+', '-', '*', '/', '^', '('].includes(newLastChar);
        }
    }
    
    /**
     * 重置計算器到初始狀態
     */
    function resetCalculator() {
        calculator.currentDisplay = '0'; // 重置答案行
        calculator.formulaDisplay = ''; // 清空算式
        calculator.expressionForEval = ''; // 清空內部表達式
        calculator.openParenthesesCount = 0; // 重置括號計數
        calculator.justCalculated = false; // 重置計算狀態
        calculator.operatorPressedLast = false; // 重置運算符狀態
    }
    
    /**
     * 評估內部表達式並返回結果
     * @returns {string} 計算結果或錯誤訊息
     */
    function evalInternalExpression() {
        // 檢查未閉合括號
        if (calculator.openParenthesesCount > 0) {
            return '錯誤:括號';
        }
    
        let expr = calculator.expressionForEval;
    
        // 替換 ANS 為上次結果
        if (expr.includes('ANS')) {
            expr = expr.replace(/ANS/g, calculator.justCalculated ? calculator.currentDisplay : '0');
        }
    
        // 預處理表達式：替換顯示符號為計算符號
        expr = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**');
        expr = expr.replace(/(\d+\.?\d*)%/g, '($1/100)').replace(/\)%/g, ')/100');
    
        // 處理三角函數
        const trigFuncs = [
            { name: 'sin', math: 'Math.sin' },
            { name: 'cos', math: 'Math.cos' },
            { name: 'tan', math: 'Math.tan' }
        ];
        trigFuncs.forEach(f => {
            const regex = new RegExp(`${f.name}\\(([^)]+)\\)`, 'g');
            expr = expr.replace(regex, (match, valStr) => {
                let angleVal = valStr;
                if (f.name === 'tan' && calculator.isDegreeMode) {
                    // 檢查正切無定義點
                    let tempAngle;
                    try { tempAngle = eval(angleVal); } catch { tempAngle = NaN; }
                    if (!isNaN(tempAngle) && Math.abs(Math.cos(toRadians(tempAngle))) < 1e-12) {
                        return 'Number.POSITIVE_INFINITY';
                    }
                }
                // 根據角度模式轉換
                return `${f.math}(${calculator.isDegreeMode ? toRadians(valStr) : valStr})`;
            });
        });
    
        // 處理 log（以 10 為底，使用 log(x) = ln(x) / ln(10)）
        expr = expr.replace(/log\(([^)]+)\)/g, (match, valStr) => {
            try {
                const argValue = eval(valStr);
                if (isNaN(argValue) || argValue <= 0) {
                    throw new Error('log 的參數必須為正數');
                }
                return `(Math.log(${valStr})/Math.log(10))`;
            } catch (e) {
                return `"錯誤: log 的參數必須為正數或有效數字"`;
            }
        });
    
        // 處理 ln（自然對數）
        expr = expr.replace(/ln\(([^)]+)\)/g, (match, valStr) => {
            try {
                const argValue = eval(valStr);
                if (isNaN(argValue) || argValue <= 0) {
                    throw new Error('ln 的參數必須為正數');
                }
                return `Math.log(${valStr})`;
            } catch {
                return `"錯誤: ln 的參數必須為正數或有效數字"`;
            }
        });
    
        // 處理平方根
        expr = expr.replace(/sqrt\(([^)]+)\)/g, (match, valStr) => {
            try {
                const argValue = eval(valStr);
                if (isNaN(argValue) || argValue < 0) {
                    throw new Error('sqrt 的參數不能為負數');
                }
                return `Math.sqrt(${valStr})`;
            } catch {
                return `"錯誤: sqrt 的參數必須為非負數或有效數字"`;
            }
        });
    
        // 處理隱式乘法（如 2(3) → 2*3）
        expr = expr.replace(/(\d|\)|[eπ])(\()/g, '$1*$2');
        expr = expr.replace(/(\))(\d|[eπ])/g, '$1*$2');
        expr = expr.replace(new RegExp('(' + Math.PI.toString().replace('.', '\\.') + '|' + Math.E.toString().replace('.', '\\.') + ')' + '\\(', 'g'), '$1*(');
    
        try {
            let result = eval(expr); // 執行表達式
            if (typeof result === 'string') {
                return result; // 傳遞錯誤訊息
            }
            if (isNaN(result) || !isFinite(result)) {
                // 處理無效或無限結果
                if (result === Number.POSITIVE_INFINITY || result === Number.NEGATIVE_INFINITY) {
                    return "溢出";
                }
                return '錯誤';
            }
            // 根據用戶設置保留小數位
            const inputValue = document.getElementById('保留多少位小數').value;
            if (result.toString().includes('.')) {
                result = parseFloat(result.toFixed(inputValue));
            }
            return result.toString();
        } catch (error) {
            return '錯誤:語法';
        }
    }
    
    /**
     * 處理等於按鈕，執行計算並顯示結果
     */
    function handleEqualSign() {
        // 檢查表達式是否有效
        if (calculator.expressionForEval === '' || (calculator.operatorPressedLast && !calculator.expressionForEval.endsWith(')'))) {
            return; // 無效表達式，不計算
        }
    
        // 自動補全未閉合括號
        if (calculator.openParenthesesCount > 0) {
            for (let i = 0; i < calculator.openParenthesesCount; i++) {
                calculator.expressionForEval += ')';
                calculator.formulaDisplay += ')';
            }
            calculator.openParenthesesCount = 0;
        }
    
        const result = evalInternalExpression(); // 計算結果
        calculator.currentDisplay = result; // 更新答案行
    
        if (result.startsWith('錯誤') || result === "溢出") {
            // 顯示錯誤訊息
            calculator.formulaDisplay += ` = ${result}`;
            calculator.justCalculated = false;
        } else {
            // 顯示計算結果
            calculator.formulaDisplay += ` = ${result}`;
            calculator.justCalculated = true;
            calculator.lastResult = result; // 儲存結果
            calculator.expressionForEval = result; // 準備下一次計算
        }
    }
    
    // --- START: 新增的程式功能 ---
    
    const btnProgram1 = document.getElementById('btn-prog1');
    const btnProgram2 = document.getElementById('btn-prog2');
    const btnProgram3 = document.getElementById('btn-prog3');
    const programContainer = document.getElementById('program');
    const back = document.getElementById('back');
    
    // 程式1: 聯立方程 UI
    btnProgram1.addEventListener('click', () => {
        programContainer.innerHTML = `
            <div class="program-ui">
                <h4>程式1: 聯立方程</h4>
                <div class="equation-row">
                    <span>公式 1:</span>
                    <input type="number" id="l_a1" placeholder="a₁" style="width:50px;">x +
                    <input type="number" id="l_b1" placeholder="b₁" style="width:50px;">y =
                    <input type="number" id="l_c1" placeholder="c₁" style="width:50px;">
                </div>
                <div class="equation-row">
                    <span>公式 2:</span>
                    <input type="number" id="l_a2" placeholder="a₂" style="width:50px;">x +
                    <input type="number" id="l_b2" placeholder="b₂" style="width:50px;">y =
                    <input type="number" id="l_c2" placeholder="c₂" style="width:50px;">
                </div>
                <button id="solve-linear" class="program-exe">EXE</button>
                <div id="linear-results" class="program-results">結果:</div>
            </div>
        `;
    });
    
    // 程式2: 二次方程 UI
    btnProgram2.addEventListener('click', () => {
        programContainer.innerHTML = `
            <div class="program-ui">
                <h4>程式2: 二次方程求根公式</h4>
                <div class="equation-row">
                    <input type="number" id="q_a" placeholder="a">x² +
                    <input type="number" id="q_b" placeholder="b">x +
                    <input type="number" id="q_c" placeholder="c"> = 0
                </div>
                <button id="solve-quadratic" class="program-exe">EXE</button>
                <div id="quadratic-results" class="program-results">結果:</div>
            </div>
        `;
    });
    
    // 程式3: 三次方程 UI
    btnProgram3.addEventListener('click', () => {
        programContainer.innerHTML = `
            <div class="program-ui">
                <h4>程式3: 三次方程求根公式</h4>
                <div class="equation-row">
                    <input type="number" id="c_a" placeholder="a">x³ +
                    <input type="number" id="c_b" placeholder="b">x² +
                    <input type="number" id="c_c" placeholder="c">x +
                    <input type="number" id="c_d" placeholder="d"> = 0
                </div>
                <button id="solve-cubic" class="program-exe">EXE</button>
                <div id="cubic-results" class="program-results">結果:</div>
            </div>
        `;
    });
    
    // back
    back.addEventListener('click', () => {
        programContainer.innerHTML = `
            <p style="color:rgb(255, 238, 0);text-align: end;"></p>
        `;
    });
    
    // 為動態生成的 EXE 按鈕添加事件監聽
    programContainer.addEventListener('click', function(event) {
        if (event.target.classList.contains('program-exe')) {
            const programType = event.target.id;
            if (programType === 'solve-linear') {
                solveLinearEquations();
            } else if (programType === 'solve-quadratic') {
                solveQuadraticEquation();
            } else if (programType === 'solve-cubic') {
                solveCubicEquation();
            }
        }
    });
    
    // 格式化數字以獲得更清晰的輸出
    function formatNumber(num) {
        if (Math.abs(num) < 1e-9 && Math.abs(num) > 0) return num.toExponential(4);
        return parseFloat(num.toFixed(8));
    }
    
    // 解聯立方程
    function solveLinearEquations() {
        const a1 = parseFloat(document.getElementById('l_a1').value);
        const b1 = parseFloat(document.getElementById('l_b1').value);
        const c1 = parseFloat(document.getElementById('l_c1').value);
        const a2 = parseFloat(document.getElementById('l_a2').value);
        const b2 = parseFloat(document.getElementById('l_b2').value);
        const c2 = parseFloat(document.getElementById('l_c2').value);
        const resultsDiv = document.getElementById('linear-results');
    
        if ([a1, b1, c1, a2, b2, c2].some(isNaN)) {
            resultsDiv.innerHTML = '錯誤: 請輸入所有係數。';
            return;
        }
    
        const D = a1 * b2 - a2 * b1;
        if (Math.abs(D) < 1e-9) {
            resultsDiv.innerHTML = '無唯一解或有無限多解。';
            return;
        }
    
        const x = (c1 * b2 - c2 * b1) / D;
        const y = (a1 * c2 - a2 * c1) / D;
    
        resultsDiv.innerHTML = `結果: <br>x = ${formatNumber(x)} <br>y = ${formatNumber(y)}`;
    }
    
    // 解二次方程
    function solveQuadraticEquation() {
        const a = parseFloat(document.getElementById('q_a').value);
        const b = parseFloat(document.getElementById('q_b').value);
        const c = parseFloat(document.getElementById('q_c').value);
        const resultsDiv = document.getElementById('quadratic-results');
    
        if ([a, b, c].some(isNaN)) {
            resultsDiv.innerHTML = '錯誤: 請輸入所有係數。';
            return;
        }
        if (Math.abs(a) < 1e-9) {
            resultsDiv.innerHTML = '錯誤: 係數 "a" 不能為零。';
            return;
        }
    
        const discriminant = b * b - 4 * a * c;
        let resultText = '';
    
        if (discriminant >= 0) {
            const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
            const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
            resultText = `x₁ = ${formatNumber(x1)} <br>x₂ = ${formatNumber(x2)}`;
        } else {
            const realPart = -b / (2 * a);
            const imagPart = Math.sqrt(-discriminant) / (2 * a);
            resultText = `x₁ = ${formatNumber(realPart)} + ${formatNumber(imagPart)}i <br>x₂ = ${formatNumber(realPart)} - ${formatNumber(imagPart)}i`;
        }
        resultsDiv.innerHTML = `結果: <br>${resultText}`;
    }
    
    // 解三次方程 (使用卡爾丹公式)
    function solveCubicEquation() {
        const a = parseFloat(document.getElementById('c_a').value);
        const b = parseFloat(document.getElementById('c_b').value);
        const c = parseFloat(document.getElementById('c_c').value);
        const d = parseFloat(document.getElementById('c_d').value);
        const resultsDiv = document.getElementById('cubic-results');
    
        if ([a, b, c, d].some(isNaN)) {
            resultsDiv.innerHTML = '錯誤: 請輸入所有係數。';
            return;
        }
        if (Math.abs(a) < 1e-9) {
            resultsDiv.innerHTML = '錯誤: 係數 "a" 不能為零。';
            return;
        }
    
        // 歸一化為 x³ + p x² + q x + r = 0
        const p = b / a, q = c / a, r = d / a;
        
        // 轉換為 y³ + Ay + B = 0
        const A = (3 * q - p * p) / 3;
        const B = (2 * p * p * p - 9 * p * q + 27 * r) / 27;
    
        const discriminant = (B / 2) * (B / 2) + (A / 3) * (A / 3) * (A / 3);
        
        let roots = [];
        const cbrt = (x) => Math.sign(x) * Math.pow(Math.abs(x), 1/3);
    
        if (discriminant >= 0) {
            const sqrtD = Math.sqrt(discriminant);
            const u = cbrt(-B / 2 + sqrtD);
            const v = cbrt(-B / 2 - sqrtD);
            
            roots.push(u + v - p / 3);
            
            const realPart = -(u + v) / 2 - p / 3;
            const imagPart = (Math.sqrt(3) * (u - v)) / 2;
    
            if (Math.abs(imagPart) < 1e-9) { // 兩個相等的實根
                roots.push(realPart);
                roots.push(realPart);
            } else {
                roots.push(`${formatNumber(realPart)} + ${formatNumber(imagPart)}i`);
                roots.push(`${formatNumber(realPart)} - ${formatNumber(imagPart)}i`);
            }
        } else {
            const term1 = 2 * Math.sqrt(-A / 3);
            const term2 = Math.acos(-B / (2 * Math.pow(-A / 3, 1.5))) / 3;
            
            roots.push(term1 * Math.cos(term2) - p / 3);
            roots.push(term1 * Math.cos(term2 - 2 * Math.PI / 3) - p / 3);
            roots.push(term1 * Math.cos(term2 - 4 * Math.PI / 3) - p / 3);
        }
        
        resultsDiv.innerHTML = `結果: <br>` + roots.map((root, index) => {
            if (typeof root === 'number') {
                return `x${index + 1} = ${formatNumber(root)}`;
            }
            return `x${index + 1} = ${root}`;
        }).join('<br>');
    }
    
    // --- END: 新增的程式功能 ---