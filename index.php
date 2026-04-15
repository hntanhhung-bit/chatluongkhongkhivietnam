<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GreenMap - Bản Đồ Chất Lượng Không Khí</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <div id="app-container">
        <div id="map"></div>

        <div id="aqi-card" class="card">
            <h2 id="city-name">Đang tải...</h2>
            <div class="aqi-container">
                <div id="aqi-value">--</div>
                <div id="aqi-status">Chờ dữ liệu</div>
            </div>
            <div class="weather-info">
                <p>🌡️ Nhiệt độ: <span id="temp">--</span>°C</p>
                <p>💧 Độ ẩm: <span id="humidity">--</span>%</p>
                <p>💨 Gió: <span id="wind">--</span> m/s</p>
            </div>
            <p class="dominent-pol">Chất gây ô nhiễm chính: <strong id="dominant">--</strong></p>
            <small id="update-time">Cập nhật: --</small>
            
        </div>

       <div id="aqi-legend-filter" class="card">
            <p style="margin-bottom: 8px; font-weight: 600; font-size: 13px; color: #555;">Chất lượng không khí AQI :</p>
            <div class="legend-buttons">
                <button class="filter-btn active" data-min="0" data-max="5000">Tất cả</button>
                <button class="filter-btn" data-min="0" data-max="50" style="background-color: #009966; color: white;">Tốt</button>
                <button class="filter-btn" data-min="51" data-max="100" style="background-color: #ffde33; color: black;">Trung Bình</button>
                <button class="filter-btn" data-min="101" data-max="150" style="background-color: #ff9933; color: black;">Kém</button>
                <button class="filter-btn" data-min="151" data-max="200" style="background-color: #cc0033; color: white;">Xấu</button>
                <button class="filter-btn" data-min="201" data-max="300" style="background-color: #660099; color: white;">Rất Xấu</button>
                <button class="filter-btn" data-min="301" data-max="5000" style="background-color: #7e0023; color: white;">Nguy Hại</button>
            </div>
        </div>
    </div> <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script src="script.js"></script>
</body>
</html>