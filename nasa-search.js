// NASA 이미지 라이브러리 검색 기능
const searchInput = document.getElementById("nasa-query");
const searchBtn = document.getElementById("nasa-search-btn");
const resultsDiv = document.getElementById("nasa-results");
const detailDiv = document.getElementById("nasa-detail");
const detailImg = document.getElementById("nasa-detail-img");
const detailTitle = document.getElementById("nasa-detail-title");
const detailDesc = document.getElementById("nasa-detail-desc");
const detailCenter = document.getElementById("nasa-detail-center");
const closeBtn = document.getElementById("nasa-close");

let currentSearchResults = [];
let isLoading = false;

// 한국어 검색어를 영어로 변환하는 간단한 매핑
const koreanToEnglish = {
  '화성': 'Mars',
  '달': 'Moon',
  '지구': 'Earth',
  '태양': 'Sun',
  '은하수': 'Milky Way',
  '은하': 'Galaxy',
  '성운': 'Nebula',
  '블랙홀': 'Black Hole',
  '소행성': 'Asteroid',
  '혜성': 'Comet',
  '우주선': 'Spacecraft',
  '위성': 'Satellite',
  '우주정거장': 'Space Station',
  '우주인': 'Astronaut',
  '별': 'Star',
  '행성': 'Planet',
  '태양계': 'Solar System',
  '외계행성': 'Exoplanet',
  '우주': 'Space',
  '천문학': 'Astronomy',
  '천체': 'Celestial',
  '우주탐사': 'Space Exploration',
  '화성탐사': 'Mars Exploration',
  '달탐사': 'Lunar Exploration',
  '화성로버': 'Mars Rover',
  '화성착륙선': 'Mars Lander',
  '화성궤도선': 'Mars Orbiter'
};

