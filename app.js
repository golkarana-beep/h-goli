const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const date = d => new Date(d).toLocaleDateString("fa-IR");
const db = SUPABASE_URL && SUPABASE_KEY ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
let tab = "videos", items = [], cat = "", admin = false;

const hashOf = url => (url.match(/aparat\.com\/v\/([\w-]+)/) || [])[1];
const safeImg = u => /^https:\/\/[^\s'"()\\]+$/.test(u || "") ? u : "";
const say = t => $("#msg").textContent = t;

async function load() {
  tab = location.hash === "#prompts" ? "prompts" : "videos";
  cat = ""; items = [];
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
  $("#search").placeholder = tab === "videos" ? "جستجو در ویدیوها…" : "جستجو در پرامپت‌ها…";
  $("#add").textContent = tab === "videos" ? "افزودن ویدیو" : "افزودن پرامپت";
  render();
  if (!db) return say("برای اتصال دیتابیس، فایل config.js را طبق راهنما تکمیل کنید.");
  say("در حال بارگذاری…");
  const wanted = tab;
  const { data, error } = await db.from(wanted).select("*").order("created_at", { ascending: false });
  if (wanted !== tab) return;
  if (error) return say("دریافت اطلاعات ناموفق بود. اینترنت و تنظیمات را بررسی کنید.");
  items = data; render();
}

function render() {
  const q = $("#search").value.trim().toLowerCase();
  const cats = [...new Set(items.map(i => i.category))];
  $("#cats").innerHTML = ["", ...cats].map(c => `<button data-cat="${esc(c)}" class="${c === cat ? "on" : ""}">${esc(c || "همه")}</button>`).join("");
  const shown = items.filter(i => (!cat || i.category === cat) &&
    [i.title, i.description, i.body, i.category].join(" ").toLowerCase().includes(q));
  $("#add").hidden = !admin;
  say(shown.length ? "" : "موردی پیدا نشد.");
  $("#list").innerHTML = shown.map(i => {
    const video = tab === "videos";
    const img = safeImg(i.thumbnail);
    return `<article data-id="${i.id}">
      ${video ? `<button class="thumb" data-act="view" aria-label="پخش" ${img ? `style="background-image:url('${esc(img)}')"` : ""}>▶</button>` : ""}
      <div class="info"><h3>${esc(i.title)}</h3><p class="clip">${esc(video ? i.description : i.body)}</p>
      <span class="meta">${esc(i.category)} | ${date(i.created_at)}</span>
      <div class="acts">${video
        ? `<button data-act="view">تماشا و نظرها</button><a class="btn" target="_blank" rel="noopener" href="https://www.aparat.com/v/${esc(hashOf(i.url))}">آپارات</a>`
        : `<button class="primary" data-act="copy">کپی</button><button data-act="view">مشاهده</button>`}
      ${admin ? `<button data-act="edit">ویرایش</button><button class="danger" data-act="del">حذف</button>` : ""}</div></div></article>`;
  }).join("");
}

function open(html) { $("#body").innerHTML = html; $("#dlg").showModal(); }

async function view(i) {
  if (tab === "prompts") return open(`<h2>${esc(i.title)}</h2><pre>${esc(i.body)}</pre><button class="primary" id="copy">کپی پرامپت</button>`), $("#copy").onclick = e => copy(i.body, e.target);
  open(`<h2>${esc(i.title)}</h2>
    <iframe allowfullscreen src="https://www.aparat.com/video/video/embed/videohash/${esc(hashOf(i.url))}/vt/frame"></iframe>
    <p>${esc(i.description)}</p><h3>نظرها</h3><div id="comments"></div>
    <form id="cform"><input name="name" placeholder="نام شما" required maxlength="50">
    <textarea name="body" placeholder="نظر شما" required maxlength="1000" rows="3"></textarea>
    <button class="primary">ثبت نظر</button></form>`);
  const box = $("#comments");
  const list = async () => {
    const { data, error } = await db.from("comments").select("*").eq("video_id", i.id).order("created_at");
    if (error) return box.textContent = "نظرها دریافت نشد.";
    box.innerHTML = data.map(c => `<div class="comment"><b>${esc(c.name)}</b> <span class="meta">${date(c.created_at)}</span>
      ${admin ? `<button class="link danger" data-c="${c.id}">حذف</button>` : ""}<br>${esc(c.body)}</div>`).join("") || "هنوز نظری ثبت نشده است.";
  };
  box.onclick = async e => {
    if (!e.target.dataset.c || !confirm("این نظر حذف شود؟")) return;
    const { error } = await db.from("comments").delete().eq("id", e.target.dataset.c);
    error ? alert("حذف نشد.") : list();
  };
  $("#cform").onsubmit = async e => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector("button");
    btn.disabled = true;
    const { error } = await db.from("comments").insert({ video_id: i.id, name: f.elements.name.value.trim(), body: f.elements.body.value.trim() });
    btn.disabled = false;
    if (error) return alert("نظر ثبت نشد. دوباره تلاش کنید.");
    f.reset(); list();
  };
  list();
}

