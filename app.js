
let channels = [
  {name:"Somoy TV",category:"News",logo:"সময়",url:""},
  {name:"Jamuna TV",category:"News",logo:"যমুনা",url:""},
  {name:"Channel 24",category:"News",logo:"24",url:""},
  {name:"Independent TV",category:"News",logo:"ITV",url:""},
  {name:"Ekattor TV",category:"News",logo:"71",url:""},
  {name:"ATN News",category:"News",logo:"ATN",url:""},
  {name:"NTV",category:"Entertainment",logo:"NTV",url:""},
  {name:"ZOOM TV",category:"Entertainment",logo:"ZOOM",url:""},
  {name:"Channel i",category:"Entertainment",logo:"Ci",url:""},
  {name:"RTV",category:"Entertainment",logo:"RTV",url:""},
  {name:"Banglavision",category:"Entertainment",logo:"BV",url:""},
  {name:"Deepto TV",category:"Entertainment",logo:"D",url:""},
  {name:"Maasranga TV",category:"Entertainment",logo:"M",url:""},
  {name:"BTV",category:"Entertainment",logo:"BTV",url:""},
  {name:"GTV",category:"Sports",logo:"GTV",url:""},
  {name:"T Sports",category:"Sports",logo:"TS",url:""},
  {name:"Cricket Live",category:"Cricket",logo:"🏏",url:""},
  {name:"Football Live",category:"Football",logo:"⚽",url:""}
];

// MRM LIVE TV - MANUAL MATCH STREAM LINKS
// Add approved video links here using the match event ID.
const matchStreams = {
  // "2630302": {
  //   status: "LIVE",
  //   url: "YOUR_AUTHORIZED_STREAM_URL"
  // }
};

let currentCategory = "All";
let selectedChannel = null;
let channelListScrollY = 0;
let currentHls = null;

let favorites = JSON.parse(
  localStorage.getItem("mrmFavorites") || "[]"
);

function renderChannels(list) {
  const grid = document.getElementById("channels");
  const empty = document.getElementById("empty");

  grid.innerHTML = "";
  document.getElementById("channelCount").textContent =
    list.length + " Channels";

  empty.hidden = list.length !== 0;

  list.forEach(channel => {
    const card = document.createElement("div");
    card.className = "channel-card";

    const logo = document.createElement("div");
    logo.className = "channel-logo";
    logo.textContent = channel.logo;

    const title = document.createElement("h3");
    title.textContent = channel.name;

    const category = document.createElement("p");
    category.textContent = channel.category;

    card.append(logo, title, category);
    card.addEventListener("click", () => openChannel(channel));

    grid.appendChild(card);
  });
}

function filterChannels(category, button) {
  currentCategory = category;

  document.querySelectorAll(".categories button")
    .forEach(btn => btn.classList.remove("active"));

  button.classList.add("active");
  searchChannels();
}

function searchChannels() {
  const query = document.getElementById("searchInput")
    .value.toLowerCase().trim();

  const filtered = channels.filter(channel => {
    const categoryMatch =
      currentCategory === "All" ||
      (currentCategory === "Cricket" && channel.category === "Cricket") ||
      (currentCategory === "Football" && channel.category === "Football") ||
      channel.category === currentCategory;

    const searchMatch =
      channel.name.toLowerCase().includes(query);

    return categoryMatch && searchMatch;
  });

  renderChannels(filtered);
}

function toggleSearch() {
  const box = document.getElementById("searchBox");
  box.classList.toggle("show");

  if (box.classList.contains("show")) {
    document.getElementById("searchInput").focus();
  }
}

