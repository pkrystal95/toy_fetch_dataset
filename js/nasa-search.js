// NASA 이미지 검색 기능 (페이지네이션 9개, 타이틀 숨김, 페이지네이션 스타일 수정)
// 최근 검색어 관련 상수
const RECENT_SEARCHES_KEY = "nasa_recent_searches";
const RECENT_SEARCHES_MAX = 7;

let searchResults = null;
let currentFilter = "all";
let currentPage = 1;
const resultsPerPage = 9; // 9개씩 보여주기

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

// 태그로 사용할 추천 검색어 목록 (원하는 만큼 추가/수정 가능)
const nasaTagList = [
  { ko: "우주", en: "space" },
  { ko: "지구", en: "earth" },
  { ko: "은하", en: "galaxy" },
  { ko: "성운", en: "nebula" },
  { ko: "별", en: "star" },
  { ko: "달", en: "moon" },
  { ko: "태양", en: "sun" },
  { ko: "블랙홀", en: "black hole" },
  { ko: "허블", en: "hubble" },
  { ko: "토성", en: "saturn" },
];

// 검색 폼 제출 처리 및 태그 렌더링
document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("nasa-search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", handleSearch);
  }
  renderNasaSearchTags();
  renderRecentSearches();
});

// 최근 검색어 저장
function saveRecentSearch(term) {
  if (!term) return;
  let recent = [];
  try {
    recent = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY)) || [];
  } catch (e) {
    recent = [];
  }
  // 중복 제거 및 맨 앞으로
  recent = recent.filter((t) => t !== term);
  recent.unshift(term);
  if (recent.length > RECENT_SEARCHES_MAX)
    recent = recent.slice(0, RECENT_SEARCHES_MAX);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recent));
}

// 최근 검색어 불러오기
function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY)) || [];
  } catch (e) {
    return [];
  }
}