// NASA 이미지 검색
async function fetchNASAImages(query) {
  if (isLoading) return;
  
  isLoading = true;
  searchBtn.disabled = true;
  searchBtn.textContent = "검색 중...";
  
  try {
    // 한국어 검색어를 영어로 변환
    let searchQuery = query;
    if (koreanToEnglish[query]) {
      searchQuery = koreanToEnglish[query];
    }
    
    const res = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(searchQuery)}&media_type=image`
    );
    const data = await res.json();
    const items = data.collection.items;

    if (!items.length) {
      resultsDiv.innerHTML = `
        <div class="no-results">
          <p>"${query}"에 대한 검색 결과가 없습니다.</p>
          <p>다른 검색어를 시도해보세요.</p>
          <div class="suggestions">
            <p><strong>추천 검색어:</strong></p>
            <div class="suggestion-tags">
              <span class="suggestion-tag" onclick="searchSuggestion('화성')">화성</span>
              <span class="suggestion-tag" onclick="searchSuggestion('달')">달</span>
              <span class="suggestion-tag" onclick="searchSuggestion('은하수')">은하수</span>
              <span class="suggestion-tag" onclick="searchSuggestion('태양')">태양</span>
              <span class="suggestion-tag" onclick="searchSuggestion('지구')">지구</span>
            </div>
          </div>
        </div>
      `;
      return;
    }

    currentSearchResults = items;
    
    // 검색 결과 렌더링
    resultsDiv.innerHTML = `
      <div class="search-results-header">
        <h3>"${query}"에 대한 ${items.length}개의 결과</h3>
        <div class="search-filters">
          <button class="filter-btn active" data-filter="all">전체</button>
          <button class="filter-btn" data-filter="recent">최신순</button>
          <button class="filter-btn" data-filter="popular">인기순</button>
        </div>
      </div>
      <div class="nasa-results-grid">
        ${items.map((item, index) => createImageCard(item, index)).join("")}
      </div>
    `;

    // 필터 버튼 이벤트 추가
    addFilterEventListeners();
    
    // 이미지 카드 클릭 이벤트 추가
    addImageCardEventListeners();
    
  } catch (err) {
    console.error(err);
    resultsDiv.innerHTML = `
      <div class="error-message">
        <p>검색 중 오류가 발생했습니다.</p>
        <p>잠시 후 다시 시도해주세요.</p>
      </div>
    `;
  } finally {
    isLoading = false;
    searchBtn.disabled = false;
    searchBtn.textContent = "검색";
  }
}

// 이미지 카드 생성
function createImageCard(item, index) {
  const title = item.data[0].title || "제목 없음";
  const desc = item.data[0].description || "설명 없음";
  const center = item.data[0].center || "출처 없음";
  const date = item.data[0].date_created || "날짜 없음";
  const img = item.links?.[0]?.href || "";
  
  return `
    <div class="nasa-card" data-index="${index}">
      <div class="nasa-card-image">
        <img src="${img}" alt="${title}" loading="lazy" onerror="this.src='https://via.placeholder.com/200x150/cccccc/666666?text=이미지+없음'">
        <div class="nasa-card-overlay">
          <button class="view-detail-btn">자세히 보기</button>
        </div>
      </div>
      <div class="nasa-card-content">
        <h3 class="nasa-card-title">${title}</h3>
        <p class="nasa-card-center">${center}</p>
        <p class="nasa-card-date">${formatDate(date)}</p>
      </div>
    </div>
  `;
}

// 날짜 포맷팅
function formatDate(dateString) {
  if (!dateString) return "날짜 없음";
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateString;
  }
}

// 필터 이벤트 리스너 추가
function addFilterEventListeners() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // 활성 버튼 상태 변경
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // 필터링 적용
      const filter = btn.dataset.filter;
      applyFilter(filter);
    });
  });
}

// 필터 적용
function applyFilter(filter) {
  const grid = document.querySelector('.nasa-results-grid');
  const cards = Array.from(grid.children);
  
  let sortedCards = [...cards];
  
  switch (filter) {
    case 'recent':
      sortedCards.sort((a, b) => {
        const dateA = new Date(currentSearchResults[a.dataset.index].data[0].date_created || 0);
        const dateB = new Date(currentSearchResults[b.dataset.index].data[0].date_created || 0);
        return dateB - dateA;
      });
      break;
    case 'popular':
      // 간단한 인기도 계산 (설명 길이 기반)
      sortedCards.sort((a, b) => {
        const descA = currentSearchResults[a.dataset.index].data[0].description?.length || 0;
        const descB = currentSearchResults[b.dataset.index].data[0].description?.length || 0;
        return descB - descA;
      });
      break;
    default:
      // 원래 순서 유지
      break;
  }
  
  // 정렬된 카드들로 그리드 업데이트
  sortedCards.forEach(card => grid.appendChild(card));
}

// 이미지 카드 이벤트 리스너 추가
function addImageCardEventListeners() {
  const cards = document.querySelectorAll('.nasa-card');
  
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const index = parseInt(card.dataset.index);
      showImageDetail(index);
    });
  });
}

// 이미지 상세 보기
function showImageDetail(index) {
  const item = currentSearchResults[index];
  const title = item.data[0].title || "제목 없음";
  const desc = item.data[0].description || "설명 없음";
  const center = item.data[0].center || "출처 없음";
  const date = item.data[0].date_created || "날짜 없음";
  const img = item.links?.[0]?.href || "";
  
  detailImg.src = img;
  detailTitle.textContent = title;
  detailDesc.textContent = desc;
  detailCenter.textContent = `제공 기관: ${center} | 날짜: ${formatDate(date)}`;
  
  detailDiv.style.display = "block";
  document.body.style.overflow = "hidden"; // 스크롤 방지
}

// 검색 제안 클릭
function searchSuggestion(query) {
  searchInput.value = query;
  fetchNASAImages(query);
}

// 모달 닫기
function closeModal() {
  detailDiv.style.display = "none";
  document.body.style.overflow = "auto"; // 스크롤 복원
}

// 이벤트 리스너 등록
closeBtn.addEventListener("click", closeModal);

searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (query) fetchNASAImages(query);
});

// 엔터로 검색
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

// 모달 외부 클릭시 닫기
detailDiv.addEventListener("click", (e) => {
  if (e.target === detailDiv) {
    closeModal();
  }
});

// ESC 키로 모달 닫기
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && detailDiv.style.display === "block") {
    closeModal();
  }
});

// 기본 검색 실행
document.addEventListener('DOMContentLoaded', () => {
  fetchNASAImages("화성");
});