function openChannel(channel) {
  if (channel.name === "Cricket Live") {
    openMatches("Cricket");
    return;
  }

  if (channel.name === "Football Live") {
    openMatches("Football");
    return;
  }

  selectedChannel = channel;
  channelListScrollY = window.scrollY;

  document.getElementById("homeScreen").hidden = true;
  document.getElementById("categories").hidden = true;
  document.getElementById("searchBox").hidden = true;
  document.getElementById("playerScreen").hidden = false;

  document.getElementById("playingChannel").textContent = channel.name;
  document.getElementById("playingCategory").textContent = channel.category;

  updateFavoriteButton();
  renderPlayerChannels();

  const player = document.getElementById("tvPlayer");
  const frame = document.getElementById("tvFrame");

  if (currentHls) {
    currentHls.destroy();
    currentHls = null;
  }

  player.pause();
  player.removeAttribute("src");
  player.load();

  frame.hidden = true;
  frame.src = "about:blank";

  if (channel.url) {
    const url = channel.url.trim();
    const isHls = /\.m3u8(?:$|\?)/i.test(url);
    const isMp4 = /\.mp4(?:$|\?)/i.test(url);

    if (isHls || isMp4) {
      frame.hidden = true;
      player.hidden = false;

      if (isHls && window.Hls && Hls.isSupported()) {
        currentHls = new Hls();
        currentHls.loadSource(url);
        currentHls.attachMedia(player);
        currentHls.on(Hls.Events.MANIFEST_PARSED, () => {
          player.play().catch(() => {});
        });
      } else if (isHls && player.canPlayType("application/vnd.apple.mpegurl")) {
        player.src = url;
        player.play().catch(() => {});
      } else if (isMp4) {
        player.src = url;
        player.play().catch(() => {
          alert("ভিডিও চালু করা যায়নি। লিংকটি পরীক্ষা করুন।");
        });
      } else {
        alert("এই ব্রাউজারে M3U8 চালানো যাচ্ছে না।");
      }
    } else {
      player.hidden = true;
      frame.hidden = false;
      frame.src = url;
    }
  } else if (channel.name === "Somoy TV") {
    window.open("https://toffeelive.com/watch/Xi_Ga5oBNnOkwJLWkhKP", "_blank");
    return;
  } else if (channel.name === "ZOOM TV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.zoomtventertainment.com/live-tv";
  } else if (channel.name === "Jamuna TV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube.com/embed/live_stream?channel=UCN6sm8iHiPd0cnoUardDAnw";
  } else if (channel.name === "Independent TV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube-nocookie.com/embed/-GpTbaAbX5w?autoplay=1&mute=0";
  } else if (channel.name === "Channel 24") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube.com/embed/live_stream?channel=UCHLqIOMPk20w-6cFgkA90jw";
  } else if (channel.name === "Ekattor TV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube.com/embed/live_stream?channel=UCtqvtAVmad5zywaziN6CbfA";
  } else if (channel.name === "NTV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube-nocookie.com/embed/bzkwxuW8Z4k?autoplay=1&mute=0";
  } else if (channel.name === "Channel i") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube-nocookie.com/embed/uhdm0-5w6NQ?autoplay=1&mute=0";
  } else if (channel.name === "RTV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube-nocookie.com/embed/QPznOv9g7fM?autoplay=1&mute=0";
  } else if (channel.name === "ATN News") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.youtube.com/embed/live_stream?channel=UCKlhfq1ILoAFav7iw5iCnfA";
  } else if (channel.name === "Deepto TV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://www.deeptoplay.com/live-tvs/deepto-tv-live";
  } else if (channel.name === "Maasranga TV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://maasranga.tv/live-streaming/";
  } else if (channel.name === "GTV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://gazitv.com/live/";
  } else if (channel.name === "BTV") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://btvlive.gov.bd/";
  } else if (channel.name === "Cricket Live" || channel.name === "Football Live") {
    player.hidden = true;
    frame.hidden = false;
    frame.src = "https://toffeelive.com/bn";
  } else if (channel.url) {
    frame.hidden = true;
    player.hidden = false;
    player.src = channel.url;
    player.play().catch(() => {
      alert("ভিডিও চালু করা যায়নি। স্ট্রিমটি পরীক্ষা করুন।");
    });
  } else {
    player.hidden = false;
    alert("এই চ্যানেলের অনুমোদিত লাইভ স্ট্রিম এখনো যোগ করা হয়নি।");
  }

  window.scrollTo(0, 0);
}

