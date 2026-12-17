const API = "/.netlify/functions/admin";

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
let editingIndex = -1;
let ads = [];
let editingAdIndex = -1;

const $ = id => document.getElementById(id);
const message = text => $("message").textContent = text;

async function request(action, data = {}) {
  const response = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...data })
  });

  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "সমস্যা হয়েছে");
  return result;
}

async function loadChannels() {
  const response = await fetch(API);
  if (!response.ok) throw new Error("চ্যানেল লোড হয়নি");
  const data = await response.json();
  if (Array.isArray(data.channels)) channels = data.channels;
  if (Array.isArray(data.ads)) ads = data.ads;

  const stats = data.stats || { visitors: 0, adClicks: {} };
  $("totalVisitors").textContent = Number(stats.visitors) || 0;
  const totalClicks = Object.values(stats.adClicks || {})
    .reduce((sum, value) => sum + (Number(value) || 0), 0);
  $("totalAdClicks").textContent = totalClicks;

  const daily = stats.daily || {};
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const getPart = type =>
    dateParts.find(part => part.type === type).value;

  const today = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
  const todayData = daily[today] || { visitors: 0, adClicks: {} };

  const countClicks = data =>
    Object.values(data.adClicks || {}).reduce(
      (sum, value) => sum + (Number(value) || 0), 0
    );

  $("todayVisitors").textContent = Number(todayData.visitors) || 0;
  $("todayAdClicks").textContent = countClicks(todayData);

  const dailyBox = $("dailyStats");
  dailyBox.replaceChildren();

  for (let offset = 0; offset < 7; offset++) {
    const date = new Date(Date.UTC(
      Number(getPart("year")),
      Number(getPart("month")) - 1,
      Number(getPart("day")) - offset
    ));

    const key = date.toISOString().slice(0, 10);
    const entry = daily[key] || { visitors: 0, adClicks: {} };

    const item = document.createElement("p");
    item.textContent =
      `${key} — ভিজিটর: ${Number(entry.visitors) || 0}` +
      ` | বিজ্ঞাপন ক্লিক: ${countClicks(entry)}`;

    dailyBox.append(item);
  }

  const clickBox = $("adClickStats");
  clickBox.replaceChildren();

  if (!ads.length) {
    clickBox.textContent = "কোনো বিজ্ঞাপন নেই";
  } else {
    ads.forEach(ad => {
      const item = document.createElement("p");
      const clicks = Number((stats.adClicks || {})[ad.id]) || 0;
      item.textContent = `${ad.title || "বিজ্ঞাপন"}: ${clicks} ক্লিক`;
      clickBox.append(item);
    });
  }

  render();
  renderAds();
}

function render() {
  $("channelList").replaceChildren();

  channels.forEach((channel, index) => {
    const item = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = channel.name;

    const details = document.createElement("p");
    details.textContent = channel.category;

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => editChannel(index);

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => {
      if (confirm("এই চ্যানেলটি মুছবে?")) {
        channels.splice(index, 1);
        render();
      }
    };

    item.append(title, details, edit, remove);
    $("channelList").append(item);
  });
}

function clearForm() {
  ["name", "category", "logo", "url"].forEach(id => $(id).value = "");
  editingIndex = -1;
  $("formTitle").textContent = "নতুন চ্যানেল যোগ";
  $("saveOne").textContent = "চ্যানেল যোগ করুন";
  $("cancelEdit").hidden = true;
}

function editChannel(index) {
  const channel = channels[index];
  $("name").value = channel.name;
  $("category").value = channel.category;
  $("logo").value = channel.logo || "";
  $("url").value = channel.url || "";
  editingIndex = index;
  $("formTitle").textContent = "চ্যানেল পরিবর্তন";
  $("saveOne").textContent = "পরিবর্তন যোগ করুন";
  $("cancelEdit").hidden = false;
  window.scrollTo(0, 0);
}

$("loginBtn").onclick = async () => {
  try {
    await request("login", { password: $("password").value });
    $("password").value = "";
    $("loginBox").hidden = true;
    $("panel").hidden = false;
    $("logoutBtn").hidden = false;
    await loadChannels();
    message("লগইন সফল");
  } catch (error) {
    message(error.message);
  }
};

