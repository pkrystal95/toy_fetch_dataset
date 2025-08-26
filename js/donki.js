// DONKI (Space Weather Database Of Notifications, Knowledge, Information) 데이터 가져오기 (간단 목록)
let donkiData = null;
let donkiShowCount = {}; // 각 타입별로 몇 개 보여줄지 저장

// 이벤트 중복 제거 함수 (동일 이벤트 1번만 표시)
function deduplicateEvents(events, type) {
  // SEP 등 중복이 심한 타입은 beginTime+title+desc 기준으로, 나머지는 ID 기준
  const seen = new Set();
  const unique = [];
  for (const event of events) {
    let key = "";
    switch (type) {
      case "CME":
        key = event.activityID || event.beginTime || JSON.stringify(event);
        break;
      case "FLR":
        key = event.flrID || event.beginTime || JSON.stringify(event);
        break;
      case "GST":
        key = event.gstID || event.beginTime || JSON.stringify(event);
        break;
      default:
        // SEP 등은 beginTime+title+desc로 묶기
        const date = event.beginTime || "";
        const title = event.activityID || event.flrID || event.gstID || "";
        const desc = event.note || event.description || "";
        key = `${date}|${title}|${desc}`;
    }
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(event);
    }
  }
  return unique;
}

async function fetchDONKI() {
  const loadingDiv = document.querySelector("#donki .loading-spinner");
  const contentDiv = document.getElementById("donki-content");

  try {
    const apiTypes = [
      "CME",
      "FLR",
      "GST",
      "IPS",
      "MPC",
      "RBE",
      "SEP",
      "HSS",
      "WSA",
    ];

    const promises = apiTypes.map((type) =>
      fetch(`https://api.nasa.gov/DONKI/${type}?api_key=${apiKey}`)
        .then((res) => (res.ok ? res.json() : []))
        .catch((err) => {
          console.warn(`Failed to fetch ${type}:`, err);
          return [];
        })
    );

    const results = await Promise.all(promises);

    donkiData = {};
    donkiShowCount = {};
    apiTypes.forEach((type, index) => {
      // 중복 제거
      const deduped = deduplicateEvents(results[index] || [], type);
      donkiData[type] = deduped;
      donkiShowCount[type] = 5; // 기본 5개만 보여줌
    });

    loadingDiv.style.display = "none";
    contentDiv.style.display = "block";

    displayDONKI();

    const totalEvents = Object.values(donkiData).reduce(
      (sum, events) => sum + events.length,
      0
    );
    updateStats("donki", totalEvents);
  } catch (err) {
    console.error("DONKI fetch error:", err);
    loadingDiv.style.display = "none";
    contentDiv.innerHTML = `
      <div class="error-message">
        <p>${
          currentLanguage === "ko"
            ? "우주 날씨 데이터를 불러오는 중 오류가 발생했습니다."
            : "Error occurred while loading space weather data."
        }</p>
        <p>${err.message}</p>
      </div>
    `;
  }
}

