import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, ArrowRight, Play, CheckCircle, XCircle, Award, MousePointerClick, Code2, AlertCircle, Clock } from 'lucide-react';

// 多國語言字典
const TRANSLATIONS = {
  zh: {
    title: "美光運算遊戲",
    demoTitle: "關主操作示範",
    demoBadge: "範例題",
    subtitle: "結合運算思維與數學，讓等式完美成立！",
    startBtn: "開始挑戰",
    startRealGame: "正式開始挑戰",
    awesome: "太厲害了！",
    finishText: "你不僅精通數學運算，更完美克服了資源限制與邏輯挑戰！",
    playAgain: "再玩一次",
    level: "關卡",
    logicMode: "if-else 版",
    limitMode: "數量限制",
    tracker: "邏輯追蹤器",
    correctMsg: "✓ 算式正確！",
    tooBigMsg: "✗ 數值太大了",
    tooSmallMsg: "✗ 數值太小了",
    clearBtn: "清除重來",
    nextBtn: "下一關",
    remain: "剩",
    timeElapsed: "總共耗時：",
    errorInf: "無限大(錯誤)"
  },
  ja: {
    title: "マイクロン計算ゲーム",
    demoTitle: "マスター操作デモ",
    demoBadge: "例題",
    subtitle: "論理的思考と数学を組み合わせて、等式を完成させよう！",
    startBtn: "チャレンジ開始",
    startRealGame: "本番チャレンジ開始",
    awesome: "すばらしい！",
    finishText: "数学の計算だけでなく、資源の制限や論理的課題も見事にクリアしました！",
    playAgain: "もう一度プレイ",
    level: "ステージ",
    logicMode: "if-else 版",
    limitMode: "回数制限",
    tracker: "ロジックトラッカー",
    correctMsg: "✓ 正解です！",
    tooBigMsg: "✗ 値が大きすぎます",
    tooSmallMsg: "✗ 値が小さすぎます",
    clearBtn: "やり直す",
    nextBtn: "次のステージへ",
    remain: "残",
    timeElapsed: "クリアタイム：",
    errorInf: "エラー(無限大)"
  }
};

