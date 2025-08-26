async function fetchAPOD() {
  const apodDiv = document.getElementById("apod-content");
  const loadingDiv = document.getElementById("apod-loading");

  try {
    const res = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`
    );
    if (!res.ok) throw new Error("APOD 호출 실패");
    const data = await res.json();

    // 로딩 숨기기
    loadingDiv.style.display = "none";
    apodDiv.style.display = "block";

    // APOD 콘텐츠 렌더링
    apodDiv.innerHTML = `
      <div class="apod-main">
        <div class="apod-image-container">
          ${
            data.media_type === "video"
              ? `<iframe src="${data.url}" frameborder="0" allowfullscreen class="apod-video"></iframe>`
              : `<img src="${data.url}" alt="${data.title}" class="apod-image" />`
          }
        </div>
        <div class="apod-info">
          <h3 class="apod-title">${data.title}</h3>
          <div class="apod-meta">
            <span class="apod-date">${data.date}</span>
            ${
              data.copyright
                ? `<span class="apod-copyright">${data.copyright}</span>`
                : ""
            }
          </div>
          <div class="apod-explanation-container">
            <p class="apod-explanation" id="apod-explanation">${data.explanation}</p>
            <button class="translate-btn" onclick="translateExplanation()">한국어로 번역</button>
          </div>
          ${
            data.hdurl && data.media_type === "image"
              ? `<a href="${data.hdurl}" target="_blank" class="apod-hd-link">고화질 이미지 보기</a>`
              : ""
          }
        </div>
      </div>
    `;

    // 통계 업데이트
    updateStats("apod", 1);
  } catch (err) {
    console.error(err);
    loadingDiv.style.display = "none";
    apodDiv.style.display = "block";
    apodDiv.innerHTML = `
      <div class="error-message">
        <p>APOD 데이터를 가져오는 중 오류가 발생했습니다.</p>
        <p>잠시 후 다시 시도해주세요.</p>
      </div>
    `;
  }
}

// 설명 번역 함수
async function translateExplanation() {
  const explanationElement = document.getElementById("apod-explanation");
  const translateBtn = document.querySelector(".translate-btn");
  
  if (!explanationElement) return;
  
  const originalText = explanationElement.textContent;
  
  try {
    translateBtn.textContent = "번역 중...";
    translateBtn.disabled = true;
    
    // Google Translate API를 사용한 간단한 번역 (실제로는 API 키가 필요)
    // 여기서는 간단한 예시로 대체
    const translatedText = await translateText(originalText);
    
    explanationElement.innerHTML = `
      <div class="translated-content">
        <div class="original-text">
          <strong>원문:</strong><br>
          ${originalText}
        </div>
        <hr style="margin: 20px 0; border-color: #0f3460;">
        <div class="translated-text">
          <strong>번역:</strong><br>
          ${translatedText}
        </div>
      </div>
    `;
    
    translateBtn.textContent = "원문 보기";
    translateBtn.onclick = () => {
      explanationElement.textContent = originalText;
      translateBtn.textContent = "한국어로 번역";
      translateBtn.onclick = translateExplanation;
    };
    
  } catch (error) {
    console.error("번역 오류:", error);
    explanationElement.innerHTML = `
      <div class="translation-error">
        <p>번역 중 오류가 발생했습니다.</p>
        <p>원문: ${originalText}</p>
      </div>
    `;
    translateBtn.textContent = "다시 시도";
    translateBtn.onclick = translateExplanation;
  } finally {
    translateBtn.disabled = false;
  }
}

// 간단한 번역 함수 (실제로는 Google Translate API 사용)
async function translateText(text) {
  // 실제 구현에서는 Google Translate API를 사용해야 합니다
  // 여기서는 간단한 예시로 대체
  const commonTerms = {
    'galaxy': '은하',
    'star': '별',
    'planet': '행성',
    'nebula': '성운',
    'constellation': '별자리',
    'telescope': '망원경',
    'satellite': '위성',
    'orbit': '궤도',
    'atmosphere': '대기',
    'surface': '표면',
    'crater': '분화구',
    'moon': '달',
    'sun': '태양',
    'earth': '지구',
    'mars': '화성',
    'jupiter': '목성',
    'saturn': '토성',
    'uranus': '천왕성',
    'neptune': '해왕성',
    'asteroid': '소행성',
    'comet': '혜성',
    'meteor': '유성',
    'black hole': '블랙홀',
    'supernova': '초신성',
    'light year': '광년',
    'universe': '우주',
    'cosmos': '우주',
    'astronomy': '천문학',
    'astronomer': '천문학자',
    'observatory': '천문대'
  };
  
  let translatedText = text;
  
  // 간단한 단어 치환
  Object.entries(commonTerms).forEach(([english, korean]) => {
    const regex = new RegExp(`\\b${english}\\b`, 'gi');
    translatedText = translatedText.replace(regex, korean);
  });
  
  // 실제 번역이 필요한 경우 Google Translate API 사용
  // 여기서는 간단한 예시로 대체
  return translatedText + "\n\n(참고: 이는 간단한 단어 치환입니다. 정확한 번역을 위해서는 Google Translate API를 사용하세요.)";
}

// 통계 업데이트 함수
function updateStats(type, count) {
  if (type === "apod") {
    document.getElementById("epic-count").textContent = count;
  }
}

fetchAPOD();
