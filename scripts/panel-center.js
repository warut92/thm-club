// === CREATE CONTAINER ===
const fontControl = document.createElement("div");
fontControl.classList.add("font-control");

// === CREATE BUTTON (🎨) ===
const toggleBtn = document.createElement("button");
toggleBtn.textContent = "🎨";
toggleBtn.title = "ตั้งค่าการแสดงผล";
toggleBtn.classList.add("toggle-btn");

// === CREATE PANEL ===
const panel = document.createElement("div");
panel.classList.add("font-panel", "hiddenPanel");

// =========================
// 🔹 SIZE BUTTONS (อยู่ใน panel)
// =========================
const sizeControl = document.createElement("div");
sizeControl.classList.add("size-control");

const increaseBtn = document.createElement("button");
increaseBtn.className = "increaseBtn";
increaseBtn.textContent = "ก+";

const decreaseBtn = document.createElement("button");
decreaseBtn.className = "decreaseBtn";
decreaseBtn.textContent = "ก-";

const fontSizePanel = document.createElement("span");
fontSizePanel.className = "fontSize";
fontSizePanel.textContent = localStorage.getItem("fontSize") || 20;

sizeControl.appendChild(increaseBtn);
sizeControl.appendChild(decreaseBtn);
sizeControl.appendChild(fontSizePanel);

// =========================
// 🔹 FONT LIST
// =========================
const fontList = [
"Sarabun", "Kanit", "Prompt", "Loma", "Lomaputta", "Mali",
"Tlwg Typewriter", "Tlwg Typist", "Boon", "Garuda", "Umpush", "Sriracha",
"Srisakdi", "IBM Plex Sans Thai Looped"
];

// === FUNCTION CREATE SELECT ===
function createFontSelect(prefixText, className) {
const select = document.createElement("select");
select.classList.add("font-select", className);

fontList.forEach(font => {
const option = document.createElement("option");
option.value = font;
option.textContent = `${prefixText}: ${font}`;
option.style.fontFamily = `'${font}', sans-serif`; // แสดงชื่อฟอนต์ด้วยฟอนต์นั้น
select.appendChild(option);
});

// ช่องเลือกแสดงด้วยฟอนต์ที่เลือกอยู่
select.addEventListener("change", () => {
select.style.fontFamily = `'${select.value}', sans-serif`;
});

return select;
}

// === CREATE SELECTS ===
const hFontSelect = createFontSelect("หลัก", "heading-select");
const tableFontSelect = createFontSelect("โน้ต", "table-select");


// =========================
// 🔹 BACKGROUND COLORS
// =========================
const bgControl = document.createElement("div");
bgControl.classList.add("bg-control");

const bgTitle = document.createElement("div");
bgTitle.classList.add("section-title");
bgTitle.textContent = "สีพื้นหลัง";
bgControl.appendChild(bgTitle);

// สร้างปุ่มเลือกสี: color = "default" คือปุ่มคืนค่าเริ่มต้น (แสดงเป็น ↺)
function createColorButton(color, onClick) {
const btn = document.createElement("button");
btn.classList.add("swatch");

if (color === "default") {
btn.textContent = "↺";
btn.title = "ค่าเริ่มต้น";
btn.classList.add("swatch-special");
} else {
btn.style.background = color;
btn.title = color;
}

btn.addEventListener("click", () => onClick(color));
return btn;
}

// สี panel อ้างอิงสีพื้นหลัง (CSS ทำให้เข้มขึ้นเล็กน้อย) และสีห้องโน้ต
function updatePanelColors() {
const root = document.documentElement.style;
const bg = localStorage.getItem("bgColor");
const border = localStorage.getItem("tableBorderColor");
if (bg) root.setProperty("--panel-base", bg);
else root.removeProperty("--panel-base");
// ห้องโน้ตแบบไม่มีเส้น ใช้เส้นสีเทาให้ยังเห็นขอบ panel
if (border) root.setProperty("--panel-border", border === "transparent" ? "#999" : border);
else root.removeProperty("--panel-border");
}

// ใส่สีและจำค่า: "default" = ล้างสีที่ตั้งไว้ และลบค่าที่จำไว้
function applyBgColor(color) {
if (color === "default") {
document.body.style.backgroundColor = "";
localStorage.removeItem("bgColor");
} else {
document.body.style.backgroundColor = color;
localStorage.setItem("bgColor", color);
}
updatePanelColors();
}

const bgColors = [
"default",
"#f5f5f5",
"#fff8e1",
"#e8f5e9",
"#e3f2fd",
"#1e2a3d",
"#212121"
];

bgColors.forEach(color => {
bgControl.appendChild(createColorButton(color, applyBgColor));
});