async function copy(text, btn) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = "کپی شد"; }
  catch { btn.textContent = "کپی نشد"; }
  setTimeout(() => btn.textContent = old, 1500);
}

function edit(i = {}) {
  const video = tab === "videos";
  const field = (n, label, extra = "required") => `<label>${label}<input name="${n}" value="${esc(i[n])}" ${extra}></label>`;
  const area = (n, label, rows) => `<label>${label}<textarea name="${n}" rows="${rows}" required>${esc(i[n])}</textarea></label>`;
  open(`<form id="eform">${field("title", "عنوان")}
    ${video ? area("description", "توضیح کوتاه", 3) + field("url", "لینک آپارات", 'required type="url" dir="ltr"') + field("thumbnail", "لینک تصویر پیش‌نمایش (اختیاری)", 'type="url" dir="ltr"') : area("body", "متن کامل پرامپت", 10)}
    ${field("category", "دسته")}<button class="primary">ذخیره</button></form>`);
  $("#eform").onsubmit = async e => {
    e.preventDefault();
    const row = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
    if (video && !hashOf(row.url)) return alert("لینک باید شبیه https://www.aparat.com/v/xxxxx باشد.");
    const t = db.from(tab);
    const { error } = await (i.id ? t.update(row).eq("id", i.id) : t.insert(row));
    if (error) return alert("ذخیره نشد: " + error.message);
    $("#dlg").close(); load();
  };
}

$("#list").onclick = async e => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const i = items.find(x => x.id == b.closest("article").dataset.id), act = b.dataset.act;
  if (act === "view") view(i);
  if (act === "copy") copy(i.body, b);
  if (act === "edit") edit(i);
  if (act === "del" && confirm(`«${i.title}» حذف شود؟`)) {
    const { error } = await db.from(tab).delete().eq("id", i.id);
    error ? alert("حذف نشد.") : load();
  }
};
$("#cats").onclick = e => { if ("cat" in e.target.dataset) { cat = e.target.dataset.cat; render(); } };
$("#search").oninput = render;
$("#add").onclick = () => edit();
$(".close").onclick = () => $("#dlg").close();
$("#dlg").onclose = () => $("#body").innerHTML = ""; // توقف ویدیو
$("#auth").onclick = async () => {
  if (!db) return alert("ابتدا config.js را تکمیل کنید.");
  if (admin) return db.auth.signOut();
  open(`<form id="login"><input name="email" type="email" placeholder="ایمیل" required dir="ltr">
    <input name="password" type="password" placeholder="رمز عبور" required dir="ltr"><button class="primary">ورود</button></form>`);
  $("#login").onsubmit = async e => {
    e.preventDefault();
    const { error } = await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));
    error ? alert("ایمیل یا رمز درست نیست.") : $("#dlg").close();
  };
};
db?.auth.onAuthStateChange((_, session) => setTimeout(async () => {
  admin = session ? (await db.rpc("is_admin")).data === true : false;
  $("#auth").textContent = admin ? "خروج مدیر" : "ورود مدیر";
  render();
}));
window.onhashchange = () => { $("#search").value = ""; load(); };
load();
