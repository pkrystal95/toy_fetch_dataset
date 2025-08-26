async function fetchDONKI() {
  const donkiDiv = document.getElementById("donki-events");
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

    if (!data || data.length === 0) {
      donkiDiv.innerHTML = "<p>최근 7일간 우주 날씨 이벤트가 없습니다.</p>";
      return;
    }

    donkiDiv.innerHTML = "";
    data.forEach((event) => {
      const card = document.createElement("div");
      card.style.padding = "10px";
      card.style.borderBottom = "1px solid #45a29e";
      card.innerHTML = `
        <p><strong>종류:</strong> ${event.messageType}</p>
        <p><strong>시간:</strong> ${event.beginTime} ~ ${
        event.endTime || "N/A"
      }</p>
        <p><strong>설명:</strong> ${event.message || "-"}</p>
      `;
      donkiDiv.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    donkiDiv.innerHTML = `<p style="color:red;">DONKI 데이터를 가져오는 중 오류가 발생했습니다.</p>`;
  }
}

fetchDONKI();