// =========================
// 🔹 FONT COLORS
// =========================
const fontColorControl = document.createElement("div");
fontColorControl.classList.add("font-color-control");

const fontColorTitle = document.createElement("div");
fontColorTitle.classList.add("section-title");
fontColorTitle.textContent = "สีตัวอักษร";
fontColorControl.appendChild(fontColorTitle);

function applyFontColor(color) {
if (color === "default") {
document.body.style.color = "";
localStorage.removeItem("fontColor");
} else {
document.body.style.color = color;
localStorage.setItem("fontColor", color);
}
}

const fontColors = [
"default",
"#000000",
"#444444",
"#5d4037",
"#0d47a1",
"#1b5e20",
"#b71c1c",
"#ffffff",
"#ffe082"
];

fontColors.forEach(color => {
fontColorControl.appendChild(createColorButton(color, applyFontColor));
});

// =========================
// 🔹 BACKGROUND PATTERNS (ลายพื้นหลัง: CSS อยู่ใน style.css, ตารางไม่มีลาย)
// =========================
const patternControl = document.createElement("div");
patternControl.classList.add("pattern-control");

const patternTitle = document.createElement("div");
patternTitle.classList.add("section-title");
patternTitle.textContent = "ลายพื้นหลัง";
patternControl.appendChild(patternTitle);

const bgPatterns = [
["default", "ไม่มีลาย"],
["dots", "จุด"],
["grid", "ตาราง"],
["stripes", "ลายทแยง"],
["lines", "เส้นสมุด"],
["checker", "หมากรุก"],
["cross", "ตาข่าย"],
["scales", "เกล็ด"],
["zigzag", "ฟันปลา"],
["polka", "จุดใหญ่"],
["rings", "วงแหวน"]
];

// ช่องที่มีโน้ตได้พื้นทึบ (ลายไม่ทับโน้ต) ช่องว่าง/ช่อง "กลับต้น" ปล่อยให้เห็นลาย
function markNoteCells() {
document.querySelectorAll("td, th").forEach(el => {
const text = el.textContent.trim();
el.classList.toggle("note-cell", text !== "" && text !== "กลับต้น");
});
}

function applyBgPattern(name) {
markNoteCells();
if (!name || name === "default") {
delete document.documentElement.dataset.pattern;
localStorage.removeItem("bgPattern");
} else {
document.documentElement.dataset.pattern = name;
localStorage.setItem("bgPattern", name);
}
}

bgPatterns.forEach(([name, label]) => {
const btn = createColorButton("default", () => applyBgPattern(name));
btn.title = label;
if (name !== "default") {
btn.textContent = "";
btn.classList.remove("swatch-special");
btn.classList.add("pat-" + name);
}
patternControl.appendChild(btn);
});

// =========================
// 🔹 TABLE BORDER COLORS
// =========================
const borderControl = document.createElement("div");
borderControl.classList.add("border-control");

const borderTitle = document.createElement("div");
borderTitle.classList.add("section-title");
borderTitle.textContent = "สีห้องโน้ต";
borderControl.appendChild(borderTitle);

// ใส่สีเส้นตาราง: ช่องว่าง (ไม่มีข้อความ) จะไม่มีเส้นตั้งซ้ายและเส้นนอนล่าง
function applyTableBorder(color) {
    document.querySelectorAll("table, td, th").forEach(el => {
        if (color === "transparent") {
            el.style.border = "none";
            return;
        }
        el.style.border = `1px solid ${color}`;
        if (el.tagName === "TABLE") return;
        const text = el.textContent.trim();
        if (text === "" || text === "กลับต้น") {
            el.style.borderLeft = "hidden";
            el.style.borderBottom = "hidden";
        }
        // ช่อง "กลับต้น" อยู่ขวาสุด จึงซ่อนเส้นขวาด้วย
        if (text === "กลับต้น") {
            el.style.borderRight = "hidden";
        }
    });
}

const borderColors = [
    "#000000",
    "#444444",
    "#795548",
    "#1565c0",
    "#2e7d32",
    "#b71c1c",
    "transparent" // invisible
    ];

    borderColors.forEach(color => {

        const btn = document.createElement("button");
        btn.classList.add("swatch");

        if (color === "transparent") {
        btn.textContent = "✕";
        btn.title = "ไม่มีเส้น";
        btn.classList.add("swatch-special");
        } else {
        btn.style.background = color;
        btn.title = color;
        }
        
        btn.addEventListener("click", () => {

        applyTableBorder(color);

        localStorage.setItem("tableBorderColor", color);
        updatePanelColors();
        
        });
        
        borderControl.appendChild(btn);
        
        });

