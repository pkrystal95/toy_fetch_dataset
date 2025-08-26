async function fetchNeoWs() {
  const listDiv = document.getElementById("asteroid-list");
  const detailDiv = document.getElementById("asteroid-detail");
  const today = new Date().toISOString().split("T")[0];

  try {
    const res = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${apiKey}`
    );
    if (!res.ok) throw new Error("NeoWs 호출 실패");
    const data = await res.json();
    const asteroids = data.near_earth_objects[today];

    if (!asteroids || asteroids.length === 0) {
      listDiv.innerHTML = "<p>오늘 근지구 소행성이 없습니다.</p>";
      return;
    }

    listDiv.innerHTML = "";
    asteroids.forEach((asteroid) => {
      const card = document.createElement("div");
      card.className = "asteroid-card";
      card.innerHTML = `<p>${asteroid.name}</p>`;
      card.addEventListener("click", () => {
        detailDiv.innerHTML = `
          <h3>${asteroid.name}</h3>
          <p><strong>위험 여부:</strong> ${
            asteroid.is_potentially_hazardous_asteroid ? "⚠️ 위험" : "안전"
          }</p>
          <p><strong>최소 지름:</strong> ${asteroid.estimated_diameter.meters.estimated_diameter_min.toFixed(
            2
          )} m</p>
          <p><strong>최대 지름:</strong> ${asteroid.estimated_diameter.meters.estimated_diameter_max.toFixed(
            2
          )} m</p>
          <p><strong>근접 날짜:</strong> ${
            asteroid.close_approach_data[0].close_approach_date
          }</p>
          <p><strong>속도:</strong> ${parseFloat(
            asteroid.close_approach_data[0].relative_velocity
              .kilometers_per_hour
          ).toFixed(2)} km/h</p>
          <p><strong>지구까지 거리:</strong> ${parseFloat(
            asteroid.close_approach_data[0].miss_distance.kilometers
          ).toFixed(2)} km</p>
        `;
        window.scrollTo({ top: detailDiv.offsetTop - 20, behavior: "smooth" });
      });
      listDiv.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    listDiv.innerHTML = `<p style="color:red;">근지구 소행성 데이터를 가져오는 중 오류가 발생했습니다.</p>`;
  }
}

fetchNeoWs();
