const marsDiv = document.getElementById("mars-weather");

async function fetchMarsWeather() {
  try {
    const res = await fetch(
      `https://api.nasa.gov/insight_weather/?api_key=${apiKey}&feedtype=json&ver=1.0`
    );
    const data = await res.json();
    const solKeys = data.sol_keys;

    marsDiv.innerHTML = solKeys
      .map((sol) => {
        const s = data[sol];
        return `<div>
        <h3>Sol ${sol}</h3>
        <p>온도: ${s.AT?.av ?? "N/A"}°C (min: ${s.AT?.mn ?? "N/A"}, max: ${
          s.AT?.mx ?? "N/A"
        })</p>
        <p>풍속: ${s.HWS?.av ?? "N/A"} m/s</p>
        <p>기압: ${s.PRE?.av ?? "N/A"} Pa</p>
        <p>풍향: ${s.WD?.most_common?.compass_point ?? "N/A"}</p>
      </div>`;
      })
      .join("");
  } catch (e) {
    marsDiv.innerHTML =
      "<p style='color:red;'>Mars Weather 데이터를 불러오는 중 오류가 발생했습니다.</p>";
    console.error(e);
  }
}

fetchMarsWeather();