function closePlayer() {
  const player = document.getElementById("tvPlayer");
  const frame = document.getElementById("tvFrame");

  if (currentHls) {
    currentHls.destroy();
    currentHls = null;
  }

  player.pause();
  player.removeAttribute("src");
  player.load();
  player.hidden = false;

  frame.src = "about:blank";
  frame.hidden = true;

  document.getElementById("playerScreen").hidden = true;

  if (window.matchPlayerReturn) {
    window.matchPlayerReturn = false;
    document.getElementById("matchScreen").hidden = false;
    window.scrollTo(0, 0);
    return;
  }

  document.getElementById("homeScreen").hidden = false;
  document.getElementById("categories").hidden = false;
  document.getElementById("searchBox").hidden = false;

  requestAnimationFrame(() => {
    window.scrollTo(0, channelListScrollY);
  });
}

function toggleFavorite() {
  if (!selectedChannel) return;

  const name = selectedChannel.name;

  if (favorites.includes(name)) {
    favorites = favorites.filter(item => item !== name);
  } else {
    favorites.push(name);
  }

  localStorage.setItem(
    "mrmFavorites",
    JSON.stringify(favorites)
  );

  updateFavoriteButton();
}

function updateFavoriteButton() {
  const button = document.getElementById("favoriteButton");

  if (!selectedChannel) return;

  const saved = favorites.includes(selectedChannel.name);

  button.textContent = saved
    ? "♥ Added to Favourite"
    : "♡ Add to Favourite";
}

function renderPlayerChannels() {
  const list = document.getElementById("playerChannelList");
  if (!list) return;

  list.innerHTML = "";

  channels.forEach(channel => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "player-channel-card";

    if (selectedChannel && channel.name === selectedChannel.name) {
      card.classList.add("active");
    }

    const logo = document.createElement("span");
    logo.className = "player-channel-logo";
    logo.textContent = channel.logo || channel.name.slice(0, 2);

    const details = document.createElement("span");
    details.className = "player-channel-details";

    const name = document.createElement("strong");
    name.textContent = channel.name;

    const category = document.createElement("small");
    category.textContent = channel.category;

    details.append(name, category);
    card.append(logo, details);
    card.addEventListener("click", () => openChannel(channel));
    list.appendChild(card);
  });
}