function displayDONKI() {
  if (!donkiData) return;

  const contentDiv = document.getElementById("donki-content");
  let hasEvents = false;
  let html = "";

  Object.entries(donkiData).forEach(([type, events]) => {
    if (events && events.length > 0) {
      hasEvents = true;
      html += createEventTypeList(type, events);
    }
  });

  if (!hasEvents) {
    html = `
      <div class="no-data-message">
        <p>${
          currentLanguage === "ko"
            ? "현재 우주 날씨 이벤트가 없습니다."
            : "No space weather events currently available."
        }</p>
      </div>
    `;
  }

  contentDiv.innerHTML = html;

  // "더 보기" 버튼 이벤트 바인딩
  Object.keys(donkiData).forEach((type) => {
    const btn = document.getElementById(`donki-more-btn-${type}`);
    if (btn) {
      btn.onclick = function () {
        donkiShowCount[type] += 5;
        displayDONKI();
        // 스크롤 위치 유지 (더보기 누른 타입으로 이동)
        const listDiv = document.getElementById(`donki-type-list-${type}`);
        if (listDiv) {
          listDiv.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
    }
  });
}

function createEventTypeList(type, events) {
  const typeInfo = getTypeInfo(type);
  const typeIcon = typeInfo.icon;
  const typeName = typeInfo.name;
  const typeColor = typeInfo.color;

  // 톤 다운된 다크 테마 색상 적용 (파스텔톤에서 어둡고 낮은 채도로 변경)
  const pastelMap = {
    "#8b4513": "#2f2830", // CME
    "#8b0000": "#3a2226", // FLR
    "#4b0082": "#27223d", // GST
    "#006994": "#152a3a", // IPS, WSA
    "#228b22": "#1e2f24", // MPC
    "#ff4500": "#3a2720", // RBE
    "#ffd700": "#3a341c", // SEP
    "#32cd32": "#1c2f26", // HSS
    "#696969": "#24262a", // default
  };
  const pastelColor = pastelMap[typeColor] || "#f5f5f5";

  // 보여줄 개수
  const showCount = donkiShowCount[type] || 10;
  const showEvents = events.slice(0, showCount);

  // 더보기 버튼 스타일 (톤다운 다크 테마)
  const moreBtnStyle = `
    margin: 8px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    background: #1a2342;
    border: 1px solid rgba(255,255,255,0.06);
    font-size: 1.02em;
    font-weight: 500;
    cursor: pointer;
    border-radius: 6px;
    color: #cbd5e1;
    transition: background 0.2s, border-color 0.2s, color 0.2s, box-shadow 0.2s;
    box-shadow: 0 2px 8px rgba(0,0,0,0.25);
    gap: 0.5em;
    padding: 0.65em 0;
  `;

  return `
    <div class="donki-type-list" id="donki-type-list-${type}" style="margin-bottom:1.5em;">
      <div class="donki-type-header" style="background-color:${pastelColor};padding:0.5em 1em;border-radius:6px 6px 0 0;display:flex;align-items:center;border:1px solid rgba(255,255,255,0.06);">
        <span class="type-icon" style="font-size:1.3em;margin-right:0.5em;">${typeIcon}</span>
        <span class="type-name" style="font-weight:bold;">${typeName}</span>
        <span class="event-count" style="margin-left:auto;background: rgba(255,255,255,0.06);padding: 0.2em 0.5em;border-radius: 4px;">${
          events.length
        }</span>
      </div>
      <ul class="donki-event-list" style="list-style:none;margin:0;padding:0;border:1px solid rgba(255,255,255,0.06);border-top:none;border-radius:0 0 6px 6px;">
        ${showEvents.map((event) => createEventSimpleRow(event, type)).join("")}
      </ul>
      ${
        events.length > showCount
          ? `<button class="donki-more-btn" id="donki-more-btn-${type}" style="${moreBtnStyle}">
                <span style="font-size:1.2em;vertical-align:middle;">➕</span>
                <span>${
                  currentLanguage === "ko" ? "더 보기" : "Show More"
                } <span style="color:#888;">(${
              events.length - showCount
            })</span></span>
            </button>`
          : ""
      }
    </div>
  `;
}

// 간단한 이벤트 정보만 표시 (상세 버튼/팝업 없음)
function createEventSimpleRow(event, type) {
  // 대표 날짜
  const eventDate = event.beginTime ? new Date(event.beginTime) : new Date();
  const formattedDate = eventDate.toLocaleDateString(
    currentLanguage === "ko" ? "ko-KR" : "en-US",
    {
      year: "2-digit",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  // 대표 ID/이름
  let title = "";
  switch (type) {
    case "CME":
      title =
        event.activityID ||
        (currentLanguage === "ko" ? "CME 이벤트" : "CME Event");
      break;
    case "FLR":
      title =
        event.flrID ||
        (currentLanguage === "ko" ? "태양 플레어" : "Solar Flare");
      break;
    case "GST":
      title =
        event.gstID ||
        (currentLanguage === "ko" ? "지구 자기권 폭풍" : "Geomagnetic Storm");
      break;
    default:
      title =
        event.activityID ||
        event.flrID ||
        event.gstID ||
        (currentLanguage === "ko" ? "이벤트" : "Event");
  }

  // 간단 정보
  let desc = "";
  switch (type) {
    case "CME":
      desc = event.note || "";
      break;
    case "FLR":
      desc = event.classType
        ? `${currentLanguage === "ko" ? "강도:" : "Class:"} ${event.classType}`
        : "";
      break;
    case "GST":
      desc = event.stormType
        ? `${currentLanguage === "ko" ? "유형:" : "Type:"} ${event.stormType}`
        : "";
      break;
    default:
      desc = event.note || event.description || "";
  }

  return `
    <li class="donki-event-row" style="border-bottom:1px solid rgba(255, 255, 255, 0.08);padding:0.7em 1em;">
      <div class="row-title" style="font-weight:500;">${title}</div>
      <div class="row-date" style="font-size:0.95em;color:#666;">${formattedDate}</div>
      ${
        desc
          ? `<div class="row-desc" style="font-size:0.95em;color:#888;">${desc}</div>`
          : ""
      }
    </li>
  `;
}

function getTypeInfo(type) {
  const typeMap = {
    CME: {
      icon: "☀️",
      name:
        currentLanguage === "ko"
          ? "코로나 질량 방출 (CME)"
          : "Coronal Mass Ejection (CME)",
      color: "#8b4513",
    },
    FLR: {
      icon: "⚡",
      name:
        currentLanguage === "ko" ? "태양 플레어 (FLR)" : "Solar Flare (FLR)",
      color: "#8b0000",
    },
    GST: {
      icon: "🌌",
      name:
        currentLanguage === "ko"
          ? "지구 자기권 폭풍 (GST)"
          : "Geomagnetic Storm (GST)",
      color: "#4b0082",
    },
    IPS: {
      icon: "📡",
      name:
        currentLanguage === "ko"
          ? "행성간 충격파 (IPS)"
          : "Interplanetary Shock (IPS)",
      color: "#006994",
    },
    MPC: {
      icon: "🌍",
      name:
        currentLanguage === "ko"
          ? "자기권 압축 (MPC)"
          : "Magnetopause Crossing (MPC)",
      color: "#228b22",
    },
    RBE: {
      icon: "☢️",
      name:
        currentLanguage === "ko"
          ? "방사선 폭풍 (RBE)"
          : "Radiation Belt Enhancement (RBE)",
      color: "#ff4500",
    },
    SEP: {
      icon: "🚀",
      name:
        currentLanguage === "ko"
          ? "태양 에너지 입자 (SEP)"
          : "Solar Energetic Particle (SEP)",
      color: "#ffd700",
    },
    HSS: {
      icon: "💨",
      name:
        currentLanguage === "ko"
          ? "고속 태양풍 (HSS)"
          : "High Speed Stream (HSS)",
      color: "#32cd32",
    },
    WSA: {
      icon: "🌊",
      name:
        currentLanguage === "ko"
          ? "태양풍 속도 예측 (WSA)"
          : "Solar Wind Speed Prediction (WSA)",
      color: "#006994",
    },
  };

  return (
    typeMap[type] || {
      icon: "❓",
      name: type,
      color: "#696969",
    }
  );
}

// 통계 업데이트
function updateStats(type, count) {
  const countElement = document.getElementById(`${type}-count`);
  if (countElement) {
    countElement.textContent = count;
  }
}

fetchDONKI();