// 최근 검색어 및 추천 검색어(태그) 렌더링 (추천검색어 레이아웃 개선)
function renderRecentSearches() {
  // 컨테이너 생성 또는 선택
  let container = document.getElementById("nasa-search-tags");
  if (!container) {
    const searchForm = document.getElementById("nasa-search-form");
    container = document.createElement("div");
    container.id = "nasa-search-tags";
    container.className = "nasa-search-tags";
    if (searchForm && searchForm.parentNode) {
      searchForm.parentNode.insertBefore(container, searchForm.nextSibling);
    }
  }

  // 추천 검색어(태그) 영역 - 레이아웃 개선: flex row, 아이콘, 구분선 등
  const tagHtml = `
    <div class="suggested-tags-section">
      <div class="suggested-tags-label">
        <span style="font-weight:bold;display:inline-flex;align-items:center;">
          <svg width="18" height="18" style="margin-right:4px;vertical-align:middle;" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="#0077ff" stroke-width="2"/><path d="M8 12l2 2 4-4" stroke="#0077ff" stroke-width="2" fill="none"/></svg>
          ${
            typeof currentLanguage !== "undefined" && currentLanguage === "ko"
              ? "추천 검색어"
              : "Suggested Searches"
          }
        </span>
      </div>
      <div class="suggested-tags-list" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
        ${nasaTagList
          .map(
            (tag) =>
              `<button class="nasa-tag-btn" data-term="${
                tag.en
              }" style="background:#f5f7fa;border:none;border-radius:16px;padding:6px 16px;font-size:15px;cursor:pointer;transition:background 0.2s;box-shadow:0 1px 2px rgba(0,0,0,0.03);margin-bottom:4px;">
                ${
                  typeof currentLanguage !== "undefined" &&
                  currentLanguage === "ko"
                    ? tag.ko
                    : tag.en
                }
              </button>`
          )
          .join("")}
      </div>
    </div>
  `;

  // 최근 검색어 영역 - 레이아웃 개선: flex row, 구분선, 클리어 버튼 우측 정렬
  const recent = getRecentSearches();
  let recentHtml = "";
  if (recent.length > 0) {
    recentHtml = `
      <div class="recent-searches-section" style="margin-top:18px;">
        <div class="recent-searches-label" style="font-weight:bold;display:inline-flex;align-items:center;">
          <svg width="18" height="18" style="margin-right:4px;vertical-align:middle;" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 21l-4.35-4.35" stroke="#888" stroke-width="2"/><circle cx="10" cy="10" r="7" stroke="#888" stroke-width="2" fill="none"/></svg>
          ${
            typeof currentLanguage !== "undefined" && currentLanguage === "ko"
              ? "최근 검색어"
              : "Recent Searches"
          }
        </div>
        <div class="recent-searches-list" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;align-items:center;">
          ${recent
            .map(
              (term) =>
                `<button class="recent-search-btn" data-term="${term}" style="background:#eaf1fb;border:none;border-radius:16px;padding:6px 16px;font-size:15px;cursor:pointer;transition:background 0.2s;box-shadow:0 1px 2px rgba(0,0,0,0.03);margin-bottom:4px;">
                  ${term}
                </button>`
            )
            .join("")}
          <button class="recent-search-clear" title="${
            typeof currentLanguage !== "undefined" && currentLanguage === "ko"
              ? "최근 검색어 지우기"
              : "Clear recent searches"
          }" style="margin-left:auto;background:none;border:none;font-size:20px;line-height:1;cursor:pointer;color:#888;padding:0 8px;" aria-label="Clear recent searches">&times;</button>
        </div>
      </div>
    `;
  }

  // 구분선 추가
  container.innerHTML = `
    <div style="padding:12px 0 0 0;">
      ${tagHtml}
      ${
        recentHtml
          ? `<hr style="border:none;border-top:1px solid #e0e6ef;margin:18px 0 0 0;">${recentHtml}`
          : ""
      }
    </div>
  `;

  // 태그 클릭 이벤트
  const tagBtns = container.querySelectorAll(".nasa-tag-btn");
  tagBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("nasa-search-input").value = btn.dataset.term;
      currentPage = 1;
      fetchNASAImages(btn.dataset.term);
    });
  });

  // 최근 검색어 클릭 이벤트
  container.querySelectorAll(".recent-search-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("nasa-search-input").value = btn.dataset.term;
      currentPage = 1;
      fetchNASAImages(btn.dataset.term);
    });
  });

  // 최근 검색어 지우기 버튼
  const clearBtn = container.querySelector(".recent-search-clear");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
      renderRecentSearches();
    });
  }
}

// 검색창 아래에 태그(추천 검색어) 렌더링 (이제 renderRecentSearches에서 통합 렌더링하므로 이 함수는 빈 함수로 남김)
function renderNasaSearchTags() {
  // 통합 렌더링으로 대체됨
}

