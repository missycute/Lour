const enterBtn = document.getElementById("enterBtn");
const introScreen = document.getElementById("introScreen");
const mainPage = document.getElementById("mainPage");

const photoScatter = document.getElementById("photoScatter");

const aboutBtn = document.getElementById("aboutBtn");
const togglePlayerBtn = document.getElementById("togglePlayerBtn");

const bioModal = document.getElementById("bioModal");
const closeModalBtn = document.getElementById("closeModalBtn");

const miniPlayer = document.getElementById("miniPlayer");
const playPauseBtn = document.getElementById("playPauseBtn");
const volumeSlider = document.getElementById("volumeSlider");

const imagePool = [
  "https://xatimg.com/image/QXaTd7XhIh2t.png",
  "https://xatimg.com/image/4QXihrYOegZ3.png",
  "https://xatimg.com/image/dNiwCL7dzD9L.jpg",
  "https://xatimg.com/image/vjs10OUjli5q.png",
  "https://xatimg.com/image/zbyaRbpJBIEf.png"
];

const desktopLayout = [
  { x: -250, y: -70,  r: -14, z: 2, w: 235 },
  { x: -95,  y: -155, r: 8,   z: 4, w: 248 },
  { x: 65,   y: -55,  r: -9,  z: 5, w: 242 },
  { x: 235,  y: -120, r: 11,  z: 3, w: 228 },
  { x: 160,  y: 65,   r: -13, z: 1, w: 230 }
];

const mobileLayout = [
  { x: -105, y: -72,  r: -12, z: 2, w: 152 },
  { x: -18,  y: -132, r: 7,   z: 4, w: 160 },
  { x: 42,   y: -38,  r: -8,  z: 5, w: 158 },
  { x: 112,  y: -90,  r: 10,  z: 3, w: 148 },
  { x: 78,   y: 62,   r: -11, z: 1, w: 150 }
];

function getLayout() {
  return window.innerWidth <= 680 ? mobileLayout : desktopLayout;
}

function createPhotoCard(src, config, index) {
  const article = document.createElement("article");
  article.className = "photo-card";
  article.setAttribute("aria-label", `Photo ${index + 1}`);
  article.setAttribute("tabindex", "0");

  article.style.setProperty("--x", `${config.x}px`);
  article.style.setProperty("--y", `${config.y}px`);
  article.style.setProperty("--r", `${config.r}deg`);
  article.style.setProperty("--z", `${config.z}`);
  article.style.setProperty("--w", `${config.w}px`);

  const img = document.createElement("img");
  img.src = src;
  img.alt = `Gallery image ${index + 1}`;
  img.loading = "eager";
  img.decoding = "async";

  article.appendChild(img);
  return article;
}

function buildScatterGallery() {
  photoScatter.innerHTML = "";
  const layout = getLayout();

  imagePool.forEach((src, index) => {
    const card = createPhotoCard(src, layout[index], index);
    photoScatter.appendChild(card);
  });
}

function enterSite() {
  introScreen.classList.add("hide");

  setTimeout(() => {
    mainPage.classList.remove("hidden");
  }, 180);
}

function openBioModal() {
  bioModal.classList.add("open");
  bioModal.setAttribute("aria-hidden", "false");
}

function closeBioModal() {
  bioModal.classList.remove("open");
  bioModal.setAttribute("aria-hidden", "true");
}

enterBtn.addEventListener("click", enterSite);

enterBtn.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    enterSite();
  }
});

aboutBtn.addEventListener("click", openBioModal);
closeModalBtn.addEventListener("click", closeBioModal);

bioModal.addEventListener("click", (event) => {
  if (event.target === bioModal) {
    closeBioModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeBioModal();
  }
});

window.addEventListener("DOMContentLoaded", buildScatterGallery);
window.addEventListener("resize", buildScatterGallery);

/* YOUTUBE MINI PLAYER */
let player;
let isPlaying = false;
let playerReady = false;
let fadeInterval = null;

const SONG_ID = "0-p5EbAsxUM";

function onYouTubeIframeAPIReady() {
  player = new YT.Player("youtube-player", {
    height: "0",
    width: "0",
    videoId: SONG_ID,
    playerVars: {
      autoplay: 0,
      controls: 0,
      rel: 0,
      modestbranding: 1,
      loop: 1,
      playlist: SONG_ID
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange
    }
  });
}

window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

function onPlayerReady() {
  playerReady = true;
  player.setVolume(parseInt(volumeSlider.value, 10));
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.PLAYING) {
    isPlaying = true;
    playPauseBtn.textContent = "⏸";
  } else if (
    event.data === YT.PlayerState.PAUSED ||
    event.data === YT.PlayerState.ENDED
  ) {
    isPlaying = false;
    playPauseBtn.textContent = "▶";
  }
}

function fadeTo(targetVolume, duration = 500) {
  if (!playerReady) return;

  clearInterval(fadeInterval);

  const currentVolume = player.getVolume();
  const steps = 20;
  const stepTime = duration / steps;
  const diff = targetVolume - currentVolume;
  let currentStep = 0;

  fadeInterval = setInterval(() => {
    currentStep++;
    const newVolume = Math.round(currentVolume + (diff * currentStep / steps));
    player.setVolume(Math.max(0, Math.min(100, newVolume)));

    if (currentStep >= steps) {
      clearInterval(fadeInterval);
      player.setVolume(targetVolume);
    }
  }, stepTime);
}

function playMusicSmooth() {
  if (!playerReady) return;

  player.setVolume(0);
  player.playVideo();
  isPlaying = true;
  playPauseBtn.textContent = "⏸";
  fadeTo(parseInt(volumeSlider.value, 10), 700);
}

function pauseMusicSmooth() {
  if (!playerReady) return;

  clearInterval(fadeInterval);

  const currentVolume = player.getVolume();
  const steps = 20;
  const stepTime = 25;
  let step = 0;

  fadeInterval = setInterval(() => {
    step++;
    const nextVolume = Math.round(currentVolume - (currentVolume * step / steps));
    player.setVolume(Math.max(0, nextVolume));

    if (step >= steps) {
      clearInterval(fadeInterval);
      player.pauseVideo();
      player.setVolume(parseInt(volumeSlider.value, 10));
      isPlaying = false;
      playPauseBtn.textContent = "▶";
    }
  }, stepTime);
}

togglePlayerBtn.addEventListener("click", () => {
  const isVisible = miniPlayer.classList.toggle("show");
  miniPlayer.setAttribute("aria-hidden", isVisible ? "false" : "true");
});

playPauseBtn.addEventListener("click", () => {
  if (!playerReady) return;

  if (isPlaying) {
    pauseMusicSmooth();
  } else {
    playMusicSmooth();
  }
});

volumeSlider.addEventListener("input", () => {
  if (!playerReady) return;
  const newVolume = parseInt(volumeSlider.value, 10);
  player.setVolume(newVolume);
});

/* Disable right click */
document.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});
