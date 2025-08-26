const imageListDiv = document.getElementById("image-list");
const mainImg = document.getElementById("main-img");
const imgInfo = document.getElementById("img-info");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const loadingDiv = document.getElementById("epic-loading");

let epicData = [];
let currentIndex = 0;

// EPIC API fetch
async function fetchEPIC() {
  try {
    const res = await fetch(
      `https://api.nasa.gov/EPIC/api/natural?api_key=${apiKey}`
    );

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    epicData = await res.json();
    console.log("EPIC data loaded:", epicData.length, "images");

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    imageListDiv.style.display = "grid";

    if (!epicData || epicData.length === 0) {
      imageListDiv.innerHTML = `
        <div class="no-data">
          <p>EPIC 이미지를 불러올 수 없습니다.</p>
          <p>잠시 후 다시 시도해주세요.</p>
        </div>
      `;
      return;
    }

    // 최신 12장만 렌더링
    const recentImages = epicData.slice(0, 12);
    imageListDiv.innerHTML = recentImages
      .map((item, i) => {
        const date = item.date.split(" ")[0].replace(/-/g, "/"); // YYYY/MM/DD
        const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${item.image}.png`;

        return `
          <div class="image-card" onclick="showDetail(${i})">
            <img src="${imageUrl}" alt="${
          item.identifier
        }" loading="lazy" onerror="this.style.display='none'">
            <div class="epic-card-info">
              <h4>${item.identifier}</h4>
              <p class="epic-date">${formatDate(item.date)}</p>
              <p class="epic-coordinates">위도: ${item.centroid_coordinates.lat.toFixed(
                2
              )}°, 경도: ${item.centroid_coordinates.lon.toFixed(2)}°</p>
            </div>
          </div>
        `;
      })
      .join("");

    // 첫 이미지 상세보기
    if (epicData.length > 0) {
      showDetail(0);
    }

    // 통계 업데이트
    updateStats("epic", Math.min(epicData.length, 12));
  } catch (err) {
    console.error("EPIC fetch error:", err);
    loadingDiv.style.display = "none";
    imageListDiv.style.display = "block";
    imageListDiv.innerHTML = `
      <div class="error-message">
        <p>EPIC 데이터를 가져오는 중 오류가 발생했습니다.</p>
        <p>오류: ${err.message}</p>
        <p>잠시 후 다시 시도해주세요.</p>
      </div>
    `;
  }
}

// 날짜 포맷팅 함수
function formatDate(dateString) {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return dateString;
  }
}

// 상세보기
function showDetail(index) {
  if (!epicData || epicData.length === 0) return;

  currentIndex = index;
  const item = epicData[index];
  const date = item.date.split(" ")[0].replace(/-/g, "/");
  const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${item.image}.png`;

  mainImg.src = imageUrl;
  mainImg.alt = item.identifier;

  imgInfo.innerHTML = `
    <div class="epic-detail-info">
      <h2>${item.identifier}</h2>
      <div class="epic-meta">
        <div class="meta-item">
          <span class="meta-label">촬영일시</span>
          <span class="meta-value">${formatDate(item.date)}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">중심 좌표</span>
          <span class="meta-value">위도 ${item.centroid_coordinates.lat.toFixed(
            4
          )}°, 경도 ${item.centroid_coordinates.lon.toFixed(4)}°</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">위성</span>
          <span class="meta-value">DSCOVR (Deep Space Climate Observatory)</span>
        </div>
      </div>
      ${
        item.caption
          ? `<p class="epic-caption"><strong>설명:</strong> ${item.caption}</p>`
          : ""
      }
      <div class="epic-actions">
        <a href="${imageUrl}" target="_blank" class="epic-action-btn">원본 이미지 보기</a>
        <a href="https://epic.gsfc.nasa.gov/" target="_blank" class="epic-action-btn">EPIC 공식 사이트</a>
      </div>
    </div>
  `;

  // 네비게이션 버튼 상태 업데이트
  updateNavigationButtons();
}

// 네비게이션 버튼 상태 업데이트
function updateNavigationButtons() {
  if (!epicData || epicData.length === 0) return;

  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === epicData.length - 1;

  prevBtn.style.opacity = currentIndex === 0 ? "0.5" : "1";
  nextBtn.style.opacity = currentIndex === epicData.length - 1 ? "0.5" : "1";
}

// 버튼 이벤트
prevBtn.addEventListener("click", () => {
  if (currentIndex > 0) showDetail(currentIndex - 1);
});

nextBtn.addEventListener("click", () => {
  if (currentIndex < epicData.length - 1) showDetail(currentIndex + 1);
});

// 키보드 네비게이션
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" && currentIndex > 0) {
    showDetail(currentIndex - 1);
  } else if (e.key === "ArrowRight" && currentIndex < epicData.length - 1) {
    showDetail(currentIndex + 1);
  }
});

// 통계 업데이트 함수
function updateStats(type, count) {
  if (type === "epic") {
    const epicCountElement = document.getElementById("epic-count");
    if (epicCountElement) {
      epicCountElement.textContent = count;
    }
  }
}

// 전역 함수로 노출
window.showDetail = showDetail;

// 초기 실행
document.addEventListener("DOMContentLoaded", () => {
  fetchEPIC();
});
