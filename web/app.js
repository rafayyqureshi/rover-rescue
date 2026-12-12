const { start, goal, W } = Garden;
let board,
  m,
  v,
  tool = "inspect",
  picked = start,
  pos = start,
  anim,
  path = [],
  playing = false;
const labels = ["North", "East", "South", "West"];
const art = {
  rock: '<ellipse cx="32" cy="53" rx="20" ry="6" fill="#79ad66"/><rect x="27" y="29" width="10" height="26" rx="3" fill="#966438"/><path d="M31 5 9 33h10L7 46q24 8 50 0L44 33h11L34 5Z" fill="#347f50"/><path d="m32 5-17 24h8L13 40l19 3Z" fill="#60aa54"/><path d="m32 3-15 20 14 3 15-3Z" fill="#84bd52"/>',
  pond: '<path d="M6 16q5 4 10 0t10 0m6 31q5 4 10 0t10 0M8 39h12" fill="none" stroke="#d0f6ee" stroke-width="3" stroke-linecap="round"/><path d="M42 23l14-4a14 10 0 1 0 0 8Z" fill="#48a96c"/><circle cx="40" cy="22" r="4" fill="#fff4ae"/>',
  flower:
    '<path d="M32 29v25m0-2-14-10m14 8 13-7" stroke="#3b8344" stroke-width="6" stroke-linecap="round"/>' +
    Array.from(
      { length: 6 },
      (_, i) =>
        '<circle cx="32" cy="13" r="10" fill="#ff795a" transform="rotate(' +
        i * 60 +
        ' 32 26)"/>',
    ).join("") +
    '<circle cx="32" cy="26" r="10" fill="#ffdd60" stroke="#fff3ac" stroke-width="3"/>',
  robot:
    '<ellipse cx="32" cy="54" rx="22" ry="6" fill="#639e64"/><rect x="13" y="40" width="38" height="14" rx="6" fill="#173947"/><path d="M32 8v10" stroke="#143130" stroke-width="4"/><circle cx="32" cy="8" r="5" fill="#e88146"/><rect x="9" y="15" width="46" height="33" rx="10" fill="#fff9dc" stroke="#34534a" stroke-width="3"/><rect x="15" y="22" width="34" height="20" rx="7" fill="#183645"/><path d="M25 30v4m14-4v4" stroke-width="5" stroke-linecap="round" stroke="#8cf7bb"/>',
};
function config() {
  return {
    alpha: +$("alpha").value,
    epsilon: +$("epsilon").value,
    slip: +$("slip").value,
  };
}
function newModel(n = 0) {
  stop();
  m = Garden.make(board, config());
  m.fit(n);
  v = Garden.make(board, config());
  v.optimal();
  update();
}
function reset() {
  picked = start;
  board = Garden.world($("world").value);
  $("epsilon").value = 0.19;
  $("alpha").value = 0.24;
  $("slip").value = 0.08;
  newModel(1500);
}
function paint() {
  let q = m.data.q;
  $("board").innerHTML = board
    .map((type, i) => {
      let content =
        type === "grass"
          ? i === goal
            ? art.flower
            : i === start
              ? '<circle cx="32" cy="32" r="13" fill="#e5f5bd"/>'
              : ""
          : art[type];
      if (
        type === "grass" &&
        i !== goal &&
        $("arrows").checked &&
        q[i].some((x) => x !== 0)
      )
        content += `<path transform="rotate(${m.action(i) * 90} 32 32)" d="M32 42V22M23 31l9-9 9 9" stroke="#3d7b48" opacity=".72" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>`;
      if (i === pos) content = art.robot;
      return `<button class="${type} ${i === picked ? "picked" : ""} ${path.includes(i) ? "trail" : ""}" data-i="${i}" aria-label="Row ${Math.floor(i / W) + 1}, column ${(i % W) + 1}, ${i === goal ? "flower" : i === start ? "start" : type}"><svg viewBox="0 0 64 64">${content}</svg></button>`;
    })
    .join("");
  $("cell").textContent =
    "Row " +
    (Math.floor(picked / W) + 1) +
    " · Column " +
    (1 + (picked % W)) +
    " · " +
    (picked === goal ? "goal" : board[picked]);
  $("values").innerHTML =
    picked === goal || board[picked] !== "grass"
      ? '<p class="muted top">There are no available moves here.</p>'
      : q[picked]
          .map(
            (x, i) =>
              `<div class="row"><span>${labels[i]}</span><i style="width:${Math.abs(x) * 4}%;background:${x < 0 ? "#ec956a" : "#83bc80"}"></i><b>${x.toFixed(2)}</b></div>`,
          )
          .join("");
}
function update() {
  for (const k of ["epsilon", "alpha", "slip"])
    $(k[0]).textContent = (+$(k).value).toFixed(2);
  const { episodes, history } = m.data,
    rate = Math.round(100 * m.evaluate());
  $("counter").textContent = episodes.toLocaleString() + " episodes";
  $("rate").textContent = rate + "%";
  $("optimum").textContent = Math.round(v.evaluate() * 100) + "%";
  $("fill").style.width = rate + "%";
  const r = m.route();
  $("result").textContent = episodes ? r.reason : "Ready for training";
  $("info").textContent = episodes
    ? "Greedy replay · " +
      (r.path.length - 1) +
      " moves · reward " +
      r.total.toFixed(2)
    : "Choose Train to update the action values.";
  $("walk").disabled = !episodes;
  let p = [];
  for (let i = 0; i < history.length; i += 50)
    p.push(history.slice(i, i + 50).filter((h) => h.won).length / 50);
  const points = p
    .map((v, i) =>
      [50 + (i * 610) / Math.max(1, p.length - 1), 108 - 92 * v].join(","),
    )
    .join(" ");
  $("chart").innerHTML =
    `<g fill="#64796f"><text x="0" y="21">100%</text><text x="18" y="111">0%</text><text x="50" y="133">${episodes - history.length}</text><text text-anchor="end" x="660" y="133">${episodes} episodes</text></g><path d="M50 16H660M50 62H660M50 108H660" stroke="#dfebe0"/>${p.length ? '<polygon points="50,108 ' + points + ' 660,108" fill="#85c37b40"/><polyline points="' + points + '" fill="none" stroke="#368b5a" stroke-width="3" stroke-linejoin="round"/>' : '<text x="230" y="60" fill="#658e74">No training episodes yet</text>'}`;
  paint();
}
function stop() {
  clearInterval(anim);
  playing = false;
  pos = start;
  path = [];
  $("walk").innerHTML = svg("play") + "Run policy";
}
function run() {
  if (playing) {
    stop();
    paint();
    return;
  }
  const r = m.route();
  stop();
  playing = true;
  $("walk").innerHTML = svg("pause") + "Stop";
  anim = setInterval(() => {
    pos = r.path[path.length];
    path.push(pos);
    paint();
    if (path.length === r.path.length) {
      clearInterval(anim);
      playing = false;
      $("walk").innerHTML = svg("play") + "Replay";
      notice(r.reason);
    }
  }, 250);
}
$("walk").onclick = run;
$("edit").onclick = (e) => {
  if (e.target.dataset.tool) {
    tool = e.target.dataset.tool;
    document
      .querySelectorAll("[data-tool]")
      .forEach(
        (el) =>
          (el.className = "mini " + (tool === el.dataset.tool ? "active" : "")),
      );
  }
};
$("board").onclick = (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  const i = +b.dataset.i;
  picked = i;
  if (tool === "inspect") return paint();
  if ([start, goal].includes(i)) return notice("Start and goal are fixed.");
  if (board[i] !== tool) {
    board[i] = tool;
    newModel();
  } else paint();
};
$("reset").onclick = $("world").onchange = reset;
$("clear").onclick = () => newModel();
$("train").onclick = () => {
  stop();
  m.fit(500);
  update();
};
$("batch").onclick = () => {
  stop();
  m.fit(2000);
  update();
};
for (const k of ["epsilon", "alpha", "slip"]) {
  $(k).oninput = () => {
    $(k[0]).textContent = (+$(k).value).toFixed(2);
  };
  $(k).onchange = () => newModel();
}
$("arrows").onchange = paint;
$("export").onclick = () =>
  saveFile(
    "garden-policy.json",
    JSON.stringify({ width: W, start, goal, actions: labels, ...m.data }),
  );
$("help").onclick = () =>
  dialog(
    "Learning to navigate",
    "<p>Every preset starts with 1,500 seeded training episodes. Collect the flower for +10, avoid ponds at −8 and pay −0.12 per step or −0.45 for a blocked move. Trees block movement. A pond or flower ends the episode.</p><p>Q-learning balances random exploration and the best known action. The agent updates one action value at a time using a discount of 0.95. Slip redirects a move sideways. Training stops each trial at 150 steps.</p><p>Run policy shows the greedy route without slip and stops on loops. Test success counts 100 trials with slip. Value iteration uses the known transition probabilities as a planning baseline. Both optimize discounted reward, so test success can differ.</p><p>Editing the world resets learning. Some layouts have no solution. The history covers the most recent 5,000 training episodes.</p>",
  );
reset();
