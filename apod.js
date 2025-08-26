const apiKey = "ZldpALQePwmiIAIX5Z9F1JShHSc3WejVMfY8IG4K";

async function fetchAPOD() {
  const apodDiv = document.getElementById("apod");
  try {
    const res = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`
    );
    if (!res.ok) throw new Error("APOD 호출 실패");
    const data = await res.json();
    apodDiv.innerHTML = `
      <h2>${data.title}</h2>
      <img src="${data.url}" alt="${data.title}">
      <p>${data.explanation}</p>
    `;
  } catch (err) {
    console.error(err);
    apodDiv.innerHTML = `<p style="color:red;">APOD 데이터를 가져오는 중 오류가 발생했습니다.</p>`;
  }
}

fetchAPOD();