$("saveOne").onclick = () => {
  const channel = {
    name: $("name").value.trim(),
    category: $("category").value.trim(),
    logo: $("logo").value.trim(),
    url: $("url").value.trim()
  };

  if (!channel.name || !channel.category) {
    message("নাম ও ক্যাটাগরি লিখুন");
    return;
  }

  if (editingIndex >= 0) {
    channels[editingIndex] = channel;
  } else {
    channels.push(channel);
  }

  clearForm();
  render();
  message("পরিবর্তন হয়েছে। অনলাইনে রাখতে Save চাপুন।");
};

$("cancelEdit").onclick = clearForm;

$("saveAll").onclick = async () => {
  try {
    await request("save-channels", { channels });
    message("সব চ্যানেল অনলাইনে Save হয়েছে");
  } catch (error) {
    message(error.message);
  }
};

$("logoutBtn").onclick = async () => {
  try {
    await request("logout");
  } finally {
    $("panel").hidden = true;
    $("loginBox").hidden = false;
    $("logoutBtn").hidden = true;
    clearForm();
    render();
    message("Logout হয়েছে");
  }
};


function renderAds() {
  const list = $("adList");
  list.replaceChildren();

  if (!ads.length) {
    list.textContent = "এখনো কোনো বিজ্ঞাপন যোগ করা হয়নি।";
    return;
  }

  ads.forEach((ad, index) => {
    const item = document.createElement("div");
    item.style.cssText = "padding:12px;margin:8px 0;background:#1a263b;border-radius:8px";

    const title = document.createElement("strong");
    title.textContent = ad.title || "নামহীন বিজ্ঞাপন";

    const status = document.createElement("p");
    status.textContent = ad.enabled ? "চালু আছে" : "বন্ধ আছে";

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => editAd(index);

    const toggle = document.createElement("button");
    toggle.textContent = ad.enabled ? "বন্ধ করুন" : "চালু করুন";
    toggle.onclick = () => {
      ads[index].enabled = !ads[index].enabled;
      renderAds();
    };

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => {
      if (confirm("এই বিজ্ঞাপনটি মুছবে?")) {
        ads.splice(index, 1);
        renderAds();
      }
    };

    item.append(title, status, edit, toggle, remove);
    list.append(item);
  });
}

function clearAdForm() {
  ["adTitle", "adImage", "adTarget"].forEach(id => $(id).value = "");
  editingAdIndex = -1;
  $("adFormTitle").textContent = "নতুন বিজ্ঞাপন যোগ";
  $("saveAd").textContent = "বিজ্ঞাপন যোগ করুন";
  $("cancelAdEdit").hidden = true;
}

function editAd(index) {
  const ad = ads[index];
  $("adTitle").value = ad.title || "";
  $("adImage").value = ad.imageUrl || "";
  $("adTarget").value = ad.targetUrl || "";
  editingAdIndex = index;
  $("adFormTitle").textContent = "বিজ্ঞাপন পরিবর্তন";
  $("saveAd").textContent = "পরিবর্তন যোগ করুন";
  $("cancelAdEdit").hidden = false;
  $("adFormTitle").scrollIntoView({ behavior: "smooth" });
}

$("saveAd").onclick = () => {
  const title = $("adTitle").value.trim();
  const imageUrl = $("adImage").value.trim();
  const targetUrl = $("adTarget").value.trim();

  if (!title || !imageUrl || !targetUrl) {
    message("বিজ্ঞাপনের নাম, ছবির URL ও ওয়েবসাইটের লিংক লিখুন");
    return;
  }

  try {
    if (new URL(imageUrl).protocol !== "https:" ||
        new URL(targetUrl).protocol !== "https:") {
      throw new Error();
    }
  } catch {
    message("ছবি ও ওয়েবসাইটের লিংক HTTPS হতে হবে");
    return;
  }

  const ad = {
    id: editingAdIndex >= 0 ? ads[editingAdIndex].id : String(Date.now()),
    title,
    imageUrl,
    targetUrl,
    enabled: editingAdIndex >= 0 ? ads[editingAdIndex].enabled : false
  };

  if (editingAdIndex >= 0) {
    ads[editingAdIndex] = ad;
  } else {
    ads.push(ad);
  }

  clearAdForm();
  renderAds();
  message("বিজ্ঞাপন যোগ হয়েছে। অনলাইনে রাখতে Save চাপুন।");
};

$("cancelAdEdit").onclick = clearAdForm;

$("saveAds").onclick = async () => {
  try {
    await request("save-ads", { ads });
    message("বিজ্ঞাপন অনলাইনে Save হয়েছে");
  } catch (error) {
    message(error.message);
  }
};
