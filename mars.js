const marsDiv = document.getElementById("mars-weather");
const loadingDiv = document.getElementById("mars-loading");

async function fetchMarsWeather() {
  try {
    const res = await fetch(
      `https://api.nasa.gov/insight_weather/?api_key=${apiKey}&feedtype=json&ver=1.0`
    );
    const data = await res.json();
    const solKeys = data.sol_keys;

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    marsDiv.style.display = "grid";

    if (!solKeys || solKeys.length === 0) {
      marsDiv.innerHTML = `
        <div class="no-data">
          <p>화성 날씨 데이터를 불러올 수 없습니다.</p>
          <p>InSight 착륙선의 상태를 확인해주세요.</p>
        </div>
      `;
      return;
    }

    // 최신 7일 데이터만 표시
    const recentSols = solKeys.slice(-7);

    marsDiv.innerHTML = recentSols
      .map((sol) => {
        const s = data[sol];
        const temp = s.AT?.av ?? "N/A";
        const tempMin = s.AT?.mn ?? "N/A";
        const tempMax = s.AT?.mx ?? "N/A";
        const windSpeed = s.HWS?.av ?? "N/A";
        const pressure = s.PRE?.av ?? "N/A";
        const windDirection = s.WD?.most_common?.compass_point ?? "N/A";

        // 온도에 따른 색상 클래스
        let tempClass = "temp-normal";
        if (temp !== "N/A") {
          if (temp < -50) tempClass = "temp-cold";
          else if (temp > 0) tempClass = "temp-warm";
        }

        return `
          <div class="mars-sol-card">
            <div class="sol-header">
              <h3>Sol ${sol}</h3>
              <span class="sol-date">${getSolDate(sol)}</span>
            </div>
            
            <div class="weather-grid">
              <div class="weather-item temperature ${tempClass}">
                <span class="weather-icon">온도</span>
                <div class="weather-data">
                  <span class="weather-label">평균 온도</span>
                  <span class="weather-value">${temp}°C</span>
                  <span class="weather-range">${tempMin}°C ~ ${tempMax}°C</span>
                </div>
              </div>
              
              <div class="weather-item wind">
                <span class="weather-icon">풍속</span>
                <div class="weather-data">
                  <span class="weather-label">풍속</span>
                  <span class="weather-value">${windSpeed} m/s</span>
                  <span class="weather-direction">${windDirection}</span>
                </div>
              </div>
              
              <div class="weather-item pressure">
                <span class="weather-icon">기압</span>
                <div class="weather-data">
                  <span class="weather-label">기압</span>
                  <span class="weather-value">${pressure} Pa</span>
                  <span class="weather-unit">Pascal</span>
                </div>
              </div>
            </div>
            
            <div class="sol-footer">
              <span class="mission-info">InSight Mission</span>
              <span class="data-quality">${getDataQuality(s)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  } catch (e) {
    console.error(e);
    loadingDiv.style.display = "none";
    marsDiv.style.display = "block";
    marsDiv.innerHTML = `
      <div class="error-message">
        <p>화성 날씨 데이터를 불러오는 중 오류가 발생했습니다.</p>
        <p>잠시 후 다시 시도해주세요.</p>
      </div>
    `;
  }
}

// Sol을 지구 날짜로 변환 (대략적인 계산)
function getSolDate(sol) {
  // InSight 착륙일: 2018년 11월 26일
  const landingDate = new Date("2018-11-26");
  const earthDays = sol * 1.027; // 화성일은 지구일보다 약 2.7% 길다
  const earthDate = new Date(
    landingDate.getTime() + earthDays * 24 * 60 * 60 * 1000
  );

  return earthDate.toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
  });
}

// 데이터 품질 평가
function getDataQuality(solData) {
  const hasTemp = solData.AT?.av !== undefined;
  const hasWind = solData.HWS?.av !== undefined;
  const hasPressure = solData.PRE?.av !== undefined;

  const dataCount = [hasTemp, hasWind, hasPressure].filter(Boolean).length;

  if (dataCount === 3) return "완전한 데이터";
  if (dataCount === 2) return "부분적 데이터";
  if (dataCount === 1) return "제한적 데이터";
  return "데이터 없음";
}

fetchMarsWeather();
