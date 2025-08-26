async function fetchNeoWs() {
  const listDiv = document.getElementById("asteroid-list");
  const detailDiv = document.getElementById("asteroid-detail");
  const loadingDiv = document.getElementById("neo-loading");
  const today = new Date().toISOString().split("T")[0];

  try {
    const res = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${apiKey}`
    );
    if (!res.ok) throw new Error("NeoWs 호출 실패");
    const data = await res.json();
    const asteroids = data.near_earth_objects[today];

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    listDiv.style.display = "grid";

    if (!asteroids || asteroids.length === 0) {
      listDiv.innerHTML = `
        <div class="no-data">
          <p>오늘 근지구 소행성이 없습니다.</p>
          <p>안전한 하루입니다!</p>
        </div>
      `;
      updateStats("neo", 0, 0);
      return;
    }

    // 위험 소행성 수 계산
    const hazardousCount = asteroids.filter(
      (asteroid) => asteroid.is_potentially_hazardous_asteroid
    ).length;

    // 통계 업데이트
    updateStats("neo", asteroids.length, hazardousCount);

    listDiv.innerHTML = "";
    asteroids.forEach((asteroid) => {
      const card = document.createElement("div");
      card.className = "asteroid-card";

      // 위험도에 따른 아이콘과 색상
      const isHazardous = asteroid.is_potentially_hazardous_asteroid;
      const hazardIcon = isHazardous ? "⚠" : "✓";
      const hazardClass = isHazardous ? "hazardous" : "safe";

      card.innerHTML = `
        <div class="asteroid-header ${hazardClass}">
          <span class="hazard-icon">${hazardIcon}</span>
          <span class="asteroid-name">${asteroid.name}</span>
        </div>
        <div class="asteroid-details">
          <p><strong>지름:</strong> ${asteroid.estimated_diameter.meters.estimated_diameter_min.toFixed(
            1
          )} - ${asteroid.estimated_diameter.meters.estimated_diameter_max.toFixed(
            1
          )} m</p>
          <p><strong>거리:</strong> ${parseFloat(
            asteroid.close_approach_data[0].miss_distance.kilometers
          ).toFixed(0)} km</p>
          <p><strong>속도:</strong> ${parseFloat(
            asteroid.close_approach_data[0].relative_velocity
              .kilometers_per_hour
          ).toFixed(0)} km/h</p>
        </div>
        <div class="asteroid-status">
          ${
            isHazardous
              ? '<span class="status-dangerous">위험 소행성</span>'
              : '<span class="status-safe">안전</span>'
          }
        </div>
      `;

      card.addEventListener("click", () => {
        showAsteroidDetail(asteroid, detailDiv);
        window.scrollTo({ top: detailDiv.offsetTop - 20, behavior: "smooth" });
      });

      listDiv.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    loadingDiv.style.display = "none";
    listDiv.style.display = "block";
    listDiv.innerHTML = `
      <div class="error-message">
        <p>근지구 소행성 데이터를 가져오는 중 오류가 발생했습니다.</p>
        <p>잠시 후 다시 시도해주세요.</p>
      </div>
    `;
  }
}

function showAsteroidDetail(asteroid, detailDiv) {
  const isHazardous = asteroid.is_potentially_hazardous_asteroid;
  const hazardClass = isHazardous ? "hazardous" : "safe";

  detailDiv.innerHTML = `
    <div class="asteroid-detail-content ${hazardClass}">
      <div class="detail-header">
        <h3>${asteroid.name}</h3>
        <span class="hazard-badge ${hazardClass}">
          ${isHazardous ? "⚠ 위험 소행성" : "✓ 안전"}
        </span>
      </div>
      
      <div class="detail-grid">
        <div class="detail-section">
          <h4>크기 정보</h4>
          <p><strong>최소 지름:</strong> ${asteroid.estimated_diameter.meters.estimated_diameter_min.toFixed(
            2
          )} m</p>
          <p><strong>최대 지름:</strong> ${asteroid.estimated_diameter.meters.estimated_diameter_max.toFixed(
            2
          )} m</p>
          <p><strong>평균 지름:</strong> ${(
            (asteroid.estimated_diameter.meters.estimated_diameter_min +
              asteroid.estimated_diameter.meters.estimated_diameter_max) /
            2
          ).toFixed(2)} m</p>
        </div>
        
        <div class="detail-section">
          <h4>접근 정보</h4>
          <p><strong>접근 날짜:</strong> ${
            asteroid.close_approach_data[0].close_approach_date
          }</p>
          <p><strong>지구까지 거리:</strong> ${parseFloat(
            asteroid.close_approach_data[0].miss_distance.kilometers
          ).toFixed(2)} km</p>
          <p><strong>상대 속도:</strong> ${parseFloat(
            asteroid.close_approach_data[0].relative_velocity
              .kilometers_per_hour
          ).toFixed(2)} km/h</p>
        </div>
        
        <div class="detail-section">
          <h4>궤도 정보</h4>
          <p><strong>궤도 본체:</strong> ${
            asteroid.close_approach_data[0].orbiting_body
          }</p>
          <p><strong>절대 등급:</strong> ${asteroid.absolute_magnitude_h}</p>
          <p><strong>NASA URL:</strong> <a href="${
            asteroid.nasa_jpl_url
          }" target="_blank">자세히 보기</a></p>
        </div>
      </div>
      
      ${
        isHazardous
          ? `
        <div class="warning-box">
          <h4>주의사항</h4>
          <p>이 소행성은 잠재적으로 위험할 수 있습니다. NASA에서 지속적으로 모니터링하고 있습니다.</p>
        </div>
      `
          : ""
      }
    </div>
  `;
}

// 통계 업데이트 함수
function updateStats(type, total, hazardous = 0) {
  if (type === "neo") {
    document.getElementById("total-asteroids").textContent = total;
    document.getElementById("hazardous-count").textContent = hazardous;
  }
}

fetchNeoWs();
