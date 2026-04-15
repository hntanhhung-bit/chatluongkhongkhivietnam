// 1. CÁC HÀM TIỆN ÍCH
function getAqiInfo(aqi) {
    if (aqi <= 50) return { color: '#009966', text: 'Tốt' };
    if (aqi <= 100) return { color: '#ffde33', text: 'Trung bình', fontColor: '#333' };
    if (aqi <= 150) return { color: '#ff9933', text: 'Kém (Nhạy cảm)' };
    if (aqi <= 200) return { color: '#cc0033', text: 'Xấu' };
    if (aqi <= 300) return { color: '#660099', text: 'Rất xấu' };
    return { color: '#7e0023', text: 'Nguy hại' };
}

// ==========================================
// 2. KHỞI TẠO BẢN ĐỒ VÀ KHÓA KHUNG NHÌN TẠI VIỆT NAM
// ==========================================
// Xác định tọa độ hình chữ nhật bao quanh Việt Nam [Đông Bắc, Tây Nam]
const vietnamBounds = [
    [8.18, 102.14], // Điểm Tây Nam (Khu vực Cà Mau / Phú Quốc)
    [23.39, 109.46] // Điểm Đông Bắc (Khu vực Hà Giang / Biển Đông)
];

const map = L.map('map', {
    center: [16.0470, 108.2062], // Đặt tâm bản đồ ở miền Trung (Đà Nẵng)
    zoom: 6,                     // Mức zoom vừa đủ nhìn toàn cảnh Việt Nam
    minZoom: 5,                  // Khóa không cho thu nhỏ quá mức (nhìn thấy cả thế giới)
    maxBounds: vietnamBounds,    // Bắt buộc bản đồ nằm trong ranh giới Việt Nam
    maxBoundsViscosity: 1.0      // Độ cứng của ranh giới (1.0 là không thể kéo tuột ra ngoài được)
});

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
}).addTo(map);

const stationsLayer = L.layerGroup().addTo(map);

// 3. HÀM CẬP NHẬT BẢNG THÔNG TIN BÊN TRÁI
function updateUICard(data) {
    const aqi = data.aqi;
    const aqiInfo = getAqiInfo(aqi);

    document.getElementById('city-name').innerText = data.city.name;
    document.getElementById('aqi-value').innerText = aqi;
    document.getElementById('aqi-status').innerText = aqiInfo.text;
    
    document.getElementById('temp').innerText = (data.iaqi && data.iaqi.t) ? data.iaqi.t.v : '--';
    document.getElementById('humidity').innerText = (data.iaqi && data.iaqi.h) ? data.iaqi.h.v : '--';
    document.getElementById('wind').innerText = (data.iaqi && data.iaqi.w) ? data.iaqi.w.v : '--';
    document.getElementById('dominant').innerText = data.dominentpol ? data.dominentpol.toUpperCase() : '--';
    document.getElementById('update-time').innerText = "Cập nhật: " + data.time.s;

    const aqiValElement = document.getElementById('aqi-value');
    aqiValElement.style.backgroundColor = aqiInfo.color;
    aqiValElement.style.color = aqiInfo.fontColor ? aqiInfo.fontColor : '#fff';
}

// ==========================================
// 4. LOGIC LẤY DỮ LIỆU & BỘ LỌC
// ==========================================
const WAQI_TOKEN = 'a312b59d1f09f9487eedc5111ffd390abe9f881f'; 

let currentMinAQI = 0;
let currentMaxAQI = 5000;

// Lắng nghe sự kiện click nút bộ lọc màu
const filterButtons = document.querySelectorAll('.filter-btn');
filterButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        filterButtons.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        currentMinAQI = parseInt(this.getAttribute('data-min'));
        currentMaxAQI = parseInt(this.getAttribute('data-max'));

        loadStationsInView();
    });
});

// Hàm lấy và lọc trạm
function loadStationsInView() {
    const bounds = map.getBounds();
    const latlng = `${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()}`;
    
    const apiUrl = `https://api.waqi.info/map/bounds/?token=${WAQI_TOKEN}&latlng=${latlng}`;

    fetch(apiUrl)
        .then(response => response.json())
        .then(res => {
            if (res.status === 'ok') {
                stationsLayer.clearLayers(); 

                res.data.forEach(station => {
                    // 1. BẢO VỆ LỚP 2: Lọc bỏ các trạm của Trung Quốc, Lào, Campuchia bị lẹm vào khung hình
                    // API của WAQI thường để tên trạm có đuôi ", Vietnam"
                    if (!station.station.name.toLowerCase().includes('vietnam')) {
                        return; 
                    }

                    const aqi = parseInt(station.aqi);
                    if (isNaN(aqi)) return; 

                    // 2. Lọc theo màu AQI người dùng chọn
                    if (aqi < currentMinAQI || aqi > currentMaxAQI) {
                        return; 
                    }

                    const aqiInfo = getAqiInfo(aqi);
                    const marker = L.circleMarker([station.lat, station.lon], {
                        radius: 10,
                        fillColor: aqiInfo.color,
                        color: "#fff",
                        weight: 2,
                        opacity: 1,
                        fillOpacity: 0.9
                    }).addTo(stationsLayer);

                    marker.bindTooltip(`<b>${station.station.name}</b><br>AQI: ${aqi}`);

                    marker.on('click', function() {
                        document.getElementById('aqi-status').innerText = "Đang tải dữ liệu...";
                        getStationDetail(station.uid);
                    });
                });
            }
        });
}

function getStationDetail(uid) {
    const detailUrl = `https://api.waqi.info/feed/@${uid}/?token=${WAQI_TOKEN}`;
    fetch(detailUrl)
        .then(res => res.json())
        .then(res => {
            if (res.status === 'ok') {
                updateUICard(res.data);
            }
        });
}

map.on('moveend', loadStationsInView);
loadStationsInView();
// Vẫn tự động load chi tiết trạm Hà Nội làm mặc định
getStationDetail(13026);