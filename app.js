"use strict";

const ORDER = "那謨阿彌陀佛";
const STORAGE_KEY = "xuanfo";
const $ = (id) => document.getElementById(id);
const elements = {
  categoryFilter: $("category-filter"),
  detailCategory: $("detail-category"),
  detailId: $("detail-id"),
  detailName: $("detail-name"),
  detailSource: $("detail-source"),
  dieA: $("die-a"),
  dieB: $("die-b"),
  historyCount: $("history-count"),
  historyEmpty: $("history-empty"),
  historyList: $("history-list"),
  moveTotal: $("move-total"),
  noResults: $("no-results"),
  positionCategory: $("position-category"),
  positionId: $("position-id"),
  positionName: $("position-name"),
  positionResults: $("position-results"),
  positionSource: $("position-source"),
  positionTotal: $("position-total"),
  resetButton: $("reset-button"),
  resultCount: $("result-count"),
  rollButton: $("roll-button"),
  rollMessage: $("roll-message"),
  searchInput: $("search-input"),
  stepCount: $("step-count"),
  undoButton: $("undo-button"),
};

let data;
let history = [];
let selectedPosition = null;

function categoryOf(position) {
  return position.id === "0" ? position.name : position.name.split(" ")[0];
}

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((step) =>
      step &&
      typeof step.to === "string" &&
      data[step.to] &&
      typeof step.roll === "string" &&
      typeof step.label === "string"
    ).map((step) => ({
      roll: step.roll,
      to: step.to,
      label: step.label,
      faces: Array.isArray(step.faces) ? step.faces : [...step.roll],
      mapped: step.mapped !== false && step.label !== "不移動",
    }));
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    elements.rollMessage.textContent = "瀏覽器未能儲存行履記錄；目前進度仍可繼續使用。";
  }
}

function currentPositionId() {
  return history.length ? history[history.length - 1].to : "0";
}

function setSourceLink(anchor, id) {
  if (id === "0") {
    anchor.hidden = true;
    anchor.removeAttribute("href");
    return;
  }
  anchor.href = `https://learn-buddhamap.net/chap${encodeURIComponent(id)}.htm`;
  anchor.hidden = false;
}

function renderHistory() {
  elements.historyCount.textContent = String(history.length);
  elements.stepCount.textContent = `第 ${history.length} 擲`;
  elements.undoButton.disabled = history.length === 0;
  elements.historyEmpty.hidden = history.length > 0;
  elements.historyList.replaceChildren();

  for (const step of [...history].reverse()) {
    const item = document.createElement("li");
    const roll = document.createElement("span");
    roll.className = "history-roll";
    roll.textContent = `${step.faces.join(" · ")}　${step.mapped ? step.label : "尚無對應資料"}`;
    const position = document.createElement("span");
    position.textContent = data[step.to].name;
    item.append(roll, position);
    elements.historyList.append(item);
  }
}

function renderPosition(message) {
  const id = currentPositionId();
  const position = data[id];
  elements.positionId.textContent = `位次 ${id}`;
  elements.positionCategory.textContent = categoryOf({ id, name: position.name });
  elements.positionName.textContent = position.name;
  setSourceLink(elements.positionSource, id);
  elements.rollButton.disabled = id === "699";
  elements.rollMessage.textContent = message || (id === "699"
    ? "圓滿菩提，本局完成。"
    : history.length ? "已回到這個位次，可以繼續擲輪。" : "靜心片刻，再擲輪開始。");
  renderHistory();
}

function renderDetail(position) {
  selectedPosition = position.id;
  elements.detailName.textContent = position.name;
  elements.detailCategory.textContent = categoryOf(position);
  elements.detailId.textContent = `位次編號 ${position.id}`;
  setSourceLink(elements.detailSource, position.id);
  for (const button of elements.positionResults.querySelectorAll(".position-result")) {
    button.setAttribute("aria-pressed", String(button.dataset.id === selectedPosition));
  }
}

