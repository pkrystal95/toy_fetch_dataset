// NEO (Near-Earth Objects) 데이터 가져오기
let neoData = null;

async function fetchNEO() {
  const loadingDiv = document.querySelector("#neo .loading-spinner");
  const contentDiv = document.getElementById("neo-content");

  try {
    const today = new Date();
    const startDate = today.toISOString().split("T")[0];
    const endDate = today.toISOString().split("T")[0];

    const res = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${startDate}&end_date=${endDate}&api_key=${apiKey}`
    );

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();
    neoData = data.near_earth_objects[startDate] || [];
    console.log("NEO data loaded:", neoData.length, "asteroids");

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    contentDiv.style.display = "block";

    // 소행성 표시
    displayNEO();

    // 통계 업데이트
    updateStats("neo", neoData.length);
  } catch (err) {
    console.error("NEO fetch error:", err);
    loadingDiv.style.display = "none";
    contentDiv.innerHTML = `
      <div class="error-message">
        <p>${
          currentLanguage === "ko"
            ? "소행성 데이터를 불러오는 중 오류가 발생했습니다."
            : "Error occurred while loading asteroid data."
        }</p>
        <p>${err.message}</p>
      </div>
    `;
  }
}

function displayNEO() {
  if (!neoData || neoData.length === 0) {
    document.getElementById("neo-content").innerHTML = `
      <div class="no-data-message">
        <p>${
          currentLanguage === "ko"
            ? "오늘 지구 근처를 지나가는 소행성이 없습니다."
            : "No asteroids are passing near Earth today."
        }</p>
      </div>
    `;
    return;
  }

  const contentDiv = document.getElementById("neo-content");
  const hazardousCount = neoData.filter(
    (asteroid) => asteroid.is_potentially_hazardous_asteroid
  ).length;

  contentDiv.innerHTML = `
    <div class="asteroid-summary">
      <p><strong>${
        currentLanguage === "ko"
          ? `총 ${neoData.length}개의 소행성이 오늘 지구 근처를 지나갑니다.`
          : `Total ${neoData.length} asteroids are passing near Earth today.`
      }</strong></p>
      <p>${
        currentLanguage === "ko"
          ? `이 중 ${hazardousCount}개가 잠재적으로 위험한 소행성입니다.`
          : `Of these, ${hazardousCount} are potentially hazardous asteroids.`
      }</p>
    </div>
    
    <div class="asteroid-grid">
      ${neoData
        .map((asteroid, index) => createAsteroidCard(asteroid, index))
        .join("")}
    </div>
  `;
}

function createAsteroidCard(asteroid, index) {
  const isHazardous = asteroid.is_potentially_hazardous_asteroid;
  const hazardClass = isHazardous ? "hazardous" : "safe";
  const hazardStatus = isHazardous
    ? currentLanguage === "ko"
      ? "위험"
      : "Dangerous"
    : currentLanguage === "ko"
    ? "안전"
    : "Safe";
  const hazardIcon = isHazardous ? "⚠" : "✓";

  const closeApproach = asteroid.close_approach_data[0];
  const missDistance = parseFloat(closeApproach.miss_distance.kilometers);
  const missDistanceFormatted =
    missDistance > 1000000
      ? `${(missDistance / 1000000).toFixed(2)}M km`
      : missDistance > 1000
      ? `${(missDistance / 1000).toFixed(2)}K km`
      : `${missDistance.toFixed(2)} km`;

  return `
    <div class="asteroid-card ${hazardClass}" onclick="showAsteroidDetail(${index})">
      <div class="asteroid-header">
        <h4 class="asteroid-name">${asteroid.name}</h4>
        <span class="hazard-status ${hazardClass}">${hazardIcon} ${hazardStatus}</span>
      </div>
      
      <div class="asteroid-details">
        <div class="detail-item">
          <span class="detail-label">${
            currentLanguage === "ko" ? "최근접 거리:" : "Closest Distance:"
          }</span>
          <span class="detail-value">${missDistanceFormatted}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">${
            currentLanguage === "ko" ? "최근접 시간:" : "Closest Time:"
          }</span>
          <span class="detail-value">${formatDateTime(
            closeApproach.close_approach_date_full
          )}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">${
            currentLanguage === "ko" ? "상대 속도:" : "Relative Velocity:"
          }</span>
          <span class="detail-value">${parseFloat(
            closeApproach.relative_velocity.kilometers_per_hour
          ).toFixed(2)} km/h</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">${
            currentLanguage === "ko" ? "크기:" : "Size:"
          }</span>
          <span class="detail-value">${asteroid.estimated_diameter.kilometers.estimated_diameter_min.toFixed(
            3
          )} - ${asteroid.estimated_diameter.kilometers.estimated_diameter_max.toFixed(
    3
  )} km</span>
        </div>
      </div>
    </div>
  `;
}

function showAsteroidDetail(index) {
  if (!neoData || !neoData[index]) return;

  const asteroid = neoData[index];
  const detailDiv = document.getElementById("neo-detail");
  const isHazardous = asteroid.is_potentially_hazardous_asteroid;
  const hazardClass = isHazardous ? "hazardous" : "safe";

  const closeApproach = asteroid.close_approach_data[0];
  const missDistance = parseFloat(closeApproach.miss_distance.kilometers);
  const missDistanceFormatted =
    missDistance > 1000000
      ? `${(missDistance / 1000000).toFixed(2)}M km`
      : missDistance > 1000
      ? `${(missDistance / 1000).toFixed(2)}K km`
      : `${missDistance.toFixed(2)} km`;

  const warningBox = isHazardous
    ? `
    <div class="warning-box">
      <h4>⚠️ ${
        currentLanguage === "ko"
          ? "주의: 잠재적으로 위험한 소행성"
          : "Warning: Potentially Hazardous Asteroid"
      }</h4>
      <p>${
        currentLanguage === "ko"
          ? "이 소행성은 지구와 충돌할 가능성이 있어 지속적인 모니터링이 필요합니다."
          : "This asteroid has the potential to collide with Earth and requires continuous monitoring."
      }</p>
    </div>
  `
    : "";

  detailDiv.innerHTML = `
    <div class="detail-content ${hazardClass}">
      ${warningBox}
      
      <h3>${asteroid.name}</h3>
      
      <div class="detail-grid">
        <div class="detail-section">
          <h4>${
            currentLanguage === "ko" ? "기본 정보" : "Basic Information"
          }</h4>
          <p><strong>ID:</strong> ${asteroid.id}</p>
          <p><strong>NASA JPL URL:</strong> <a href="${
            asteroid.nasa_jpl_url
          }" target="_blank">${
    currentLanguage === "ko" ? "링크" : "Link"
  }</a></p>
          <p><strong>${
            currentLanguage === "ko" ? "절대 등급" : "Absolute Magnitude"
          }:</strong> ${asteroid.absolute_magnitude_h}</p>
        </div>
        
        <div class="detail-section">
          <h4>${
            currentLanguage === "ko" ? "크기 정보" : "Size Information"
          }</h4>
          <p><strong>${
            currentLanguage === "ko" ? "최소 지름" : "Minimum Diameter"
          }:</strong> ${asteroid.estimated_diameter.kilometers.estimated_diameter_min.toFixed(
    3
  )} km</p>
          <p><strong>${
            currentLanguage === "ko" ? "최대 지름" : "Maximum Diameter"
          }:</strong> ${asteroid.estimated_diameter.kilometers.estimated_diameter_max.toFixed(
    3
  )} km</p>
          <p><strong>${
            currentLanguage === "ko" ? "평균 지름" : "Average Diameter"
          }:</strong> ${(
    (asteroid.estimated_diameter.kilometers.estimated_diameter_min +
      asteroid.estimated_diameter.kilometers.estimated_diameter_max) /
    2
  ).toFixed(3)} km</p>
        </div>
        
        <div class="detail-section">
          <h4>${
            currentLanguage === "ko" ? "근접 정보" : "Approach Information"
          }</h4>
          <p><strong>${
            currentLanguage === "ko" ? "최근접 날짜" : "Closest Date"
          }:</strong> ${closeApproach.close_approach_date}</p>
          <p><strong>${
            currentLanguage === "ko" ? "최근접 시간" : "Closest Time"
          }:</strong> ${closeApproach.close_approach_date_full}</p>
          <p><strong>${
            currentLanguage === "ko" ? "최근접 거리" : "Closest Distance"
          }:</strong> ${missDistanceFormatted}</p>
          <p><strong>${
            currentLanguage === "ko" ? "상대 속도" : "Relative Velocity"
          }:</strong> ${parseFloat(
    closeApproach.relative_velocity.kilometers_per_hour
  ).toFixed(2)} km/h</p>
        </div>
        
        <div class="detail-section">
          <h4>${
            currentLanguage === "ko" ? "궤도 정보" : "Orbit Information"
          }</h4>
          <p><strong>${
            currentLanguage === "ko" ? "궤도 본체" : "Orbiting Body"
          }:</strong> ${closeApproach.orbiting_body}</p>
          <p><strong>${
            currentLanguage === "ko" ? "궤도 불확실성" : "Orbit Determination"
          }:</strong> ${closeApproach.orbit_determination_date}</p>
        </div>
      </div>
      
      <div class="detail-actions">
        <button class="nav-btn" onclick="document.getElementById('neo-detail').innerHTML = ''">
          ${currentLanguage === "ko" ? "상세 정보 닫기" : "Close Details"}
        </button>
      </div>
    </div>
  `;

  // 상세 정보로 스크롤
  detailDiv.scrollIntoView({ behavior: "smooth" });
}

// 날짜/시간 포맷팅
function formatDateTime(dateTimeString) {
  const date = new Date(dateTimeString);
  return date.toLocaleString(currentLanguage === "ko" ? "ko-KR" : "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// 통계 업데이트
function updateStats(type, count) {
  const countElement = document.getElementById(`${type}-count`);
  if (countElement) {
    countElement.textContent = count;
  }
}

// 전역 함수로 노출 (언어 전환 시 호출)
window.displayNEO = displayNEO;

// 초기 실행
document.addEventListener("DOMContentLoaded", () => {
  fetchNEO();
});
