// NASA 이미지 검색 기능
let searchResults = null;
let currentFilter = "all";

// 한국어 검색어를 영어로 변환하는 매핑
const koreanToEnglish = {
  우주: "space",
  태양: "sun",
  달: "moon",
  지구: "earth",
  화성: "mars",
  목성: "jupiter",
  토성: "saturn",
  금성: "venus",
  수성: "mercury",
  천왕성: "uranus",
  해왕성: "neptune",
  은하: "galaxy",
  별: "star",
  성운: "nebula",
  소행성: "asteroid",
  혜성: "comet",
  블랙홀: "black hole",
  우주선: "spacecraft",
  위성: "satellite",
  로버: "rover",
  허블: "hubble",
  제임스웹: "james webb",
  나사: "nasa",
  우주정거장: "space station",
  태양계: "solar system",
  은하수: "milky way",
  안드로메다: "andromeda",
  초신성: "supernova",
  펄사: "pulsar",
  퀘이사: "quasar",
  외계행성: "exoplanet",
  암흑물질: "dark matter",
  암흑에너지: "dark energy",
  빅뱅: "big bang",
  우주: "universe",
  천문학: "astronomy",
  망원경: "telescope",
  궤도: "orbit",
  중력: "gravity",
  빛: "light",
  에너지: "energy",
  방사선: "radiation",
  자기: "magnetic",
  태양풍: "solar wind",
  자기권: "magnetosphere",
  오로라: "aurora",
  일식: "solar eclipse",
  월식: "lunar eclipse",
  유성: "meteor",
  유성우: "meteor shower",
  성간: "interstellar",
  외계: "extraterrestrial",
  탐사선: "probe",
  랜더: "lander",
  새턴: "saturn",
  주피터: "jupiter",
  마스: "mars",
  어스: "earth",
  문: "moon",
  솔: "sun",
  스페이스: "space",
  갤럭시: "galaxy",
  스타: "star",
  네뷸라: "nebula",
  블랙홀: "black hole",
  스페이스크래프트: "spacecraft",
  새틀라이트: "satellite",
  허블: "hubble",
  제임스웹: "james webb",
  솔라시스템: "solar system",
  밀키웨이: "milky way",
  안드로메다: "andromeda",
  슈퍼노바: "supernova",
  펄사: "pulsar",
  퀘이사: "quasar",
  엑소플래닛: "exoplanet",
  다크매터: "dark matter",
  다크에너지: "dark energy",
  빅뱅: "big bang",
  유니버스: "universe",
  아스트로노미: "astronomy",
  텔레스코프: "telescope",
  오빗: "orbit",
  그래비티: "gravity",
  라이트: "light",
  에너지: "energy",
  레이디에이션: "radiation",
  매그네틱: "magnetic",
  솔라윈드: "solar wind",
  매그네토스피어: "magnetosphere",
  오로라: "aurora",
  솔라이클립스: "solar eclipse",
  루나이클립스: "lunar eclipse",
  메테오: "meteor",
  메테오샤워: "meteor shower",
  인터스텔라: "interstellar",
  엑스트라테레스트리얼: "extraterrestrial",
  프로브: "probe",
  랜더: "lander",
};

// 검색 폼 제출 처리
document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("nasa-search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", handleSearch);
  }
});

async function handleSearch(event) {
  event.preventDefault();

  const searchInput = document.getElementById("nasa-search-input");
  const searchTerm = searchInput.value.trim();

  if (!searchTerm) {
    alert(
      currentLanguage === "ko"
        ? "검색어를 입력해주세요."
        : "Please enter a search term."
    );
    return;
  }

  // 한국어 검색어를 영어로 변환
  const englishSearchTerm = translateSearchTerm(searchTerm);
  console.log(`검색어 변환: "${searchTerm}" → "${englishSearchTerm}"`);

  await fetchNASAImages(englishSearchTerm);
}

// 한국어 검색어를 영어로 변환
function translateSearchTerm(koreanTerm) {
  const lowerTerm = koreanTerm.toLowerCase();

  // 정확한 매칭
  if (koreanToEnglish[lowerTerm]) {
    return koreanToEnglish[lowerTerm];
  }

  // 부분 매칭 (한국어 검색어가 영어 검색어에 포함되어 있는 경우)
  for (const [korean, english] of Object.entries(koreanToEnglish)) {
    if (lowerTerm.includes(korean) || korean.includes(lowerTerm)) {
      return english;
    }
  }

  // 매칭되지 않는 경우 원본 검색어 반환
  return koreanTerm;
}

