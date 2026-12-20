// 獲取HTML元素
const clockElement = document.getElementById('clock');
const dateWeekElement = document.getElementById('date-week');
const weatherIconElement = document.getElementById('weather-icon');
const temperatureElement = document.getElementById('temperature');
const humidityElement = document.getElementById('humidity');
const warningMessageElement = document.getElementById('warningMessage');

// 更新時間的函數
function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是從0開始的
    const day = String(now.getDate()).padStart(2, '0');
    
    const weekDays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    const week = weekDays[now.getDay()];

    clockElement.textContent = `${hours}:${minutes}:${seconds}`;
    dateWeekElement.textContent = `${year}年${month}月${day}日 ${week}`;
}

// 獲取天氣數據的函數
async function fetchWeather() {
    // 香港天文台的本港地區天氣報告API [6, 16]
    const url = 'https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=tc';
    
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('網絡響應錯誤');
        }
        const data = await response.json();
        
        // 更新天氣圖標 [3]
        const iconCode = data.icon[0];
        if (iconCode) {
            weatherIconElement.src = `https://www.hko.gov.hk/images/wxicon/pic${iconCode}.png`;
        }

        // 更新溫度和濕度數據 [3]
        const temp = data.temperature.data.find(item => item.place === '香港天文台');
        const humi = data.humidity.data[0];

        if (temp) {
            temperatureElement.textContent = `溫度: ${temp.value}°C`;
        } else {
            temperatureElement.textContent = '溫度: 暫無數據';
        }
        
        if (humi) {
            humidityElement.textContent = `濕度: ${humi.value}%`;
        } else {
            humidityElement.textContent = '濕度: 暫無數據';
        }
        
        // 更新警告信息
        warningMessageElement.textContent = '';
        if (data.warningMessage && data.warningMessage.length > 0) {
            data.warningMessage.forEach(warning => {
                const warningItem = document.createElement('div');
                warningItem.textContent = `警告: ${warning}`;
                warningMessageElement.appendChild(warningItem);
            });
        } else {
            warningMessageElement.textContent = '當前沒有天氣警告';
        }
    } catch (error) {
        console.error('無法獲取天氣數據:', error);
        temperatureElement.textContent = '無法加載天氣';
        humidityElement.textContent = '';
        warningMessageElement.textContent = '無法加載天氣警告';
    }
}
// 點擊刷新按鈕時的處理函數
function refreshData() {
    updateTime(); // 立即更新時間
    fetchWeather(); // 立即更新天氣
}

// 頁面加載時立即執行一次，然後設定定時器
updateTime();
fetchWeather();

// 每秒更新一次時間
setInterval(updateTime, 1000);

// 每10分鐘（600000毫秒）更新一次天氣
setInterval(fetchWeather, 600000);