// 遊戲關卡設計 (加入第 0 關作為關主範例)
const LEVELS = [
  { 
    numbers: [1, 2, 3, 4], target: 10, 
    desc: { zh: "", ja: "" },
    isDemo: true
  },
  { 
    numbers: [3, 3, 3], target: 6, 
    desc: { zh: "經典暖身題", ja: "定番のウォーミングアップ" } 
  },
  { 
    numbers: [5, 5, 5], target: 6, 
    desc: { zh: "這題要用到除法喔", ja: "割り算を使う問題です" } 
  },
  { 
    numbers: [4, 4, 4, 4], target: 24, 
    desc: { zh: "湊出 24 (注意先乘除後加減，有多解)", ja: "24を作る（掛け算・割り算優先、複数解あり）" } 
  },
  { 
    numbers: [6, 8, 4, 2], target: 10, 
    desc: { zh: "不同數字的混合運算 (有多解)", ja: "異なる数字の混合計算（複数解あり）" } 
  },
  { 
    numbers: [5, 5, 5, 5], target: 24, 
    desc: { zh: "進階挑戰：這個 24 不好湊！", ja: "上級チャレンジ：この24は少し難しい！" } 
  },
  { 
    numbers: [9, 8, 6, 7], target: 5, 
    desc: { zh: "魔王題：善用乘法與除法的搭配", ja: "ボス問題：掛け算と割り算の組み合わせを活用しよう" } 
  },
  { 
    numbers: [9, 3, 4, 2, 5, 1], 
    target: 10, 
    desc: { zh: "資源分配題：只需填入 5 個符號，每個符號最多使用 2 次！", ja: "資源配分問題：5つの記号を入力、各記号は最大2回まで！" },
    operatorLimits: { '+': 2, '-': 2, '×': 2, '÷': 2 }
  },
  { 
    numbers: [5, 9, 3, 6, 2], 
    target: 19, 
    desc: { zh: "終極挑戰：每個符號最多使用 2 次，找出能得出 19 的組合！", ja: "究極の挑戦：各記号は最大2回まで、19になる組み合わせを見つけよう！" },
    operatorLimits: { '+': 2, '-': 2, '×': 2, '÷': 2 } 
  },
  { 
    numbers: [6, 6, 6, 6], 
    targetDisplay: { zh: "奇數", ja: "奇数" }, 
    desc: { zh: "邏輯題：全都是偶數怎麼變奇數？試著進入 if (奇數) 區塊！", ja: "論理問題：全て偶数から奇数を作るには？ if (奇数) ブロックに入ろう！" },
    isLogicMode: true,
    checkResult: (res) => Number.isInteger(res) && Math.abs(res % 2) === 1,
    logicBlocks: [
      { 
        label: "if (result % 2 !== 0)", 
        desc: { zh: "// ✓ 條件成立：結果是奇數！", ja: "// ✓ 条件成立：結果は奇数です！" }, 
        isMatch: (res) => res !== null && Number.isInteger(res) && Math.abs(res % 2) === 1 
      },
      { 
        label: "else", 
        desc: { zh: "// ✗ 條件成立：結果是偶數或小數", ja: "// ✗ 条件成立：結果は偶数または小数です" }, 
        isMatch: (res) => res !== null && (!Number.isInteger(res) || res % 2 === 0) 
      }
    ]
  },
  { 
    numbers: [2, 3, 4, 5], 
    targetDisplay: { zh: "< 0", ja: "< 0" }, 
    desc: { zh: "終極邏輯題：符號各最多1次，想辦法讓結果小於零！", ja: "究極の論理問題：各記号は最大1回、結果をゼロ未満にしよう！" },
    isLogicMode: true,
    checkResult: (res) => res < 0,
    operatorLimits: { '+': 1, '-': 1, '×': 1, '÷': 1 },
    logicBlocks: [
      { 
        label: "if (result < 0)", 
        desc: { zh: "// ✓ 條件成立：成功製造出負數！", ja: "// ✓ 条件成立：負の数を作ることに成功しました！" }, 
        isMatch: (res) => res !== null && res < 0 
      },
      { 
        label: "else if (result === 0)", 
        desc: { zh: "// ✗ 條件成立：結果剛好等於 0", ja: "// ✗ 条件成立：結果はちょうど0です" }, 
        isMatch: (res) => res !== null && res === 0 
      },
      { 
        label: "else", 
        desc: { zh: "// ✗ 條件成立：結果大於 0", ja: "// ✗ 条件成立：結果は0より大きいです" }, 
        isMatch: (res) => res !== null && res > 0 
      }
    ]
  }
];

const OPERATORS = ['+', '-', '×', '÷'];