function renderResults() {
  const query = elements.searchInput.value.trim().toLocaleLowerCase("zh-Hant");
  const category = elements.categoryFilter.value;
  const positions = Object.entries(data)
    .map(([id, value]) => ({ id, name: value.name }))
    .filter((position) => (!category || categoryOf(position) === category) &&
      (!query || `${position.name} ${position.id}`.toLocaleLowerCase("zh-Hant").includes(query)))
    .sort((a, b) => Number(a.id) - Number(b.id));

  elements.resultCount.textContent = `找到 ${positions.length} 個位次`;
  elements.noResults.hidden = positions.length > 0;
  elements.positionResults.replaceChildren();

  for (const position of positions) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "position-result";
    button.dataset.id = position.id;
    button.setAttribute("aria-pressed", String(position.id === selectedPosition));
    const categoryLabel = document.createElement("span");
    categoryLabel.className = "result-category";
    categoryLabel.textContent = categoryOf(position);
    const name = document.createElement("span");
    name.className = "result-name";
    name.textContent = position.name;
    button.append(categoryLabel, name);
    button.addEventListener("click", () => renderDetail(position));
    elements.positionResults.append(button);
  }
}

function loadData(raw) {
  if (!raw || typeof raw !== "object" || !raw["0"] || typeof raw["0"].name !== "string") {
    throw new Error("位次資料格式不正確。");
  }
  for (const [id, position] of Object.entries(raw)) {
    if (!/^\d+$/.test(id) || !position || typeof position.name !== "string" ||
        !position.moves || typeof position.moves !== "object") {
      throw new Error(`位次 ${id} 的資料格式不正確。`);
    }
  }
  data = raw;
  history = readHistory();
  const positions = Object.entries(data).map(([id, position]) => ({ id, ...position }));
  const categories = [...new Set(positions.map(categoryOf))].sort((a, b) => a.localeCompare(b, "zh-Hant"));
  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    elements.categoryFilter.append(option);
  }
  elements.positionTotal.textContent = String(positions.length);
  elements.moveTotal.textContent = String(positions.reduce((count, position) => count + Object.keys(position.moves).length, 0));
  elements.rollButton.disabled = false;
  renderPosition();
  renderResults();
}

function roll() {
  const faces = Array.from({ length: 2 }, () => ORDER[Math.floor(Math.random() * ORDER.length)]);
  elements.dieA.textContent = faces[0];
  elements.dieB.textContent = faces[1];
  const rollKey = [...faces].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join("");
  const position = data[currentPositionId()];
  const move = position.moves[rollKey];

  if (move && move.to && data[move.to]) {
    history.push({ roll: rollKey, faces, to: move.to, label: move.label || "移至下一位次", mapped: true });
    saveHistory();
    renderPosition(`${rollKey}：${move.label || "移至下一位次"}`);
    return;
  }

  history.push({ roll: rollKey, faces, to: currentPositionId(), label: "", mapped: false });
  saveHistory();
  renderPosition(`${rollKey}：此位次尚無這組擲輪對應資料，位置不變。`);
}

elements.rollButton.addEventListener("click", roll);
elements.undoButton.addEventListener("click", () => {
  if (!history.length) return;
  history.pop();
  saveHistory();
  renderPosition("已退回一步。");
});
elements.resetButton.addEventListener("click", () => {
  if (!history.length || window.confirm("確定要清除這部裝置上的本局行履記錄嗎？")) {
    history = [];
    saveHistory();
    elements.dieA.textContent = "南";
    elements.dieB.textContent = "無";
    renderPosition("新的一局已準備好。");
  }
});
elements.searchInput.addEventListener("input", renderResults);
elements.categoryFilter.addEventListener("change", renderResults);

for (const link of document.querySelectorAll(".nav-link")) {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
}

fetch("./data.json")
  .then((response) => {
    if (!response.ok) throw new Error(`無法讀取位次資料（HTTP ${response.status}）。`);
    return response.json();
  })
  .then(loadData)
  .catch((error) => {
    elements.positionName.textContent = "位次資料載入失敗";
    elements.rollMessage.textContent = `${error.message} 請重新整理頁面，或確認網站檔案已正確部署。`;
    elements.resultCount.textContent = "位次索引目前無法使用。";
  });

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}