async function handleSearch(event) {
  event.preventDefault();

  const searchInput = document.getElementById("nasa-search-input");
  const searchTerm = searchInput.value.trim();

  if (!searchTerm) {
    alert(
      typeof currentLanguage !== "undefined" && currentLanguage === "ko"
        ? "검색어를 입력해주세요."
        : "Please enter a search term."
    );
    return;
  }

  // 한국어 검색어를 영어로 변환
  const englishSearchTerm = translateSearchTerm(searchTerm);
  console.log(`검색어 변환: "${searchTerm}" → "${englishSearchTerm}"`);

  // 최근 검색어 저장
  saveRecentSearch(searchTerm);
  renderRecentSearches();

  currentPage = 1; // 검색 시 첫 페이지로 초기화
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
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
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
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "이미지 검색 중 오류가 발생했습니다."
            : "Error occurred while searching for images."
        }</p>
        <p>${err.message}</p>
      </div>
    `;
  }
}

// 검색 결과 표시 (페이지네이션 적용, 9개씩, 타이틀 숨김)
function displaySearchResults() {
  if (!searchResults || searchResults.length === 0) return;

  const resultsDiv = document.getElementById("nasa-search-results");

  // 필터 적용
  let filteredResults = searchResults;
  if (currentFilter !== "all") {
    filteredResults = searchResults.filter((item) => {
      const data = item.data[0];
      return data.media_type === currentFilter;
    });
  }

  // 페이지네이션 계산
  const totalResults = filteredResults.length;
  const totalPages = Math.ceil(totalResults / resultsPerPage);
  if (currentPage > totalPages) currentPage = totalPages || 1;
  const startIdx = (currentPage - 1) * resultsPerPage;
  const endIdx = startIdx + resultsPerPage;
  const pageResults = filteredResults.slice(startIdx, endIdx);

  resultsDiv.innerHTML = `
    <div class="search-results-header">
      <h4>${
        typeof currentLanguage !== "undefined" && currentLanguage === "ko"
          ? `검색 결과: ${totalResults}개의 이미지`
          : `Search Results: ${totalResults} images`
      }</h4>
    </div>

    <div class="nasa-results-grid nasa-results-grid-9">
      ${pageResults
        .map((item, index) => createImageCard(item, startIdx + index))
        .join("")}
    </div>
    ${renderPagination(totalPages, currentPage)}
  `;

  // 필터 버튼 이벤트 리스너 추가
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      currentPage = 1;
      displaySearchResults();
    });
  });

  // 페이지네이션 버튼 이벤트 리스너 추가
  const pageBtns = document.querySelectorAll(".pagination-btn");
  pageBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = parseInt(btn.dataset.page, 10);
      if (!isNaN(page)) {
        currentPage = page;
        displaySearchResults();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });
}

// 페이지네이션 렌더링 함수 (스타일 수정)
function renderPagination(totalPages, currentPage) {
  if (totalPages <= 1) return "";

  let html = `<nav class="pagination-bar" aria-label="NASA image pagination"><ul class="pagination-list">`;

  // 이전 버튼
  html += `<li><button class="pagination-btn prev-btn" data-page="${
    currentPage > 1 ? currentPage - 1 : 1
  }" ${
    currentPage === 1 ? "disabled" : ""
  } aria-label="Previous">&lt;</button></li>`;

  // 페이지 번호 (최대 7개만 표시, ... 처리)
  let startPage = Math.max(1, currentPage - 3);
  let endPage = Math.min(totalPages, currentPage + 3);

  if (startPage > 1) {
    html += `<li><button class="pagination-btn" data-page="1">1</button></li>`;
    if (startPage > 2) html += `<li class="pagination-ellipsis">…</li>`;
  }

  for (let i = startPage; i <= endPage; i++) {
    html += `<li><button class="pagination-btn${
      i === currentPage ? " active" : ""
    }" data-page="${i}">${i}</button></li>`;
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1)
      html += `<li class="pagination-ellipsis">…</li>`;
    html += `<li><button class="pagination-btn" data-page="${totalPages}">${totalPages}</button></li>`;
  }

  // 다음 버튼
  html += `<li><button class="pagination-btn next-btn" data-page="${
    currentPage < totalPages ? currentPage + 1 : totalPages
  }" ${
    currentPage === totalPages ? "disabled" : ""
  } aria-label="Next">&gt;</button></li>`;

  html += `</ul></nav>`;
  return html;
}

// 검색 결과 없음 표시
function displayNoResults(searchTerm) {
  const resultsDiv = document.getElementById("nasa-search-results");

  resultsDiv.innerHTML = `
    <div class="no-data-message">
      <p>${
        typeof currentLanguage !== "undefined" && currentLanguage === "ko"
          ? `"${searchTerm}"에 대한 검색 결과가 없습니다.`
          : `No search results found for "${searchTerm}".`
      }</p>
      <p>${
        typeof currentLanguage !== "undefined" && currentLanguage === "ko"
          ? "다른 검색어를 시도해보세요."
          : "Try a different search term."
      }</p>

      <div class="suggestion-tags" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px;">
        <span class="suggestion-tag" onclick="searchTerm('space')" style="background:#f5f7fa;border-radius:16px;padding:6px 16px;font-size:15px;cursor:pointer;">${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "우주"
            : "Space"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('earth')" style="background:#f5f7fa;border-radius:16px;padding:6px 16px;font-size:15px;cursor:pointer;">${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "지구"
            : "Earth"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('mars')" style="background:#f5f7fa;border-radius:16px;padding:6px 16px;font-size:15px;cursor:pointer;">${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "화성"
            : "Mars"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('galaxy')" style="background:#f5f7fa;border-radius:16px;padding:6px 16px;font-size:15px;cursor:pointer;">${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "은하"
            : "Galaxy"
        }</span>
        <span class="suggestion-tag" onclick="searchTerm('nebula')" style="background:#f5f7fa;border-radius:16px;padding:6px 16px;font-size:15px;cursor:pointer;">${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "성운"
            : "Nebula"
        }</span>
      </div>
    </div>
  `;
}

