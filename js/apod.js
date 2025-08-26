// APOD (Astronomy Picture of the Day) 데이터 가져오기
let apodData = null;

/**
 * Fetches the Astronomy Picture of the Day (APOD) from NASA's API.
 * See: https://api.nasa.gov/planetary/apod
 *
 * Query parameters supported by the API:
 * - date: YYYY-MM-DD (default: today)
 * - start_date: YYYY-MM-DD (for range queries)
 * - end_date: YYYY-MM-DD (for range queries)
 * - count: int (random images, cannot be used with date or start_date/end_date)
 * - thumbs: bool (if true, returns video thumbnail URL)
 * - api_key: string (required)
 *
 * This implementation fetches today's APOD.
 */
async function fetchAPOD() {
  const loadingDiv = document.querySelector("#apod .loading-spinner");
  const contentDiv = document.getElementById("apod-content");

  try {
    // Fetch today's APOD
    const res = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`
    );

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    apodData = await res.json();
    console.log("APOD data loaded:", apodData);

    // Hide loading spinner and show content
    loadingDiv.style.display = "none";
    contentDiv.style.display = "block";

    // Display APOD
    displayAPOD();

    // Update stats (APOD is counted as 1)
    updateStats("apod", 1);
  } catch (err) {
    console.error("APOD fetch error:", err);
    loadingDiv.style.display = "none";
    contentDiv.innerHTML = `
      <div class="error-message">
        <p>${
          currentLanguage === "ko"
            ? "APOD 데이터를 불러오는 중 오류가 발생했습니다."
            : "Error occurred while loading APOD data."
        }</p>
        <p>${err.message}</p>
      </div>
    `;
  }
}

/**
 * Displays the APOD data in the #apod-content element.
 * Handles both image and video types, and shows copyright if available.
 */
function displayAPOD() {
  if (!apodData) return;

  const contentDiv = document.getElementById("apod-content");

  let mediaElement = "";
  let imageCheckInfo = "";

  if (apodData.media_type === "video") {
    // If APOD is a video, embed it
    mediaElement = `<iframe class="apod-video" src="${apodData.url}" frameborder="0" allowfullscreen></iframe>`;
    imageCheckInfo = `<div class="apod-image-check" style="color:#888;font-size:0.95em;margin-top:0.5em;">
      ${
        currentLanguage === "ko"
          ? "오늘의 APOD는 영상입니다."
          : "Today's APOD is a video."
      }
    </div>`;
  } else {
    // If APOD is an image
    const imageUrl = apodData.url || apodData.hdurl;
    if (imageUrl) {
      // Show image and check load status
      mediaElement = `<img class="apod-image" src="${imageUrl}" alt="${
        apodData.title
      }" loading="lazy"
        onload="document.getElementById('apod-image-check').textContent='${
          currentLanguage === "ko"
            ? "이미지 로드 성공"
            : "Image loaded successfully"
        }'; document.getElementById('apod-image-check').style.color='#28a745';"
        onerror="document.getElementById('apod-image-check').textContent='${
          currentLanguage === "ko" ? "이미지 로드 실패" : "Image failed to load"
        }'; document.getElementById('apod-image-check').style.color='#dc3545'; this.style.display='none'; console.error('APOD image failed to load:', imageUrl);"
      >`;
      imageCheckInfo = `<div id="apod-image-check" class="apod-image-check" style="color:#888;font-size:0.95em;margin-top:0.5em;">
        ${
          currentLanguage === "ko"
            ? "이미지 로드 상태: 확인 중..."
            : "Image load status: checking..."
        }
      </div>`;
    } else {
      // No image available
      mediaElement = `<div class="no-image-message">${
        currentLanguage === "ko"
          ? "오늘은 이미지가 없네요ㅠㅠ"
          : "Unable to load image"
      }</div>`;
      // imageCheckInfo = `<div class="apod-image-check" style="color:#c00;font-size:0.95em;margin-top:0.5em;">
      //   ${
      //     currentLanguage === "ko"
      //       ? "이미지 URL이 없습니다."
      //       : "No image URL available."
      //   }
      // </div>`;
    }
  }

  // Copyright info (optional)
  const copyrightInfo = apodData.copyright
    ? `<span class="apod-copyright">© ${apodData.copyright}</span>`
    : "";

  contentDiv.innerHTML = `
    <div class="apod-main">
      <div class="apod-image-container">
        ${mediaElement}
        ${imageCheckInfo}
      </div>
      
      <div class="apod-info">
        <h1 class="apod-title">${apodData.title}</h1>
        
        <div class="apod-meta">
          <span class="apod-date">${formatDate(apodData.date)}</span>
          ${copyrightInfo}
        </div>
        
        <div class="apod-explanation-container">
          <p class="apod-explanation" id="apod-explanation">${
            apodData.explanation
          }</p>
        </div>
        
        ${
          apodData.hdurl
            ? `<a href="${apodData.hdurl}" target="_blank" class="apod-hd-link">
                ${
                  currentLanguage === "ko"
                    ? "고화질 이미지 보기"
                    : "View High Resolution Image"
                }
               </a>`
            : ""
        }
      </div>
    </div>
  `;
}

/**
 * Formats a date string (YYYY-MM-DD) to a localized, human-readable string.
 * @param {string} dateString
 * @returns {string}
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString(currentLanguage === "ko" ? "ko-KR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

/**
 * Updates the statistics counter for APOD or other types.
 * @param {string} type
 * @param {number} count
 */
function updateStats(type, count) {
  const countElement = document.getElementById(`${type}-count`);
  if (countElement) {
    countElement.textContent = count;
  }
}

// Expose displayAPOD globally (for language switching, etc)
window.displayAPOD = displayAPOD;

// Fetch APOD on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  fetchAPOD();
});
