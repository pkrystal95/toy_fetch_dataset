async function fetchDONKI() {
  const donkiDiv = document.getElementById("donki-events");
  const loadingDiv = document.getElementById("donki-loading");
  const today = new Date();
  const startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0]; // 7일 전
  const endDate = today.toISOString().split("T")[0];

  try {
    const res = await fetch(
      `https://api.nasa.gov/DONKI/notifications?startDate=${startDate}&endDate=${endDate}&type=all&api_key=${apiKey}`
    );
    if (!res.ok) throw new Error("DONKI 호출 실패");
    const data = await res.json();

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    donkiDiv.style.display = "block";

    if (!data || data.length === 0) {
      donkiDiv.innerHTML = `
        <div class="no-data">
          <p>최근 7일간 우주 날씨 이벤트가 없습니다.</p>
          <p>태양이 조용한 상태입니다!</p>
        </div>
      `;
      return;
    }

    // 이벤트 타입별로 분류
    const eventTypes = {};
    data.forEach((event) => {
      const type = event.messageType || "Unknown";
      if (!eventTypes[type]) {
        eventTypes[type] = [];
      }
      eventTypes[type].push(event);
    });

    // 이벤트 타입별로 렌더링
    donkiDiv.innerHTML = Object.keys(eventTypes)
      .map((type) => {
        const events = eventTypes[type];
        const typeIcon = getEventTypeIcon(type);
        const typeColor = getEventTypeColor(type);

        return `
          <div class="donki-type-section">
            <div class="type-header ${typeColor}">
              <span class="type-icon">${typeIcon}</span>
              <h3>${getEventTypeName(type)}</h3>
              <span class="event-count">${events.length}개 이벤트</span>
            </div>
            <div class="events-container">
              ${events
                .map((event) => createEventCard(event, typeColor))
                .join("")}
            </div>
          </div>
        `;
      })
      .join("");
  } catch (err) {
    console.error(err);
    loadingDiv.style.display = "none";
    donkiDiv.style.display = "block";
    donkiDiv.innerHTML = `
      <div class="error-message">
        <p>DONKI 데이터를 가져오는 중 오류가 발생했습니다.</p>
        <p>잠시 후 다시 시도해주세요.</p>
      </div>
    `;
  }
}

// 이벤트 타입별 아이콘
function getEventTypeIcon(type) {
  const icons = {
    CME: "CME",
    FLR: "FLR",
    GST: "GST",
    IPS: "IPS",
    MPC: "MPC",
    RBE: "RBE",
    SEP: "SEP",
    HSS: "HSS",
    WSA: "WSA",
    "Geomagnetic Storm": "GST",
    "Solar Flare": "FLR",
    "Coronal Mass Ejection": "CME",
    default: "EVT",
  };
  return icons[type] || icons["default"];
}

// 이벤트 타입별 색상 클래스
function getEventTypeColor(type) {
  const colors = {
    CME: "cme",
    FLR: "flr",
    GST: "gst",
    IPS: "ips",
    MPC: "mpc",
    RBE: "rbe",
    SEP: "sep",
    HSS: "hss",
    WSA: "wsa",
    "Geomagnetic Storm": "storm",
    "Solar Flare": "flare",
    "Coronal Mass Ejection": "cme",
    default: "default",
  };
  return colors[type] || colors["default"];
}

// 이벤트 타입별 한국어 이름
function getEventTypeName(type) {
  const names = {
    CME: "코로나 질량 방출",
    FLR: "태양 플레어",
    GST: "지구 자기폭풍",
    IPS: "행성간 충격파",
    MPC: "자기구름",
    RBE: "방사선 폭발",
    SEP: "태양 고에너지 입자",
    HSS: "고속 태양풍",
    WSA: "태양풍 소스 영역",
    "Geomagnetic Storm": "지구 자기폭풍",
    "Solar Flare": "태양 플레어",
    "Coronal Mass Ejection": "코로나 질량 방출",
    default: "우주 날씨 이벤트",
  };
  return names[type] || names["default"];
}

// 이벤트 카드 생성
function createEventCard(event, typeColor) {
  const beginTime = formatDateTime(event.beginTime);
  const endTime = event.endTime ? formatDateTime(event.endTime) : "진행 중";
  const message = event.message || "설명 없음";

  return `
    <div class="donki-event-card ${typeColor}">
      <div class="event-header">
        <span class="event-time">
          <span class="time-label">시작:</span> ${beginTime}
        </span>
        <span class="event-time">
          <span class="time-label">종료:</span> ${endTime}
        </span>
      </div>
      
      <div class="event-content">
        <p class="event-message">${message}</p>
      </div>
      
      <div class="event-footer">
        <span class="event-id">ID: ${event.messageID || "N/A"}</span>
        ${
          event.link
            ? `<a href="${event.link}" target="_blank" class="event-link">자세히 보기</a>`
            : ""
        }
      </div>
    </div>
  `;
}

// 날짜/시간 포맷팅
function formatDateTime(dateTimeString) {
  if (!dateTimeString) return "N/A";

  const date = new Date(dateTimeString);
  return date.toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

fetchDONKI();