async function openMatches(sport) {
  document.getElementById("homeScreen").hidden = true;
  document.getElementById("categories").hidden = true;
  document.getElementById("searchBox").hidden = true;
  document.getElementById("playerScreen").hidden = true;
  document.getElementById("matchScreen").hidden = false;

  document.getElementById("matchTitle").textContent =
    sport === "Cricket" ? "LIVE CRICKET 🏏" : "LIVE FOOTBALL ⚽";

  const list = document.getElementById("matchList");
  const status = document.getElementById("matchStatus");
  list.innerHTML = "";
  status.textContent = "অনলাইন থেকে ম্যাচের তালিকা আনা হচ্ছে...";

  try {
    let events = [];

    if (sport === "Cricket") {
      const response = await fetch(
        "http://127.0.0.1:8000/?sport=Cricket"
      );

      if (!response.ok) {
        throw new Error("Local Cricket API failed");
      }

      const data = await response.json();
      events = data.events || [];
    } else {
      const response = await fetch(
        "https://www.thesportsdb.com/api/v1/json/123/eventsnextleague.php?id=4328"
      );

      if (!response.ok) throw new Error("Football API request failed");

      const data = await response.json();
      events = data.events || [];
    }

    const now = Date.now();
    const startLimit = now - 24 * 60 * 60 * 1000;
    const endLimit = now + 72 * 60 * 60 * 1000;

    const uniqueMatches = new Map();

    events.forEach(event => {
      if (!event.strTimestamp) return;

      const raw = event.strTimestamp;
      const timestamp = /Z$|[+-]\d{2}:\d{2}$/.test(raw)
        ? raw : raw + "Z";

      const date = new Date(timestamp);
      const time = date.getTime();

      if (Number.isNaN(time) || time < startLimit || time > endLimit) {
        return;
      }

      const key = event.idEvent ||
        event.strHomeTeam + "-" + event.strAwayTeam + "-" + raw;

      if (!uniqueMatches.has(key)) {
        uniqueMatches.set(key, {event, date, time});
      }
    });

    const matches = [...uniqueMatches.values()]
      .sort((a, b) => a.time - b.time);

    list.innerHTML = "";

    if (!matches.length) {
      status.textContent = "আগামী ৩ দিনের কোনো ম্যাচের তথ্য পাওয়া যায়নি।";
      return;
    }

    const formatter = new Intl.DateTimeFormat("bn-BD", {
      timeZone: "Asia/Dhaka",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });

    matches.forEach(({event, date, time}) => {
      const card = document.createElement("article");
      card.className = "match-card";

      const teams = document.createElement("h3");
      teams.textContent =
        (event.strHomeTeam || "TBA") + " vs " +
        (event.strAwayTeam || "TBA");

      const league = document.createElement("p");
      league.textContent = event.strLeague || "";

      const when = document.createElement("p");
      when.textContent = "সময়: " + formatter.format(date);

      const venue = document.createElement("p");
      venue.textContent = event.strVenue
        ? "ভেন্যু: " + event.strVenue
        : "";

      const badge = document.createElement("span");
      badge.className = "match-status";

      const id = String(event.idEvent || "");
      const stream = matchStreams[id];
      const apiStatus = (event.strStatus || "").trim().toUpperCase();

      const finished = /^(FT|AET|PEN|FINISHED|FULL TIME|ENDED)$/.test(apiStatus);
      const live = /^(LIVE|IN PLAY|1H|2H|HT|ET|BT|P|Q1|Q2|Q3|Q4|INNINGS BREAK|1ST INNINGS|2ND INNINGS)$/.test(apiStatus);

      let matchState = "UNKNOWN";

      if (stream && ["LIVE", "UPCOMING", "FINISHED"].includes(stream.status)) {
        matchState = stream.status;
      } else if (finished) {
        matchState = "FINISHED";
      } else if (live) {
        matchState = "LIVE";
      } else if ((apiStatus === "NS" || apiStatus === "NOT STARTED") && time >= now) {
        matchState = "UPCOMING";
      }

      badge.textContent = matchState === "LIVE"
        ? "● LIVE" : matchState;
      badge.classList.add(
        matchState === "LIVE" ? "live" :
        matchState === "FINISHED" ? "finished" :
        matchState === "UPCOMING" ? "upcoming" : "unknown"
      );

      card.append(teams, league, when, venue, badge);

      if (matchState === "LIVE" && stream && stream.url) {
        card.style.cursor = "pointer";
        card.addEventListener("click", () => {
          openMatchStream(event, stream);
        });

        const watch = document.createElement("button");
        watch.className = "watch-live-button";
        watch.textContent = "▶ WATCH NOW";
        watch.addEventListener("click", (e) => {
          e.stopPropagation();
          openMatchStream(event, stream);
        });
        card.appendChild(watch);
      } else if (matchState === "LIVE") {
        const note = document.createElement("p");
        note.className = "broadcast-note";
        note.textContent = "লাইভ ভিডিও লিংক এখনো যোগ করা হয়নি।";
        card.appendChild(note);
      }

      list.appendChild(card);
    });

    status.textContent = matches.length + " টি ম্যাচ পাওয়া গেছে";
  } catch (error) {
    console.error("MATCH ERROR:", error);
    status.textContent =
      "সমস্যা: " + (error.message || String(error));
  }
}

