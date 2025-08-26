// EPIC (Earth Polychromatic Imaging Camera) 데이터 가져오기
let epicData = null;
let currentImageIndex = 0;

async function fetchEPIC() {
  const loadingDiv = document.querySelector("#epic .loading-spinner");
  const contentDiv = document.getElementById("epic-content");

  try {
    // EPIC API 엔드포인트 수정 - 'imgaes' -> 'images'
    const res = await fetch(
      `https://api.nasa.gov/EPIC/api/natural/images?api_key=${apiKey}`
    );

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    epicData = await res.json();
    console.log("EPIC data loaded:", epicData.length, "images");

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    contentDiv.style.display = "block";

    // EPIC 이미지 표시
    displayEPIC();

    // 통계 업데이트
    updateStats("epic", epicData.length);
  } catch (err) {
    console.error("EPIC fetch error:", err);
    loadingDiv.style.display = "none";
    contentDiv.innerHTML = `
      <div class="error-message">
        <p>${
          currentLanguage === "ko"
            ? "EPIC 이미지 데이터를 불러오는 중 오류가 발생했습니다."
            : "Error occurred while loading EPIC image data."
        }</p>
        <p>${err.message}</p>
      </div>
    `;
  }
}

function displayEPIC() {
  if (!epicData || epicData.length === 0) {
    document.getElementById("epic-images").innerHTML = `
      <div class="no-data-message">
        <p>${
          currentLanguage === "ko"
            ? "EPIC 이미지를 불러올 수 없습니다."
            : "Unable to load EPIC images."
        }</p>
      </div>
    `;
    return;
  }

  const imagesDiv = document.getElementById("epic-images");

  imagesDiv.innerHTML = epicData
    .map((image, index) => createImageCard(image, index))
    .join("");

  // 첫 번째 이미지 상세 정보 표시
  if (epicData.length > 0) {
    showDetail(0);
  }
}

