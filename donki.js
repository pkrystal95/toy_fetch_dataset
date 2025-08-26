// DONKI (Space Weather Database Of Notifications, Knowledge, Information) 데이터 가져오기
let donkiData = null;

async function fetchDONKI() {
  const loadingDiv = document.querySelector("#donki .loading-spinner");
  const contentDiv = document.getElementById("donki-content");

  try {
    // 간단한 DONKI API 호출 - WSA만 가져오기 (가장 안정적)
    const res = await fetch(`https://api.nasa.gov/DONKI/WSA?api_key=${apiKey}`);

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const wsaData = await res.json();
    donkiData = {
      WSA: wsaData || [],
    };

    console.log(
      "DONKI data loaded:",
      Object.fromEntries(
        Object.entries(donkiData).map(([type, data]) => [type, data.length])
      )
    );

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    contentDiv.style.display = "block";

    // DONKI 이벤트 표시
    displayDONKI();

    // 통계 업데이트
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

  // 각 타입별로 이벤트 표시
  Object.entries(donkiData).forEach(([type, events]) => {
    if (events && events.length > 0) {
      hasEvents = true;
      html += createEventTypeSection(type, events);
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
}

function createEventTypeSection(type, events) {
  const typeInfo = getTypeInfo(type);
  const typeIcon = typeInfo.icon;
  const typeName = typeInfo.name;
  const typeColor = typeInfo.color;

  return `
    <div class="event-type">
      <div class="type-header ${type.toLowerCase()}" style="background-color: ${typeColor};">
        <span class="type-icon">${typeIcon}</span>
        <span class="type-name">${typeName}</span>
        <span class="event-count">${events.length}</span>
      </div>
      
      <div class="event-list">
        ${events.map((event) => createEventCard(event, type)).join("")}
      </div>
    </div>
  `;
}

function getTypeInfo(type) {
  const typeMap = {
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

function createEventCard(event, type) {
  const eventDate = event.timeTag1 ? new Date(event.timeTag1) : new Date();
  const formattedDate = eventDate.toLocaleDateString(
    currentLanguage === "ko" ? "ko-KR" : "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  let eventContent = "";

  // WSA 타입별 정보 표시
  switch (type) {
    case "WSA":
      eventContent = `
        <div class="event-header">
          <h4 class="event-title">${
            event.activityID || currentLanguage === "ko"
              ? "WSA 이벤트"
              : "WSA Event"
          }</h4>
          <span class="event-time">${formattedDate}</span>
        </div>
        <div class="event-description">
          ${
            event.note || currentLanguage === "ko"
              ? "태양풍 속도 예측 이벤트가 발생했습니다."
              : "A solar wind speed prediction event occurred."
          }
        </div>
        <div class="event-meta">
          <div class="meta-item">
            <span class="meta-label">${
              currentLanguage === "ko" ? "시작 시간" : "Begin Time"
            }</span>
            <span class="meta-value">${event.timeTag1 || "N/A"}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">${
              currentLanguage === "ko" ? "종료 시간" : "End Time"
            }</span>
            <span class="meta-value">${event.timeTag2 || "N/A"}</span>
          </div>
        </div>
      `;
      break;

    default:
      eventContent = `
        <div class="event-header">
          <h4 class="event-title">${
            event.activityID || currentLanguage === "ko"
              ? "우주 날씨 이벤트"
              : "Space Weather Event"
          }</h4>
          <span class="event-time">${formattedDate}</span>
        </div>
        <div class="event-description">
          ${
            event.note || event.description || currentLanguage === "ko"
              ? "우주 날씨 이벤트가 발생했습니다."
              : "A space weather event occurred."
          }
        </div>
        <div class="event-meta">
          <div class="meta-item">
            <span class="meta-label">${
              currentLanguage === "ko" ? "이벤트 ID" : "Event ID"
            }</span>
            <span class="meta-value">${event.activityID || "N/A"}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">${
              currentLanguage === "ko" ? "시작 시간" : "Begin Time"
            }</span>
            <span class="meta-value">${event.timeTag1 || "N/A"}</span>
          </div>
        </div>
      `;
  }

  return `
    <div class="donki-event-card ${type.toLowerCase()}">
      ${eventContent}
    </div>
  `;
}

// 통계 업데이트
function updateStats(type, count) {
  const countElement = document.getElementById(`${type}-count`);
  if (countElement) {
    countElement.textContent = count;
  }
}

// 전역 함수로 노출 (언어 전환 시 호출)
window.displayDONKI = displayDONKI;

// 초기 실행
document.addEventListener("DOMContentLoaded", () => {
  fetchDONKI();
});