// =========================
// 🔹 LOAD SAVED COLORS
// =========================
const savedBg = localStorage.getItem("bgColor");
if (savedBg) {
document.body.style.backgroundColor = savedBg;
}

const savedPattern = localStorage.getItem("bgPattern");
if (savedPattern) {
applyBgPattern(savedPattern);
}

const savedFontColor = localStorage.getItem("fontColor");
if (savedFontColor) {
document.body.style.color = savedFontColor;
}

const savedBorder = localStorage.getItem("tableBorderColor");

if (savedBorder) {
applyTableBorder(savedBorder);
}

updatePanelColors();

// =========================
// 🔹 APPEND TO PANEL
// =========================
// ฟอนต์อยู่บนสุดของ panel
const fontSelectControl = document.createElement("div");
fontSelectControl.classList.add("font-select-control");
const fontSelectTitle = document.createElement("div");
fontSelectTitle.classList.add("section-title");
fontSelectTitle.textContent = "ฟอนต์";
fontSelectControl.appendChild(fontSelectTitle);
fontSelectControl.appendChild(hFontSelect);
fontSelectControl.appendChild(tableFontSelect);
panel.appendChild(fontSelectControl);

panel.appendChild(sizeControl);

panel.appendChild(bgControl);
panel.appendChild(fontColorControl);
panel.appendChild(borderControl);
panel.appendChild(patternControl);

// =========================
// 🔹 APPEND EVERYTHING
// =========================
fontControl.appendChild(toggleBtn);
fontControl.appendChild(panel);
document.body.appendChild(fontControl);

// =========================
// 🔹 TOGGLE PANEL
// =========================
let i = 0
toggleBtn.addEventListener("click", () => {
    i++
    let num = i%2
    if (num == 1) {
        toggleBtn.textContent = "✕";
    } else {
        toggleBtn.textContent = "🎨";
    }
panel.classList.toggle("hiddenPanel");
toggleBtn.classList.toggle("is-open", !panel.classList.contains("hiddenPanel"));
});

// =========================
// 🔹 FONT SIZE SYSTEM
// =========================
let fontSize = localStorage.getItem("fontSize");
fontSize = fontSize ? parseInt(fontSize) : 20;

document.body.style.fontSize = fontSize + "px";

increaseBtn.addEventListener("click", () => {
fontSize += 2;
document.body.style.fontSize = fontSize + "px";
localStorage.setItem("fontSize", fontSize);
// console.log(fontSize);
fontSizePanel.innerText = fontSize
});

decreaseBtn.addEventListener("click", () => {
    if (fontSize > 8) {
fontSize -= 2;
document.body.style.fontSize = fontSize + "px";
// console.log(fontSize);
fontSizePanel.innerText = fontSize
localStorage.setItem("fontSize", fontSize);
}
});

// =========================
// 🔹 APPLY FONT
// =========================
function applyFonts() {
const hFont = hFontSelect.value;
const tableFont = tableFontSelect.value;

document.querySelectorAll("h1,h2,h3,h4,h5,h6,p,a,body").forEach(el => {
el.style.fontFamily = `'${hFont}', monospace`;
});

document.querySelectorAll("table, td, th").forEach(el => {
el.style.fontFamily = `'${tableFont}', monospace`;
});

localStorage.setItem("hFont", hFont);
localStorage.setItem("tableFont", tableFont);
}

// === EVENTS ===
hFontSelect.addEventListener("change", applyFonts);
tableFontSelect.addEventListener("change", applyFonts);

// === LOAD SAVED ===
const savedHFont = localStorage.getItem("hFont") || "Sarabun";
const savedTableFont = localStorage.getItem("tableFont") || "Tlwg Typist";

hFontSelect.value = savedHFont;
tableFontSelect.value = savedTableFont;
hFontSelect.style.fontFamily = `'${savedHFont}', sans-serif`;
tableFontSelect.style.fontFamily = `'${savedTableFont}', sans-serif`;

applyFonts();
// === BOOKMARK: โหลด bookmark.js (ไอคอนบุ๊คมาร์กข้างชื่อเพลง / รายการในหน้า index) ===
(function () {
  var cur = document.currentScript;
  if (!cur || window.__thmBookmarkLoaded) return;
  var s = document.createElement('script');
  s.src = new URL('bookmark.js', cur.src).href;
  document.body.appendChild(s);
})();

// === PWA: โหลด script-pwa.js เพื่อให้ทุกหน้าใช้งานออฟไลน์ได้ ===
(function () {
  var cur = document.currentScript;
  if (!cur || window.__thmPwaLoaded) return;
  var s = document.createElement('script');
  s.src = new URL('../script-pwa.js', cur.src).href;
  document.body.appendChild(s);
})();
