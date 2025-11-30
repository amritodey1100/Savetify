// Savetify Logic

// --- State Management ---
const MOODS = [
  { name: "Happy", color: "var(--mood-happy)" },
  { name: "Sad", color: "var(--mood-sad)" },
  { name: "Chill", color: "var(--mood-chill)" },
  { name: "Heartbreak", color: "var(--mood-heartbreak)" },
  { name: "Rainy", color: "var(--mood-rainy)" },
  { name: "Energetic", color: "var(--mood-energetic)" },
];

function getSongs() {
  return JSON.parse(localStorage.getItem("savetify_songs")) || [];
}

function saveSongs(songs) {
  localStorage.setItem("savetify_songs", JSON.stringify(songs));
}

// --- Logic ---

function extractEmbedUrl(input) {
  if (!input) return null;

  // Handle iframe code (robust regex for src)
  if (input.includes("<iframe")) {
    const srcMatch = input.match(/src=["']([^"']+)["']/);
    return srcMatch ? srcMatch[1] : null;
  }

  // Handle direct links
  if (input.includes("open.spotify.com")) {
    // Remove query parameters
    let cleanUrl = input.split("?")[0];

    // If it's already an embed link, return it
    if (cleanUrl.includes("/embed/")) {
      return cleanUrl;
    }

    // Convert to embed URL
    if (cleanUrl.includes("/track/")) {
      return cleanUrl.replace("/track/", "/embed/track/");
    } else if (cleanUrl.includes("/playlist/")) {
      return cleanUrl.replace("/playlist/", "/embed/playlist/");
    } else if (cleanUrl.includes("/album/")) {
      return cleanUrl.replace("/album/", "/embed/album/");
    }
  }

  return input; // Fallback
}

function saveSong() {
  const urlInput = document.getElementById("song-url");
  const moodInput = document.getElementById("song-mood");
  const saveBtn = document.querySelector(".btn-primary");

  const rawUrl = urlInput.value.trim();
  if (!rawUrl) {
    alert("Please enter a Spotify URL");
    return;
  }

  const embedUrl = extractEmbedUrl(rawUrl);
  if (!embedUrl) {
    alert("Invalid Spotify Link");
    return;
  }

  // Animation feedback
  saveBtn.innerText = "Saving...";

  setTimeout(() => {
    const newSong = {
      id: Date.now(),
      embedUrl: embedUrl,
      mood: moodInput.value,
      date: new Date().toISOString(),
    };

    const songs = getSongs();
    songs.unshift(newSong); // Add to top
    saveSongs(songs);

    urlInput.value = "";
    saveBtn.innerText = "Save Song";

    // Switch to timeline with a slight delay for effect
    switchTab("timeline");
  }, 600);
}

// --- Rendering ---

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function createSongCard(song, showMood = true) {
  const moodObj = MOODS.find((m) => m.name === song.mood);
  // Use a fallback background if variable logic fails in JS context,
  // but we rely on CSS classes mostly.
  // Here we will inline the background style for the tag.

  return `
        <div class="song-card">
            <div class="song-header">
                <span>${formatDate(song.date)}</span>
                ${
                  showMood
                    ? `<span class="mood-tag" style="background:${
                        moodObj ? moodObj.color : "#eee"
                      }">${song.mood}</span>`
                    : ""
                }
            </div>
            <iframe src="${
              song.embedUrl
            }" height="80" allow="encrypted-media" loading="lazy"></iframe>
        </div>
    `;
}

function renderMoods() {
  const grid = document.getElementById("mood-grid");
  grid.innerHTML = MOODS.map(
    (mood, index) => `
        <div class="mood-card" 
             style="background: ${mood.color}; animation-delay: ${
      index * 0.05
    }s" 
             onclick="openMoodDetail('${mood.name}')">
            ${mood.name}
        </div>
    `
  ).join("");
}

function openMoodDetail(moodName) {
  const songs = getSongs().filter((s) => s.mood === moodName);
  const container = document.getElementById("mood-songs-list");
  document.getElementById("selected-mood-title").innerText = moodName;

  if (songs.length === 0) {
    container.innerHTML =
      '<p class="text-center" style="opacity:0.5; margin-top:2rem;">No songs saved for this mood yet.</p>';
  } else {
    container.innerHTML = songs
      .map(
        (s, i) => `
            <div style="animation: fadeIn 0.5s ease forwards; animation-delay: ${
              i * 0.1
            }s; opacity: 0; transform: translateY(10px);">
                ${createSongCard(s, false)}
            </div>
        `
      )
      .join("");
  }

  // Manually switch views for detail
  document
    .querySelectorAll(".view")
    .forEach((el) => el.classList.remove("active"));
  document.getElementById("mood-detail-view").classList.add("active");
  window.scrollTo(0, 0);
}

function showMoods() {
  switchTab("mood");
}

function renderTimeline() {
  const songs = getSongs();
  const container = document.getElementById("timeline-list");

  if (songs.length === 0) {
    container.innerHTML =
      '<p class="text-center" style="opacity:0.5; margin-top:2rem;">No songs saved yet. Go add some!</p>';
  } else {
    container.innerHTML = songs
      .map(
        (s, i) => `
            <div style="animation: fadeIn 0.5s ease forwards; animation-delay: ${
              i * 0.1
            }s; opacity: 0; transform: translateY(10px);">
                ${createSongCard(s, true)}
            </div>
        `
      )
      .join("");
  }
}

// --- Navigation ---

function switchTab(tabName) {
  // Update Nav UI
  document
    .querySelectorAll(".nav-btn")
    .forEach((btn) => btn.classList.remove("active"));

  const btnIndex = tabName === "add" ? 0 : tabName === "mood" ? 1 : 2;
  document.querySelectorAll(".nav-btn")[btnIndex].classList.add("active");

  // Update View
  document
    .querySelectorAll(".view")
    .forEach((el) => el.classList.remove("active"));

  if (tabName === "add") {
    document.getElementById("add-view").classList.add("active");
  } else if (tabName === "mood") {
    document.getElementById("mood-view").classList.add("active");
    renderMoods();
  } else if (tabName === "timeline") {
    document.getElementById("timeline-view").classList.add("active");
    renderTimeline();
  }

  window.scrollTo(0, 0);
}

// --- Scroll Effect ---
window.addEventListener("scroll", () => {
  const header = document.querySelector("header");
  if (window.scrollY > 10) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
});

// Init
document.addEventListener("DOMContentLoaded", () => {
  renderMoods();
});
