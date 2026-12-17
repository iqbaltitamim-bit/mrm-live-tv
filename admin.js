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
  if (Array.isArray(data.channels)) {
    channels = data.channels;
  }
  render();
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
