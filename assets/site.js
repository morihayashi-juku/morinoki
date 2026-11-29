/* =========================================================
   森ノ木 共通パーツ
   ・メニュー（ヘッダー）とフッターを全ページに差し込む
     → 部屋を増やしたいときは ROOMS に1行足すだけで全ページに反映
   ・お知らせ（data/news.json）を読み込んで表示する
   ========================================================= */

const ROOMS = [
  { id: "dougu",   name: "道具箱",   href: "/dougu/",   color: "var(--c-dougu)" },
  { id: "ankicho", name: "暗記帳",   href: "/ankicho/", color: "var(--c-ankicho)" },
  { id: "kobo",    name: "教材工房", href: "/kobo/",    color: "var(--c-kobo)" },
];

(function renderChrome() {
  const here = document.body.dataset.room || "";

  // ---- ヘッダー ----
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap">
      <a class="brand" href="/"><img src="/assets/favicon.svg" alt="">森ノ木</a>
      <button class="menu-btn" aria-expanded="false" aria-controls="site-nav">メニュー</button>
      <nav class="nav" id="site-nav">
        ${ROOMS.map(r => `
          <a href="${r.href}" ${r.id === here ? 'aria-current="page"' : ""}>
            <span class="dot" style="background:${r.color}"></span>${r.name}
          </a>`).join("")}
      </nav>
    </div>`;
  document.body.prepend(header);

  const btn = header.querySelector(".menu-btn");
  const nav = header.querySelector(".nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "とじる" : "メニュー";
  });

  // ---- フッター ----
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap">
      <span>© 森ノ木</span>
      <nav>
        <a href="/">入口</a>
        ${ROOMS.map(r => `<a href="${r.href}">${r.name}</a>`).join("")}
      </nav>
    </div>`;
  document.body.append(footer);
})();

/* ---------------------------------------------------------
   お知らせ
   <ul class="news" data-news data-filter="dougu" data-limit="5"></ul>
   ・data-filter を付けるとその部屋のお知らせだけ
   ・data-limit で表示件数
   --------------------------------------------------------- */
(async function renderNews() {
  const lists = document.querySelectorAll("[data-news]");
  if (!lists.length) return;

  let items = [];
  try {
    const res = await fetch("/data/news.json", { cache: "no-cache" });
    items = await res.json();
  } catch (e) {
    lists.forEach(ul => ul.innerHTML = `<li class="empty">お知らせを読み込めませんでした。</li>`);
    return;
  }

  // 新しい順
  items.sort((a, b) => (a.date < b.date ? 1 : -1));

  lists.forEach(ul => {
    const filter = ul.dataset.filter;
    const limit = Number(ul.dataset.limit) || 99;
    const shown = items.filter(n => !filter || n.room === filter).slice(0, limit);

    if (!shown.length) {
      ul.innerHTML = `<li class="empty">まだお知らせはありません。</li>`;
      return;
    }
    ul.innerHTML = "";
    for (const n of shown) {
      const room = ROOMS.find(r => r.id === n.room);
      const li = document.createElement("li");
      li.innerHTML = `
        <time></time>
        <span class="tag" data-c="${room ? room.id : ""}"></span>
        <span class="text"></span>`;
      li.querySelector("time").textContent = n.date.replaceAll("-", ".");
      li.querySelector(".tag").textContent = room ? room.name : "森ノ木";
      const text = li.querySelector(".text");
      if (n.link) {
        const a = document.createElement("a");
        a.href = n.link; a.textContent = n.text;
        text.append(a);
      } else {
        text.textContent = n.text;
      }
      ul.append(li);
    }
  });
})();
