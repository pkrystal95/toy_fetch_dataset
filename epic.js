// EPIC 이미지 갤러리 - index.html의 element 구조에 맞게 수정

let epicData = [];
let currentEpicIndex = 0;

// fetchEPIC: EPIC API에서 이미지 데이터 가져오기
async function fetchEPIC() {
  const loadingDiv = document.querySelector("#epic .loading-spinner");
  const contentDiv = document.getElementById("epic-content");
  const imagesGrid = document.getElementById("epic-images");
  const detailDiv = document.getElementById("epic-detail");

  try {
    // 로딩 표시
    loadingDiv.style.display = "block";
    contentDiv.style.display = "none";
    imagesGrid.innerHTML = "";
    detailDiv.style.display = "none";
    detailDiv.innerHTML = "";

    // 데이터 요청
    const res = await fetch(
      `https://api.nasa.gov/EPIC/api/natural?api_key=${apiKey}`
    );
    epicData = await res.json();

    // 최신 10장만 사용
    const showData = epicData.slice(0, 10);

    // 이미지 카드 렌더링
    showData.forEach((item, i) => {
      const date = item.date.split(" ")[0].replace(/-/g, "/");
      const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${item.image}.png`;

      const card = document.createElement("div");
      card.className = "epic-image-card";
      card.innerHTML = `
        <img src="${imageUrl}" alt="${item.identifier}" loading="lazy">
        <div class="epic-image-date">${item.date.split(" ")[0]}</div>
      `;
      card.addEventListener("click", () => showEpicDetail(i));
      imagesGrid.appendChild(card);
    });

    // 첫 이미지 상세보기
    if (showData.length > 0) {
      showEpicDetail(0);
    }

    // 통계 업데이트
    updateStats && updateStats("epic", showData.length);

    // 로딩 숨기고 컨텐츠 표시
    loadingDiv.style.display = "none";
    contentDiv.style.display = "block";
  } catch (err) {
    console.error("EPIC fetch error:", err);
    loadingDiv.style.display = "none";
    contentDiv.style.display = "block";
    document.getElementById("epic-images").innerHTML = `
      <div class="error-message">
        <p>${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "EPIC 데이터를 불러오는 중 오류가 발생했습니다."
            : "Error occurred while loading EPIC data."
        }</p>
        <p>${err.message}</p>
      </div>
    `;
  }
}

// 상세보기 패널 표시
function showEpicDetail(index) {
  currentEpicIndex = index;
  const item = epicData[index];
  if (!item) return;

  const detailDiv = document.getElementById("epic-detail");
  const imagesGrid = document.getElementById("epic-images");
  detailDiv.style.display = "block";

  const date = item.date.split(" ")[0].replace(/-/g, "/");
  const imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${item.image}.png`;

  // 언어별 텍스트
  const shotDateLabel =
    typeof currentLanguage !== "undefined" && currentLanguage === "ko"
      ? "촬영일"
      : "Date";
  const coordLabel =
    typeof currentLanguage !== "undefined" && currentLanguage === "ko"
      ? "중심 좌표"
      : "Centroid Coordinates";
  const latLabel =
    typeof currentLanguage !== "undefined" && currentLanguage === "ko"
      ? "위도"
      : "Lat";
  const lonLabel =
    typeof currentLanguage !== "undefined" && currentLanguage === "ko"
      ? "경도"
      : "Lon";
  const prevText =
    typeof currentLanguage !== "undefined" && currentLanguage === "ko"
      ? "이전"
      : "Prev";
  const nextText =
    typeof currentLanguage !== "undefined" && currentLanguage === "ko"
      ? "다음"
      : "Next";

  detailDiv.innerHTML = `
    <div class="epic-detail-image-wrap">
      <img class="epic-detail-image" src="${imageUrl}" alt="${item.identifier}">
    </div>
    <div class="epic-detail-info">
      <h3>${item.identifier}</h3>
      <p>${item.caption}</p>
      <p><strong>${shotDateLabel}:</strong> ${item.date}</p>
      <p><strong>${coordLabel}:</strong> ${latLabel} ${
    item.centroid_coordinates.lat
  }, ${lonLabel} ${item.centroid_coordinates.lon}</p>
      <div class="epic-detail-nav">
        <button id="epic-prev-btn" ${
          index === 0 ? "disabled" : ""
        }>${prevText}</button>
        <span>${index + 1} / ${Math.min(epicData.length, 10)}</span>
        <button id="epic-next-btn" ${
          index >= Math.min(epicData.length, 10) - 1 ? "disabled" : ""
        }>${nextText}</button>
      </div>
    </div>
  `;

  // 버튼 이벤트
  document.getElementById("epic-prev-btn").onclick = () => {
    if (currentEpicIndex > 0) showEpicDetail(currentEpicIndex - 1);
  };
  document.getElementById("epic-next-btn").onclick = () => {
    if (currentEpicIndex < Math.min(epicData.length, 10) - 1)
      showEpicDetail(currentEpicIndex + 1);
  };

  // 스크롤 상세로 이동(모바일 대응)
  detailDiv.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// 페이지 로드시 실행
document.addEventListener("DOMContentLoaded", fetchEPIC);
