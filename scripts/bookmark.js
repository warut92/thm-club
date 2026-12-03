// =========================
// 🔖 BOOKMARK (บุ๊คมาร์กหน้า / ชื่อเพลง #name)
// - หน้าโน้ต: ไอคอนเล็ก ๆ ข้างชื่อหน้า และข้างชื่อเพลงทุกเพลง (<a name="...">) กดเพื่อเพิ่ม/ลบ
// - หน้า index: แสดงรายการบุ๊คมาร์กใน #bookmarkList
// เก็บใน localStorage key "thmBookmarks" = [{ url, title, page, added }]
// โหลดโดย panel-center.js อัตโนมัติ
// =========================
(function () {
  if (window.__thmBookmarkLoaded) return;
  window.__thmBookmarkLoaded = true;

  const KEY = "thmBookmarks";
  const ON = "🔖", OFF = "🏷️";

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
  function has(url) { return load().some(b => b.url === url); }

  // url เก็บแบบ path + #hash (ไม่รวมโดเมน)
  function urlFor(name) {
    return location.pathname + (name ? "#" + encodeURIComponent(name) : "");
  }

  // ชื่อหน้า = ข้อความระหว่าง <hr> อันแรกกับอันที่สอง (แบบเดียวกับ contentTable.js)
  function pageTitle() {
    const hrs = document.querySelectorAll("body > hr");
    if (hrs.length >= 2) {
      let t = "", n = hrs[0].nextSibling;
      while (n && n !== hrs[1]) {
        if (n.nodeType === Node.TEXT_NODE) t += n.textContent.trim() + " ";
        n = n.nextSibling;
      }
      if (t.trim()) return t.trim();
    }
    return document.title.replace(/\(โน้ตดนตรีไทย.*\)$/, "").trim() || location.pathname;
  }

  function toggle(url, title, page) {
    let list = load();
    if (list.some(b => b.url === url)) list = list.filter(b => b.url !== url);
    else list.unshift({ url, title, page, added: Date.now() });
    save(list);
    refreshButtons();
  }

  function refreshButtons() {
    document.querySelectorAll(".bm-btn").forEach(btn => {
      const on = has(btn.dataset.url);
      btn.textContent = on ? ON : OFF;
      btn.classList.toggle("bm-on", on);
      btn.title = on ? "ลบออกจากบุ๊คมาร์ก" : "เพิ่มบุ๊คมาร์ก";
    });
  }

  function makeBtn(url, title, page) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bm-btn hidden";
    btn.dataset.url = url;
    btn.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      toggle(url, title, page);
    });
    return btn;
  }

  // ---------- หน้าโน้ต ----------
  function initPage() {
    const page = pageTitle();

    // ไอคอนข้างชื่อหน้า (ก่อน <hr> อันที่สอง)
    const hrs = document.querySelectorAll("body > hr");
    if (hrs.length >= 2) {
      hrs[1].before(makeBtn(urlFor(""), page, page));
    }

    // ไอคอนข้างชื่อเพลงทุกเพลง (<a name="..."> ทุกที่ในหน้า)
    document.querySelectorAll("a[name]").forEach(a => {
      const name = a.getAttribute("name").trim();
      if (!name || name.startsWith("#")) return;           // ข้าม <a name="#contentTable">
      const next = a.nextElementSibling;
      if (next && next.classList.contains("bm-btn")) return; // มีไอคอนแล้ว
      const label = a.textContent.trim() || name;
      a.after(makeBtn(urlFor(name), label, page));
    });

    refreshButtons();
  }

  // ---------- หน้า index ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderList(box) {
    const list = load();
    const count = document.getElementById("bookmarkCount");
    if (count) count.textContent = list.length ? `(${list.length})` : "";

    if (!list.length) {
      box.innerHTML = `<small>ยังไม่มีบุ๊คมาร์ก — กดไอคอน ${OFF} ข้างชื่อเพลงในหน้าโน้ตเพื่อเพิ่ม</small>`;
      return;
    }
    box.innerHTML = list.map((b, i) => {
      const sub = b.title !== b.page ? ` <small>— ${esc(b.page)}</small>` : "";
      return `<div class="bm-item">${i + 1}. <a href="${esc(b.url)}">${esc(b.title)}</a>${sub}` +
        ` <button type="button" class="bm-del" data-url="${esc(b.url)}" title="ลบบุ๊คมาร์ก">✕</button></div>`;
    }).join("");

    box.querySelectorAll(".bm-del").forEach(btn => {
      btn.addEventListener("click", () => {
        save(load().filter(b => b.url !== btn.dataset.url));
        renderList(box);
      });
    });
  }

  function init() {
    const box = document.getElementById("bookmarkList");
    if (box) {
      renderList(box);
      const det = box.closest("details");
      if (det && load().length) det.open = true;
    } else {
      initPage();
    }
    // อัปเดตเมื่อแก้บุ๊คมาร์กจากแท็บอื่น
    window.addEventListener("storage", e => {
      if (e.key !== KEY) return;
      if (box) renderList(box); else refreshButtons();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