// NASA 이미지 검색 API 호출
async function fetchNASAImages(searchTerm) {
  const resultsDiv = document.getElementById("nasa-search-results");

  try {
    resultsDiv.innerHTML = `
      <div class="loading-spinner">
        ${
          currentLanguage === "ko"
            ? "이미지를 검색하는 중..."
            : "Searching for images..."
        }
      </div>
    `;

    // NASA Image and Video Library API 엔드포인트 수정
    const res = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(
        searchTerm
      )}&media_type=image`
    );

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();
    searchResults = data.collection.items || [];

    console.log("NASA search results:", searchResults.length, "images found");

    if (searchResults.length === 0) {
      displayNoResults(searchTerm);
    } else {
      displaySearchResults();
    }
  } catch (err) {
    console.error("NASA search error:", err);
    resultsDiv.innerHTML = `
      <div class="error-message">
        <p>${
          currentLanguage === "ko"
            ? "이미지 검색 중 오류가 발생했습니다."
            : "Error occurred while searching for images."
        }</p>
        <p>${err.message}</p>
      </div>
    `;
  }
}

// 검색 결과 표시
function displaySearchResults() {
  if (!searchResults || searchResults.length === 0) return;

  const resultsDiv = document.getElementById("nasa-search-results");

  resultsDiv.innerHTML = `
    <div class="search-results-header">
      <h3>${
        currentLanguage === "ko"
          ? `검색 결과: ${searchResults.length}개의 이미지`
          : `Search Results: ${searchResults.length} images`
      }</h3>

      <div class="search-filters">
        <button class="filter-btn active" data-filter="all">
          ${currentLanguage === "ko" ? "전체" : "All"}
        </button>
        <button class="filter-btn" data-filter="photograph">
          ${currentLanguage === "ko" ? "사진" : "Photographs"}
        </button>
        <button class="filter-btn" data-filter="illustration">
          ${currentLanguage === "ko" ? "일러스트" : "Illustrations"}
        </button>
        <button class="filter-btn" data-filter="diagram">
          ${currentLanguage === "ko" ? "다이어그램" : "Diagrams"}
        </button>
      </div>
    </div>

    <div class="nasa-results-grid">
      ${searchResults
        .map((item, index) => createImageCard(item, index))
        .join("")}
    </div>
  `;

  // 필터 버튼 이벤트 리스너 추가
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      filterResults();
    });
  });
}

// 검색 결과 없음 표시
function displayNoResults(searchTerm) {
  const resultsDiv = document.getElementById("nasa-search-results");

  resultsDiv.innerHTML = `
    <div class="no-data-message">
      <p>${
        currentLanguage === "ko"
          ? `"${searchTerm}"에 대한 검색 결과가 없습니다.`
          : `No search results found for "${searchTerm}".`
      }</p>
      <p>${
        currentLanguage === "ko"
          ? "다른 검색어를 시도해보세요."
          : "Try a different search term."
      }</p>

      <div class="suggestion-tags">
        <span class="suggestion-tag" onclick="searchTerm('space')">${
          currentLanguage === "ko" ? "우주" : "Space"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('earth')">${
          currentLanguage === "ko" ? "지구" : "Earth"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('mars')">${
          currentLanguage === "ko" ? "화성" : "Mars"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('galaxy')">${
          currentLanguage === "ko" ? "은하" : "Galaxy"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('nebula')">${
          currentLanguage === "ko" ? "성운" : "Nebula"
        }</span>
      </div>
    </div>
  `;
}

// 이미지 카드 생성
function createImageCard(item, index) {
  const data = item.data[0];
  const links = item.links;

  const title =
    data.title || currentLanguage === "ko" ? "제목 없음" : "No Title";
  const description =
    data.description || currentLanguage === "ko"
      ? "설명 없음"
      : "No Description";
  const date = data.date_created
    ? new Date(data.date_created).toLocaleDateString(
        currentLanguage === "ko" ? "ko-KR" : "en-US"
      )
    : "N/A";
  const center = data.center || "N/A";
  const keywords = data.keywords || [];

  const imageUrl = links ? links[0].href : "";

  return `
    <div class="nasa-card" onclick="showImageDetail(${index})">
      <div class="nasa-card-image">
        <img src="${imageUrl}" alt="${title}" loading="lazy" onerror="this.style.display='none';">
      </div>
      <div class="nasa-card-content">
        <h4 class="nasa-card-title">${title}</h4>
        <p class="nasa-card-date">${date}</p>
        <p class="nasa-card-center">${center}</p>
        ${
          keywords.length > 0
            ? `<p class="nasa-card-keywords">${keywords
                .slice(0, 3)
                .join(", ")}</p>`
            : ""
        }
      </div>
    </div>
  `;
}

// 검색어로 검색 실행
function searchTerm(term) {
  document.getElementById("nasa-search-input").value = term;
  fetchNASAImages(term);
}

// 결과 필터링
function filterResults() {
  if (!searchResults) return;

  let filteredResults = searchResults;

  if (currentFilter !== "all") {
    filteredResults = searchResults.filter((item) => {
      const data = item.data[0];
      return data.media_type === currentFilter;
    });
  }

  const grid = document.querySelector(".nasa-results-grid");
  if (grid) {
    grid.innerHTML = filteredResults
      .map((item, index) => createImageCard(item, index))
      .join("");
  }
}

// 이미지 상세 정보 모달 표시
function showImageDetail(index) {
  if (!searchResults || !searchResults[index]) return;

  const item = searchResults[index];
  const data = item.data[0];
  const links = item.links;

  const title =
    data.title || currentLanguage === "ko" ? "제목 없음" : "No Title";
  const description =
    data.description || currentLanguage === "ko"
      ? "설명 없음"
      : "No Description";
  const date = data.date_created
    ? new Date(data.date_created).toLocaleDateString(
        currentLanguage === "ko" ? "ko-KR" : "en-US",
        {
          year: "numeric",
          month: "long",
          day: "numeric",
        }
      )
    : "N/A";
  const center = data.center || "N/A";
  const keywords = data.keywords || [];
  const location = data.location || "N/A";
  const photographer = data.photographer || "N/A";

  const imageUrl = links ? links[0].href : "";

  const modal = document.getElementById("nasa-modal");
  const modalContent = document.getElementById("modal-content");

  modalContent.innerHTML = `
    <img src="${imageUrl}" alt="${title}" class="modal-image">

    <h3 class="modal-title">${title}</h3>

    <p class="modal-description">${description}</p>

    <div class="modal-meta">
      <div class="modal-meta-item">
        <span class="modal-meta-label">${
          currentLanguage === "ko" ? "날짜" : "Date"
        }</span>
        <span class="modal-meta-value">${date}</span>
      </div>

      <div class="modal-meta-item">
        <span class="modal-meta-label">${
          currentLanguage === "ko" ? "센터" : "Center"
        }</span>
        <span class="modal-meta-value">${center}</span>
      </div>

      ${
        location !== "N/A"
          ? `
        <div class="modal-meta-item">
          <span class="modal-meta-label">${
            currentLanguage === "ko" ? "위치" : "Location"
          }</span>
          <span class="modal-meta-value">${location}</span>
        </div>
      `
          : ""
      }

      ${
        photographer !== "N/A"
          ? `
        <div class="modal-meta-item">
          <span class="modal-meta-label">${
            currentLanguage === "ko" ? "촬영자" : "Photographer"
          }</span>
          <span class="modal-meta-value">${photographer}</span>
        </div>
      `
          : ""
      }

      ${
        keywords.length > 0
          ? `
        <div class="modal-meta-item">
          <span class="modal-meta-label">${
            currentLanguage === "ko" ? "키워드" : "Keywords"
          }</span>
          <span class="modal-meta-value">${keywords.join(", ")}</span>
        </div>
      `
          : ""
      }
    </div>

    <div class="modal-actions">
      <a href="${imageUrl}" target="_blank" class="nav-btn">
        ${currentLanguage === "ko" ? "원본 이미지 보기" : "View Original Image"}
      </a>
    </div>
  `;

  modal.style.display = "block";
}

// 모달 닫기
function closeModal() {
  const modal = document.getElementById("nasa-modal");
  modal.style.display = "none";
}

// 모달 외부 클릭시 닫기
window.onclick = function (event) {
  const modal = document.getElementById("nasa-modal");
  if (event.target === modal) {
    closeModal();
  }
};

// ESC 키로 모달 닫기
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeModal();
  }
});

// 전역 함수로 노출
window.handleSearch = handleSearch;
window.searchTerm = searchTerm;
window.showImageDetail = showImageDetail;
window.closeModal = closeModal;