export default function App() {
  const [lang, setLang] = useState('zh'); 
  const [gameState, setGameState] = useState('playing'); // 預設直接進入 playing 狀態
  const [level, setLevel] = useState(0); // 0 為範例關卡
  
  // 修正：確保遊戲一開始就給予正確數量的初始空格，避免提早觸發驗證
  const [slots, setSlots] = useState(Array(LEVELS[0].numbers.length - 1).fill('')); 
  
  const [activeSlot, setActiveSlot] = useState(0);
  const [status, setStatus] = useState('idle'); 
  const [expressionResult, setExpressionResult] = useState(null);
  
  // 計時器狀態
  const [startTime, setStartTime] = useState(null);
  const [timeElapsed, setTimeElapsed] = useState(0);

  const t = TRANSLATIONS[lang];

  // 格式化時間 (MM:SS)
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // 計時器 Effect
  useEffect(() => {
    let timer;
    // 只有在非範例關卡且已經設定 startTime 時才開始計時
    if (gameState === 'playing' && startTime !== null && !LEVELS[level].isDemo) {
      timer = setInterval(() => {
        setTimeElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, startTime, level]);

  const initLevel = useCallback((lvlIndex) => {
    setLevel(lvlIndex);
    setSlots(Array(LEVELS[lvlIndex].numbers.length - 1).fill(''));
    setActiveSlot(0);
    setStatus('idle');
    setExpressionResult(null);
  }, []);

  // 用於遊戲結束後「再玩一次」（跳過範例關，直接進第 1 關）
  const startGame = () => {
    setGameState('playing');
    initLevel(1);
    setStartTime(Date.now());
    setTimeElapsed(0);
  };

  const checkAnswer = useCallback((currentSlots) => {
    const currentPuzzle = LEVELS[level];
    let expression = "";
    
    for (let i = 0; i < currentPuzzle.numbers.length; i++) {
      expression += currentPuzzle.numbers[i];
      if (i < currentSlots.length && currentSlots[i]) {
        let op = currentSlots[i];
        if (op === '×') expression += ' * ';
        else if (op === '÷') expression += ' / ';
        else expression += ` ${op} `;
      }
    }

    try {
      const evaluateExpression = new Function('return ' + expression);
      const result = evaluateExpression();
      
      const finalResult = isNaN(result) || !isFinite(result) ? 'Error' : result;
      setExpressionResult(finalResult);
      
      if (finalResult === 'Error') {
         setStatus('wrong');
         return;
      }

      if (currentPuzzle.isLogicMode) {
        if (currentPuzzle.checkResult(finalResult)) {
          setStatus('correct');
        } else {
          setStatus('wrong');
        }
      } else {
        if (Math.abs(finalResult - currentPuzzle.target) < 0.0001) {
          setStatus('correct');
        } else {
          setStatus('wrong');
        }
      }
    } catch (e) {
      setStatus('wrong');
    }
  }, [level]);

  // 計算符號剩餘次數
  const getRemainingCount = useCallback((op) => {
    const currentPuzzle = LEVELS[level];
    if (!currentPuzzle.operatorLimits || currentPuzzle.operatorLimits[op] === undefined) {
      return null;
    }
    const usedCount = slots.filter(s => s === op).length;
    return currentPuzzle.operatorLimits[op] - usedCount;
  }, [level, slots]);

  const handleOperator = useCallback((op) => {
    if (status === 'correct') return;

    // 檢查次數限制
    const remaining = getRemainingCount(op);
    if (remaining !== null && remaining <= 0) return;

    const newSlots = [...slots];
    newSlots[activeSlot] = op;
    setSlots(newSlots);

    const nextEmpty = newSlots.findIndex(s => s === '');
    if (nextEmpty !== -1) {
      setActiveSlot(nextEmpty);
      setStatus('idle');
    } else {
      setActiveSlot(-1);
      checkAnswer(newSlots);
    }
  }, [status, activeSlot, slots, checkAnswer, getRemainingCount]);

  const handleSlotClick = (index) => {
    if (status === 'correct') return;
    setActiveSlot(index);
    setStatus('idle');
  };

  const handleClear = () => {
    setSlots(Array(LEVELS[level].numbers.length - 1).fill(''));
    setActiveSlot(0);
    setStatus('idle');
    setExpressionResult(null);
  };

  const handleNextLevel = () => {
    if (level === 0) {
      // 從範例關卡進入正式關卡時，初始化計時器
      setStartTime(Date.now());
      setTimeElapsed(0);
    }
    if (level + 1 < LEVELS.length) {
      initLevel(level + 1);
    } else {
      setGameState('finished');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing') return;
      if (e.key === '+') handleOperator('+');
      if (e.key === '-') handleOperator('-');
      if (e.key === '*' || e.key === 'x' || e.key === 'X') handleOperator('×');
      if (e.key === '/') handleOperator('÷');
      if (e.key === 'Backspace') {
        const newSlots = [...slots];
        if (activeSlot !== -1 && newSlots[activeSlot] !== '') {
          newSlots[activeSlot] = '';
          setSlots(newSlots);
        } else if (activeSlot > 0) {
          newSlots[activeSlot - 1] = '';
          setSlots(newSlots);
          setActiveSlot(activeSlot - 1);
        } else if (activeSlot === -1) {
            newSlots[slots.length - 1] = '';
            setSlots(newSlots);
            setActiveSlot(slots.length - 1);
        }
        setStatus('idle');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, slots, activeSlot, status, handleOperator]); 

  // --- UI 元件區塊 ---

  const LanguageSwitcher = () => (
    <div className="absolute top-4 right-4 z-20 flex gap-2 bg-white/80 p-1 rounded-full shadow-sm backdrop-blur-sm">
      <button
        onClick={() => setLang('zh')}
        className={`px-3 py-1 rounded-full text-sm font-bold transition-all ${lang === 'zh' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
      >
        中
      </button>
      <button
        onClick={() => setLang('ja')}
        className={`px-3 py-1 rounded-full text-sm font-bold transition-all ${lang === 'ja' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
      >
        日
      </button>
    </div>
  );

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans relative">
        <LanguageSwitcher />
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center border-t-8 border-green-500">
          <div className="mb-6 flex justify-center text-green-500 animate-bounce">
            <Award size={64} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-4">{t.awesome}</h1>
          <p className="text-slate-600 mb-6 text-lg">{t.finishText}</p>
          
          <div className="bg-slate-100 rounded-xl p-4 mb-8 flex flex-col items-center justify-center text-slate-700">
            <div className="flex items-center text-sm font-semibold mb-1">
               <Clock size={16} className="mr-1" /> {t.timeElapsed}
            </div>
            <div className="text-3xl font-mono font-bold text-blue-600">
              {formatTime(timeElapsed)}
            </div>
          </div>

          <button 
            onClick={startGame}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center justify-center mx-auto text-lg shadow-lg"
          >
            <RotateCcw size={20} className="mr-2" /> {t.playAgain}
          </button>
        </div>
      </div>
    );
  }

  const currentPuzzle = LEVELS[level];
  // 範例題進度條為 0%，正式關卡才開始推進度
  const progressPercent = currentPuzzle.isDemo ? 0 : ((level) / (LEVELS.length - 1)) * 100;
  const hasLimits = currentPuzzle.operatorLimits !== undefined;

  const displayResult = expressionResult !== null && expressionResult !== 'Error' 
    ? (Number.isInteger(expressionResult) ? expressionResult : expressionResult.toFixed(2)) 
    : (expressionResult === 'Error' ? t.errorInf : '?');

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center py-10 px-4 font-sans relative">
      <LanguageSwitcher />
      
      <div className="max-w-2xl w-full mb-8 pt-4">
        <div className="flex justify-between items-end mb-2">
          <h2 className="text-xl font-bold text-slate-700 flex items-center flex-wrap gap-2">
            {currentPuzzle.isDemo ? t.demoTitle : t.title}
            {currentPuzzle.isLogicMode && <span className="text-pink-600 text-sm bg-pink-100 px-2 py-1 rounded">{t.logicMode}</span>}
            {hasLimits && <span className="text-purple-600 text-sm bg-purple-100 px-2 py-1 rounded flex items-center"><AlertCircle size={14} className="mr-1"/> {t.limitMode}</span>}
          </h2>
          <div className="flex flex-col items-end gap-1">
            {!currentPuzzle.isDemo && (
              <div className="flex items-center text-slate-500 font-mono text-sm font-bold bg-white px-2 py-1 rounded shadow-sm">
                <Clock size={14} className="mr-1" /> {formatTime(timeElapsed)}
              </div>
            )}
            <span className={`text-sm font-semibold px-3 py-1 rounded-full whitespace-nowrap ${currentPuzzle.isDemo ? 'text-pink-600 bg-pink-100' : 'text-blue-600 bg-blue-100'}`}>
              {currentPuzzle.isDemo ? t.demoBadge : `${t.level} ${level} / ${LEVELS.length - 1}`}
            </span>
          </div>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5">
          <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progressPercent}%` }}></div>
        </div>
        <p className="text-slate-500 text-sm mt-2 font-medium">{currentPuzzle.desc[lang]}</p>
      </div>

      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-lg p-6 md:p-10 flex flex-col">
        
        {/* 等式顯示區 (上移) */}
        <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 mb-8 min-h-[100px] order-1">
          {currentPuzzle.numbers.map((num, idx) => (
            <React.Fragment key={`num-${idx}`}>
              <div className="w-14 h-16 md:w-16 md:h-20 bg-slate-800 text-white rounded-xl flex items-center justify-center text-3xl md:text-4xl font-bold shadow-md">
                {num}
              </div>
              
              {idx < currentPuzzle.numbers.length - 1 && (
                <div 
                  onClick={() => handleSlotClick(idx)}
                  className={`relative w-12 h-12 md:w-14 md:h-14 flex items-center justify-center text-2xl md:text-3xl font-bold rounded-lg cursor-pointer transition-all border-2
                    ${activeSlot === idx && status !== 'correct' 
                      ? 'border-blue-500 bg-blue-50 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]' 
                      : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}
                    ${slots[idx] ? 'text-blue-600 border-solid' : 'text-transparent border-dashed'}
                    ${status === 'correct' ? 'border-green-400 bg-green-50 text-green-600 cursor-default' : ''}
                    ${status === 'wrong' && slots[idx] ? 'border-red-400 bg-red-50 text-red-600' : ''}
                  `}
                >
                  {slots[idx]}
                </div>
              )}
            </React.Fragment>
          ))}
          
          {!(currentPuzzle.isLogicMode && currentPuzzle.targetDisplay?.[lang] === '< 0') && (
            <div className="text-3xl md:text-4xl font-bold text-slate-400 mx-1">
               {currentPuzzle.isLogicMode ? '→' : '='}
            </div>
          )}
          
          <div className={`h-16 md:h-20 rounded-xl flex items-center justify-center text-2xl md:text-3xl font-bold shadow-md transition-colors duration-300 px-4 md:px-6
            ${status === 'correct' ? 'bg-green-500 text-white border-transparent' : 'bg-slate-50 text-slate-700 border-2 border-slate-200'}
            ${!currentPuzzle.isLogicMode ? 'w-16 md:w-20 px-0' : ''}
          `}>
            {currentPuzzle.isLogicMode ? currentPuzzle.targetDisplay[lang] : currentPuzzle.target}
          </div>
        </div>

        {/* 運算符號鍵盤區 (上移) */}
        <div className="grid grid-cols-4 gap-3 md:gap-6 mb-8 order-2">
          {OPERATORS.map((op) => {
            const remaining = getRemainingCount(op);
            const isLimitReached = remaining !== null && remaining <= 0;
            const isDisabled = status === 'correct' || isLimitReached;

            return (
              <button
                key={op}
                onClick={() => handleOperator(op)}
                disabled={isDisabled}
                className={`relative h-16 md:h-20 rounded-2xl text-3xl md:text-4xl font-bold transition-all shadow-[0_4px_0_0_rgba(0,0,0,0.1)] active:shadow-none active:translate-y-1
                  ${isDisabled 
                    ? 'bg-slate-100 text-slate-300 cursor-not-allowed shadow-none translate-y-1' 
                    : 'bg-white text-blue-600 border-2 border-slate-200 hover:border-blue-300 hover:bg-blue-50'}
                `}
              >
                {op}
                {remaining !== null && (
                  <span className={`absolute top-1 right-2 text-xs md:text-sm font-bold tracking-wider 
                    ${remaining === 0 ? 'text-red-400' : 'text-purple-500'}
                  `}>
                    {t.remain}{remaining}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 程式邏輯追蹤區塊 (下移) */}
        <div className="w-full bg-slate-900 rounded-xl p-4 md:p-6 mb-8 font-mono text-sm md:text-base text-left shadow-inner overflow-hidden relative order-3">
          <div className="absolute top-2 right-4 text-slate-500 text-xs flex items-center">
            <Code2 size={12} className="mr-1"/> {t.tracker}
          </div>
          
          <div className="text-slate-300 mb-3 border-b border-slate-800 pb-2">
            <span className="text-blue-400">let</span> result = <span className="text-yellow-300 font-bold">{displayResult}</span>;
          </div>

          <div className="space-y-1">
            {currentPuzzle.isLogicMode ? (
              currentPuzzle.logicBlocks.map((block, idx) => {
                const active = block.isMatch(expressionResult);
                return (
                  <div key={idx} className={`pl-3 py-1 transition-all duration-300 border-l-4 ${active ? 'bg-blue-900/40 border-blue-400 text-slate-200' : 'border-transparent opacity-75 text-slate-300'}`}>
                    <span className="text-pink-400">{block.label.split(' ')[0]}</span> {block.label.substring(block.label.indexOf(' ') + 1)} {'{'}
                    <div className={`pl-4 font-bold ${active && status === 'correct' ? 'text-green-400' : active && status === 'wrong' ? 'text-red-400' : 'text-slate-400 font-normal'}`}>
                      {block.desc[lang]}
                    </div>
                    {'}'}
                  </div>
                );
              })
            ) : (
              <>
                <div className={`pl-3 py-1 transition-all duration-300 border-l-4 ${status === 'correct' ? 'bg-green-900/30 border-green-400 text-slate-200' : 'border-transparent opacity-75 text-slate-300'}`}>
                  <span className="text-pink-400">if</span> (result === {currentPuzzle.target}) {'{'}
                  <div className={`pl-4 font-bold ${status === 'correct' ? 'text-green-400' : 'text-slate-400 font-normal'}`}>
                    {t.correctMsg}
                  </div>
                  {'}'}
                </div>
                <div className={`pl-3 py-1 transition-all duration-300 border-l-4 ${status === 'wrong' && expressionResult !== null && expressionResult > currentPuzzle.target ? 'bg-red-900/30 border-red-400 text-slate-200' : 'border-transparent opacity-75 text-slate-300'}`}>
                  <span className="text-pink-400">else if</span> (result &gt; {currentPuzzle.target}) {'{'}
                  <div className={`pl-4 font-bold ${status === 'wrong' && expressionResult !== null && expressionResult > currentPuzzle.target ? 'text-red-400' : 'text-slate-400 font-normal'}`}>
                    {t.tooBigMsg}
                  </div>
                  {'}'}
                </div>
                <div className={`pl-3 py-1 transition-all duration-300 border-l-4 ${status === 'wrong' && expressionResult !== null && expressionResult !== 'Error' && expressionResult < currentPuzzle.target ? 'bg-red-900/30 border-red-400 text-slate-200' : 'border-transparent opacity-75 text-slate-300'}`}>
                  <span className="text-pink-400">else</span> {'{'}
                  <div className={`pl-4 font-bold ${status === 'wrong' && expressionResult !== null && expressionResult !== 'Error' && expressionResult < currentPuzzle.target ? 'text-red-400' : 'text-slate-400 font-normal'}`}>
                    {t.tooSmallMsg}
                  </div>
                  {'}'}
                </div>
              </>
            )}
          </div>
        </div>

        {/* 底部控制列 (維持在底部) */}
        <div className="flex gap-4 order-4">
          <button
            onClick={handleClear}
            disabled={status !== 'idle' && !currentPuzzle.isDemo}
            className={`flex-1 flex items-center justify-center py-3 md:py-4 rounded-xl font-bold transition-colors text-lg
              ${status !== 'idle' && !currentPuzzle.isDemo
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}
            `}
          >
            <RotateCcw size={20} className="mr-2" /> {t.clearBtn}
          </button>
          
          <button
            onClick={handleNextLevel}
            // 範例關卡允許關主隨時跳到正式關卡，不限制必須答對
            disabled={!currentPuzzle.isDemo && status !== 'correct'}
            className={`flex-1 flex items-center justify-center py-3 md:py-4 rounded-xl font-bold transition-all text-lg
              ${currentPuzzle.isDemo || status === 'correct'
                ? 'bg-green-500 hover:bg-green-600 text-white shadow-lg transform hover:scale-105'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'}
            `}
          >
            {currentPuzzle.isDemo ? t.startRealGame : t.nextBtn} <ArrowRight size={20} className="ml-2" />
          </button>
        </div>

      </div>
    </div>
  );
}