const imageListDiv = document.getElementById("image-list");
const mainImg = document.getElementById("main-img");
const imgInfo = document.getElementById("img-info");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

let epicData = [];
let currentIndex = 0;

// EPIC API fetch
async function fetchEPIC() {
  try {
    const res = await fetch(
      `https://api.nasa.gov/EPIC/api/natural?api_key=${apiKey}`
    );
    epicData = await res.json();

    // 최신 10장만 렌더링
    epicData.slice(0, 10).forEach((item, i) => {
      const card = document.createElement("div");
      card.className = "image-card";

      const date = item.date.split(" ")[0].replace(/-/g, "/"); // YYYY/MM/DD
      const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${item.image}.png`;

      card.innerHTML = `<img src="${imageUrl}" alt="${item.identifier}">`;
      card.addEventListener("click", () => showDetail(i));
      imageListDiv.appendChild(card);
    });

    // 첫 이미지 상세보기
    if (epicData.length > 0) showDetail(0);
  } catch (err) {
    console.error(err);
    imageListDiv.innerHTML = `<p style="color:red;text-align:center;">EPIC 데이터를 가져오는 중 오류가 발생했습니다.</p>`;
  }
}

// 상세보기
function showDetail(index) {
  currentIndex = index;
  const item = epicData[index];
  const date = item.date.split(" ")[0].replace(/-/g, "/");
  const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${item.image}.png`;

  mainImg.src = imageUrl;
  imgInfo.innerHTML = `
        <h2>${item.identifier}</h2>
        <p>${item.caption}</p>
        <p>촬영일: ${item.date}</p>
        <p>중심 좌표: 위도 ${item.centroid_coordinates.lat}, 경도 ${item.centroid_coordinates.lon}</p>
      `;
}

// 버튼 이벤트
prevBtn.addEventListener("click", () => {
  if (currentIndex > 0) showDetail(currentIndex - 1);
});
nextBtn.addEventListener("click", () => {
  if (currentIndex < epicData.length - 1) showDetail(currentIndex + 1);
});

// 초기 실행
fetchEPIC();