// 이미지 카드 생성 (타이틀 숨김)
function createImageCard(item, index) {
  const data = item.data[0];
  const links = item.links;

  // 타이틀 숨김
  // const title = data.title || currentLanguage === "ko" ? "제목 없음" : "No Title";
  const description =
    data.description ||
    (typeof currentLanguage !== "undefined" && currentLanguage === "ko")
      ? "설명 없음"
      : "No Description";
  const date = data.date_created
    ? new Date(data.date_created).toLocaleDateString(
        typeof currentLanguage !== "undefined" && currentLanguage === "ko"
          ? "ko-KR"
          : "en-US"
      )
    : "N/A";
  const center = data.center || "N/A";
  const keywords = data.keywords || [];

  const imageUrl = links ? links[0].href : "";

  return `
    <div class="nasa-card" onclick="showImageDetail(${index})">
      <div class="nasa-card-image">
        <img src="${imageUrl}" alt="" loading="lazy" onerror="this.style.display='none';">
      </div>
      <div class="nasa-card-content">
        <!-- 타이틀 숨김 -->
        <!--<h4 class="nasa-card-title">${""}</h4>-->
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
  // 최근 검색어 저장
  saveRecentSearch(term);
  renderRecentSearches();
  currentPage = 1;
  fetchNASAImages(term);
}

// 결과 필터링 (페이지네이션 반영)
function filterResults() {
  if (!searchResults) return;
  currentPage = 1;
  displaySearchResults();
}

// 이미지 상세 정보 모달 표시
function showImageDetail(index) {
  if (!searchResults || !searchResults[index]) return;

  const item = searchResults[index];
  const data = item.data[0];
  const links = item.links;

  const title =
    data.title ||
    (typeof currentLanguage !== "undefined" && currentLanguage === "ko")
      ? "제목 없음"
      : "No Title";
  const description =
    data.description ||
    (typeof currentLanguage !== "undefined" && currentLanguage === "ko")
      ? "설명 없음"
      : "No Description";
  const date = data.date_created
    ? new Date(data.date_created).toLocaleDateString(
        typeof currentLanguage !== "undefined" && currentLanguage === "ko"
          ? "ko-KR"
          : "en-US",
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

    <div class="modal-meta">
      <div class="modal-meta-item">
        <span class="modal-meta-label">${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "날짜"
            : "Date"
        }</span>
        <span class="modal-meta-value">${date}</span>
      </div>

      <div class="modal-meta-item">
        <span class="modal-meta-label">${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "센터"
            : "Center"
        }</span>
        <span class="modal-meta-value">${center}</span>
      </div>

      ${
        location !== "N/A"
          ? `
        <div class="modal-meta-item">
          <span class="modal-meta-label">${
            typeof currentLanguage !== "undefined" && currentLanguage === "ko"
              ? "위치"
              : "Location"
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
            typeof currentLanguage !== "undefined" && currentLanguage === "ko"
              ? "촬영자"
              : "Photographer"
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
            typeof currentLanguage !== "undefined" && currentLanguage === "ko"
              ? "키워드"
              : "Keywords"
          }</span>
          <span class="modal-meta-value">${keywords.join(", ")}</span>
        </div>
      `
          : ""
      }
    </div>

    <div class="modal-actions">
      <a href="${imageUrl}" target="_blank" class="nav-btn">
        ${
          typeof currentLanguage !== "undefined" && currentLanguage === "ko"
            ? "원본 이미지 보기"
            : "View Original Image"
        }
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
