document.addEventListener('DOMContentLoaded', () => {
    const heroAnimationWrapper = document.querySelector('.hero-animation-wrapper');
    const heroContent = document.querySelector('.hero-content');
    const heroVideo = document.querySelector('.hero-video'); // 獲取影片元素
    const textBoxesContainer = document.querySelector('.text-boxes-container');
    const textBoxes = document.querySelectorAll('.text-box');
    const progressBar1Container = document.getElementById('progressBar1Container');
    const progressBar1 = document.getElementById('progressBar1');
    const progressBar2Container = document.getElementById('progressBar2Container');
    const progressBar2 = document.getElementById('progressBar2');

    // --- 配置動畫參數 ---
    const initialVideoScale = 1;   // 影片初始縮放比例
    const targetVideoScale = 0.3;  // 影片縮小後的目標縮放比例

    // 影片向上移動的目標位置 (相對於 hero-content 頂部的百分比)
    const videoMoveUpTargetPercentage = 25; // 25% from top of hero-content

    // 文字框容器向上移動的目標位置 (相對於 hero-content 底部計算的百分比)
    // 如果希望文字框底部最終在 hero-content 頂部 75% 的位置，
    // 則其距離 hero-content 底部為 100% - 75% = 25%
    const textBoxMoveUpTargetPercentageFromBottom = 10; // 調整為 25% (使其底部在 hero-content 頂部 75% 處)

    // 文字框出現動畫的參數 (不再使用 translateY，所以這些參數不再直接控制單個文字框的伸延)
    // const textBoxInitialTranslateY = 50; 
    // const textBoxFinalTranslateY = 0;    
    const textBoxStaggerDelay = 0.1;     // 每個文字框出現的延遲 (佔動畫進度百分比)

    // 動畫階段的滾動距離 (以視窗高度為單位)
    const phase1ScrollDurationVh = 2.5; // 影片縮小/移動和文字框出現的滾動距離 (2.5 * 視窗高度)
    const phase2ScrollDurationVh = 1.5; // 第二個進度條階段的滾動距離 (1.5 * 視窗高度)
    const fadeOutScrollDistanceVh = 0.2; // 畫面真正下滑時，hero-content 快速淡出所需的滾動距離 (0.2 * 視窗高度，更快速)

    let phase1ScrollDuration; // 實際像素值
    let phase2ScrollDuration; // 實際像素值
    let fadeOutScrollDistance; // 實際像素值

    let textShrinkEndScroll;  // 第一階段結束的滾動位置
    let secondPhaseEndScroll; // 第二階段結束的滾動位置
    let totalAnimationScrollLength; // 總動畫滾動長度

    let videoDuration = 0; // 影片總時長

    // --- 監聽影片載入完成事件，獲取影片時長 ---
    heroVideo.addEventListener('loadedmetadata', () => {
        videoDuration = heroVideo.duration;
        console.log('影片元數據載入完成。時長:', videoDuration, '秒');
        heroVideo.currentTime = 0; // 確保影片從頭開始
        heroVideo.pause(); // 初始暫停，由滾動控制播放
    });

    // --- 監聽影片載入錯誤事件 ---
    heroVideo.addEventListener('error', (event) => {
        console.error('影片載入或播放錯誤:', event);
        console.error('錯誤詳情:', heroVideo.error);
        // 根據錯誤類型提供更具體的提示
        switch (heroVideo.error.code) {
            case heroVideo.error.MEDIA_ERR_ABORTED:
                console.error('影片載入被用戶中止。');
                break;
            case heroVideo.error.MEDIA_ERR_NETWORK:
                console.error('網路錯誤導致影片載入失敗。請檢查影片路徑和網路連線。');
                break;
            case heroVideo.error.MEDIA_ERR_DECODE:
                console.error('影片解碼錯誤。影片格式可能不支援或檔案損壞。');
                break;
            case heroVideo.error.MEDIA_ERR_SRC_NOT_SUPPORTED:
                console.error('影片源不支援或路徑無效。請檢查影片 src 屬性。');
                break;
            default:
                console.error('發生未知影片錯誤。');
                break;
        }
    });


    // --- 計算尺寸和滾動點 ---
    const calculateDimensions = () => {
        const viewportHeight = window.innerHeight;
        const heroContentVisualHeight = 0.8 * viewportHeight; // hero-content 的實際高度是 80vh

        phase1ScrollDuration = viewportHeight * phase1ScrollDurationVh;
        phase2ScrollDuration = viewportHeight * phase2ScrollDurationVh;
        fadeOutScrollDistance = viewportHeight * fadeOutScrollDistanceVh;

        textShrinkEndScroll = phase1ScrollDuration;
        secondPhaseEndScroll = textShrinkEndScroll + phase2ScrollDuration;
        
        // 總動畫滾動長度 = 兩個階段的滾動距離 + 讓 hero-content 滾出視窗的距離 (淡出距離)
        totalAnimationScrollLength = secondPhaseEndScroll + fadeOutScrollDistance;

        heroAnimationWrapper.style.height = `${totalAnimationScrollLength}px`;
        console.log('動畫總滾動長度設定為:', totalAnimationScrollLength, 'px');
    };

    // 使用 requestAnimationFrame 優化滾動處理，確保動畫流暢
    let rafId = null;
    let lastScrollTop = -1;

    function updateAnimation() {
        const scrollTop = window.scrollY;

        // 只有在滾動位置改變時才更新動畫
        if (scrollTop === lastScrollTop && rafId) {
            rafId = requestAnimationFrame(updateAnimation);
            return;
        }
        lastScrollTop = scrollTop;

        const heroContentVisualHeight = 0.8 * window.innerHeight; // 實時計算 hero-content 高度

        // --- 處理 hero-content 的可見性 (淡出) ---
        if (scrollTop >= secondPhaseEndScroll) { 
            const fadeOutProgress = Math.max(0, Math.min(1, (scrollTop - secondPhaseEndScroll) / fadeOutScrollDistance));
            heroContent.style.opacity = `${1 - fadeOutProgress}`;
            heroContent.style.pointerEvents = 'none';
        } else {
            heroContent.style.opacity = '1';
            heroContent.style.pointerEvents = 'auto';
        }

        // --- 階段 1: 影片縮小/移動和文字框出現 ---
        if (scrollTop < textShrinkEndScroll) {
            const progress1 = Math.max(0, Math.min(1, scrollTop / textShrinkEndScroll));

            // 影片縮放動畫
            const currentScale = initialVideoScale - (initialVideoScale - targetVideoScale) * progress1;
            
            // 影片向上移動動畫 (top 從 50% 到 videoMoveUpTargetPercentage%)
            const currentVideoTopPercentage = 50 - (50 - videoMoveUpTargetPercentage) * progress1;
            heroVideo.style.top = `${currentVideoTopPercentage}%`;
            heroVideo.style.transform = `translate(-50%, -50%) scale(${currentScale})`;

            // 影片播放進度控制 (scrubbing)
            if (videoDuration > 0 && heroVideo.readyState >= 2) { // 確保影片有足夠數據來播放
                const newTime = videoDuration * progress1;
                heroVideo.currentTime = newTime;
            }

            // 文字框容器的整體移動 (仍然是向上移動)
            const targetContainerTranslateY = - (heroContentVisualHeight * (textBoxMoveUpTargetPercentageFromBottom / 100));
            const currentContainerTranslateY = targetContainerTranslateY * progress1;
            textBoxesContainer.style.transform = `translateY(${currentContainerTranslateY}px)`;
            textBoxesContainer.style.opacity = progress1;

            // 每個文字框的動畫 (從頂部向下伸延)
            textBoxes.forEach((box, index) => {
                const boxStartProgress = index * textBoxStaggerDelay;
                const boxAnimationDuration = 1 - (textBoxes.length - 1) * textBoxStaggerDelay; 
                const adjustedProgress1 = Math.max(0, Math.min(1, (progress1 - boxStartProgress) / boxAnimationDuration));

                box.style.opacity = adjustedProgress1;
                box.style.transform = `scaleY(${adjustedProgress1})`; // 從頂部向下縮放
            });

            // 進度條 1
            progressBar1Container.style.opacity = '1';
            progressBar1.style.width = `${progress1 * 100}%`;
            progressBar2Container.style.opacity = '0';

        }
        // --- 階段 2: 固定畫面，第二個進度條 ---
        else if (scrollTop >= textShrinkEndScroll && scrollTop < secondPhaseEndScroll) {
            const progress2 = Math.max(0, Math.min(1, (scrollTop - textShrinkEndScroll) / phase2ScrollDuration));

            // 影片和文字框保持最終狀態
            heroVideo.style.transform = `translate(-50%, -50%) scale(${targetVideoScale})`;
            heroVideo.style.top = `${videoMoveUpTargetPercentage}%`;
            if (videoDuration > 0 && heroVideo.readyState >= 2) {
                heroVideo.currentTime = videoDuration; // 影片停留在最後一幀
            }

            const targetContainerTranslateY = - (heroContentVisualHeight * (textBoxMoveUpTargetPercentageFromBottom / 100));
            textBoxesContainer.style.transform = `translateY(${targetContainerTranslateY}px)`;
            textBoxesContainer.style.opacity = '1';

            textBoxes.forEach(box => {
                box.style.opacity = '1';
                box.style.transform = `scaleY(1)`; // 保持完全伸展
            });

            // 進度條 2
            progressBar1Container.style.opacity = '0';
            progressBar2Container.style.opacity = '1';
            progressBar2.style.width = `${progress2 * 100}%`;
        }
        // --- 階段 3: 正常滾動，動畫結束 (進度條應已隱藏) ---
        else {
            progressBar1Container.style.opacity = '0';
            progressBar2Container.style.opacity = '0';
        }
        rafId = requestAnimationFrame(updateAnimation);
    }


    // --- 初始化和事件監聽 ---
    calculateDimensions(); // 首次計算尺寸
    rafId = requestAnimationFrame(updateAnimation);

    window.addEventListener('scroll', () => {
        if (!rafId) { // 如果沒有正在進行的動畫幀，則請求一個
            rafId = requestAnimationFrame(updateAnimation);
        }
    });
    window.addEventListener('resize', () => {
        cancelAnimationFrame(rafId); // 取消當前幀
        calculateDimensions(); // 視窗大小改變時重新計算
        rafId = requestAnimationFrame(updateAnimation); // 重新啟動動畫
    });
});