function openMatchStream(event, stream) {
  if (!stream || stream.status !== "LIVE" || !stream.url) return;

  let url;
  try {
    url = new URL(stream.url);
  } catch {
    alert("ভিডিও লিংকটি সঠিক নয়।");
    return;
  }

  if (url.protocol !== "https:") {
    alert("নিরাপত্তার জন্য HTTPS ভিডিও লিংক ব্যবহার করো।");
    return;
  }

  window.matchPlayerReturn = true;

  document.getElementById("matchScreen").hidden = true;
  document.getElementById("homeScreen").hidden = true;
  document.getElementById("categories").hidden = true;
  document.getElementById("searchBox").hidden = true;
  document.getElementById("playerScreen").hidden = false;

  document.getElementById("playingChannel").textContent =
    (event.strHomeTeam || "TBA") + " vs " + (event.strAwayTeam || "TBA");
  document.getElementById("playingCategory").textContent =
    event.strLeague || "LIVE MATCH";

  const player = document.getElementById("tvPlayer");
  const frame = document.getElementById("tvFrame");

  player.pause();
  player.removeAttribute("src");
  player.load();

  frame.src = "about:blank";
  frame.hidden = true;
  player.hidden = true;

  const isDirectVideo = /\.(mp4|m3u8)(\?|$)/i.test(url.href);

  if (isDirectVideo) {
    player.hidden = false;
    player.src = url.href;
    player.play().catch(() => {
      alert("ভিডিও চালু হয়নি। লিংকটি পরীক্ষা করো।");
    });
  } else {
    if (/youtube\.com\/watch/.test(url.href)) {
      const videoId = url.searchParams.get("v");
      if (videoId) {
        url = new URL("https://www.youtube-nocookie.com/embed/" + videoId + "?autoplay=1");
      }
    } else if (/youtu\.be\//.test(url.href)) {
      const videoId = url.pathname.slice(1);
      if (videoId) {
        url = new URL("https://www.youtube-nocookie.com/embed/" + videoId + "?autoplay=1");
      }
    }

    frame.hidden = false;
    frame.src = url.href;
  }

  window.scrollTo(0, 0);
}

function closeMatches() {
  document.getElementById("matchScreen").hidden = true;
  document.getElementById("homeScreen").hidden = false;
  document.getElementById("categories").hidden = false;
  document.getElementById("searchBox").hidden = false;
  searchChannels();
  window.scrollTo(0, 0);
}


function renderAds(ads) {
  const container = document.getElementById("adContainer");
  if (!container) return;

  container.replaceChildren();

  const activeAds = Array.isArray(ads)
    ? ads.filter(ad => ad && ad.enabled === true)
    : [];

  if (!activeAds.length) {
    container.hidden = true;
    return;
  }

  activeAds.forEach(ad => {
    try {
      const imageUrl = new URL(ad.imageUrl);
      const targetUrl = new URL(ad.targetUrl);

      if (imageUrl.protocol !== "https:" ||
          targetUrl.protocol !== "https:") return;

      const link = document.createElement("a");
      link.href = targetUrl.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.title = ad.title || "Advertisement";

      link.addEventListener("click", () => {
        if (ad.id) {
          fetch("/.netlify/functions/stats", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event: "click", adId: String(ad.id) })
          }).catch(() => {});
        }
      });

      const image = document.createElement("img");
      image.src = imageUrl.href;
      image.alt = ad.title || "Advertisement";
      image.loading = "lazy";

      link.append(image);
      container.append(link);
    } catch {
      // ভুল URL-এর বিজ্ঞাপন দেখানো হবে না
    }
  });

  container.hidden = container.childElementCount === 0;
}

async function loadChannels() {
  try {
    const response = await fetch("/.netlify/functions/channels");
    if (!response.ok) throw new Error("লোড হয়নি");

    const data = await response.json();
    if (Array.isArray(data.channels)) {
      channels = data.channels;
    }
    renderAds(data.ads);
  } catch (error) {
    console.log("অনলাইন তালিকা পাওয়া যায়নি; আগের তালিকা ব্যবহার হচ্ছে।");
  }

  searchChannels();
  if (selectedChannel) renderPlayerChannels();
}

if (!sessionStorage.getItem("mrmVisitCounted")) {
  sessionStorage.setItem("mrmVisitCounted", "1");
  fetch("/.netlify/functions/stats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "visit" })
  }).catch(() => {});
}

loadChannels();