function createImageCard(image, index) {
  const date = new Date(image.date);
  const formattedDate = date.toLocaleDateString(
    currentLanguage === "ko" ? "ko-KR" : "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  // EPIC 이미지 URL 생성 - 올바른 형식으로 수정
  const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date.getFullYear()}/${String(
    date.getMonth() + 1
  ).padStart(2, "0")}/${String(date.getDate()).padStart(2, "0")}/png/${
    image.image
  }.png`;

  return `
    <div class="image-card" onclick="showDetail(${index})">
      <div class="image-card-image">
        <img src="${imageUrl}" alt="${
    image.caption
  }" loading="lazy" onerror="this.style.display='none'; console.error('EPIC image failed to load:', imageUrl);">
      </div>
      <div class="epic-card-info">
        <h4>${image.caption}</h4>
        <p class="epic-date">${formattedDate}</p>
        <p class="epic-coordinates">${
          currentLanguage === "ko" ? "위도:" : "Lat:"
        } ${image.centroid_coordinates.lat.toFixed(2)}°, ${
    currentLanguage === "ko" ? "경도:" : "Lon:"
  } ${image.centroid_coordinates.lon.toFixed(2)}°</p>
      </div>
    </div>
  `;
}

function showDetail(index) {
  if (!epicData || !epicData[index]) return;

  currentImageIndex = index;
  const image = epicData[index];
  const detailDiv = document.getElementById("epic-detail");
  const date = new Date(image.date);

  // EPIC 이미지 URL 생성 - 올바른 형식으로 수정
  const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date.getFullYear()}/${String(
    date.getMonth() + 1
  ).padStart(2, "0")}/${String(date.getDate()).padStart(2, "0")}/png/${
    image.image
  }.png`;

  detailDiv.innerHTML = `
    <img src="${imageUrl}" alt="${
    image.caption
  }" class="epic-detail-image" onerror="this.style.display='none'; console.error('EPIC detail image failed to load:', imageUrl);">
    
    <h3>${image.caption}</h3>
    
    <div class="meta-grid">
      <div class="meta-item">
        <span class="meta-label">${
          currentLanguage === "ko" ? "날짜" : "Date"
        }</span>
        <div class="meta-value">${date.toLocaleDateString(
          currentLanguage === "ko" ? "ko-KR" : "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "long",
          }
        )}</div>
      </div>
      
      <div class="meta-item">
        <span class="meta-label">${
          currentLanguage === "ko" ? "시간" : "Time"
        }</span>
        <div class="meta-value">${date.toLocaleTimeString(
          currentLanguage === "ko" ? "ko-KR" : "en-US",
          {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }
        )}</div>
      </div>
      
      <div class="meta-item">
        <span class="meta-label">${
          currentLanguage === "ko" ? "위도" : "Latitude"
        }</span>
        <div class="meta-value">${image.centroid_coordinates.lat.toFixed(
          4
        )}°</div>
      </div>
      
      <div class="meta-item">
        <span class="meta-label">${
          currentLanguage === "ko" ? "경도" : "Longitude"
        }</span>
        <div class="meta-value">${image.centroid_coordinates.lon.toFixed(
          4
        )}°</div>
      </div>
      
      <div class="meta-item">
        <span class="meta-label">${
          currentLanguage === "ko" ? "DSCOVR 거리" : "DSCOVR Distance"
        }</span>
        <div class="meta-value">${image.dscovr_j2000_position.x.toFixed(
          2
        )}, ${image.dscovr_j2000_position.y.toFixed(
    2
  )}, ${image.dscovr_j2000_position.z.toFixed(2)} km</div>
      </div>
      
      <div class="meta-item">
        <span class="meta-label">${
          currentLanguage === "ko" ? "달 거리" : "Lunar Distance"
        }</span>
        <div class="meta-value">${image.lunar_j2000_position.x.toFixed(
          2
        )}, ${image.lunar_j2000_position.y.toFixed(
    2
  )}, ${image.lunar_j2000_position.z.toFixed(2)} km</div>
      </div>
      
      <div class="meta-item">
        <span class="meta-label">${
          currentLanguage === "ko" ? "태양 거리" : "Sun Distance"
        }</span>
        <div class="meta-value">${image.sun_j2000_position.x.toFixed(
          2
        )}, ${image.sun_j2000_position.y.toFixed(
    2
  )}, ${image.sun_j2000_position.z.toFixed(2)} km</div>
      </div>
    </div>
    
    <div class="navigation-buttons">
      <button class="nav-btn prev-btn" onclick="navigateImage(-1)" ${
        currentImageIndex === 0 ? "disabled" : ""
      }>
        ${currentLanguage === "ko" ? "이전" : "Previous"}
      </button>
      
      <span class="image-counter">
        ${currentImageIndex + 1} / ${epicData.length}
      </span>
      
      <button class="nav-btn next-btn" onclick="navigateImage(1)" ${
        currentImageIndex === epicData.length - 1 ? "disabled" : ""
      }>
        ${currentLanguage === "ko" ? "다음" : "Next"}
      </button>
    </div>
  `;

  detailDiv.style.display = "block";
  updateNavigationButtons();
}

function navigateImage(direction) {
  const newIndex = currentImageIndex + direction;

  if (newIndex >= 0 && newIndex < epicData.length) {
    showDetail(newIndex);
  }
}

function updateNavigationButtons() {
  const prevBtn = document.querySelector(".prev-btn");
  const nextBtn = document.querySelector(".next-btn");

  if (prevBtn) {
    prevBtn.disabled = currentImageIndex === 0;
  }

  if (nextBtn) {
    nextBtn.disabled = currentImageIndex === epicData.length - 1;
  }
}

// 통계 업데이트
function updateStats(type, count) {
  const countElement = document.getElementById(`${type}-count`);
  if (countElement) {
    countElement.textContent = count;
  }
}

// 전역 함수로 노출 (언어 전환 시 호출)
window.displayEPIC = displayEPIC;

// 초기 실행
document.addEventListener("DOMContentLoaded", () => {
  fetchEPIC();
});
