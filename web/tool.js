panel(
  "Terrain editor",
  "",
  btn("run", "▶︎  Run route", true) +
    btn("demo", "Reset maze") +
    btn("blank", "Clear grid") +
    btn("save", "↓  Route"),
  '<h2>Paint terrain</h2><label>Brush<select id="brush"><option value="rock">Wall</option><option value="pond">Water</option><option value="grass">Erase</option></select></label>' +
    stat("Walls to remove") +
    '<p id="hint"></p><p class="note">Tap a wall to remove it. Drag to paint. Crosses mark the proposed openings. The rover prefers dry ground to water.</p>',
);
let grid, answer, step, timer, paint;
const xy = (i) => [160 + (i % 11) * 64, 58 + Math.floor(i / 11) * 64];
function solve() {
  clearInterval(timer);
  step = 0;
  answer = Core.route(grid, 11, Garden.start, Garden.goal);
  draw();
}
function draw() {
  clear();
  grid.forEach((v, i) => {
    let [x, y] = xy(i);
    rect(
      x - 30,
      y - 30,
      60,
      60,
      v === "rock" ? "#4b5354" : v === "pond" ? "#133b52" : "#1c2b25",
    );
    if (v === "rock") {
      rect(x - 26, y - 26, 52, 5, "#687373");
      rect(x - 26, y + 19, 52, 7, "#31383a");
    } else if (v === "pond") {
      for (let j = -1; j <= 1; j++)
        line(
          seq(33, (k) => [x + k - 16, y + j * 10 + Math.sin(k * 0.38) * 3]),
          "#4883a7",
        );
    } else dot(x, y, 2, "#39463f");
  });
  const { path, cost, repairs } = answer;
  g.setLineDash([6, 9]);
  line(path.map(xy), accent, 4);
  g.setLineDash([]);
  line(path.slice(0, step + 1).map(xy), accent, 5);
  for (let i of repairs) {
    let [x, y] = xy(i);
    dot(x, y, 17, "#fe9978");
    line(
      [
        [x - 7, y - 7],
        [x + 7, y + 7],
      ],
      "#271212",
      4,
    );
    line(
      [
        [x + 7, y - 7],
        [x - 7, y + 7],
      ],
      "#271212",
      4,
    );
  }
  const [x, y] = xy(path[step]);
  rect(x - 20, y - 17, 40, 34, accent);
  rect(x - 15, y - 10, 30, 19, "#1e2824");
  dot(x - 6, y, 3.5, accent);
  dot(x + 6, y, 3.5, accent);
  let [a, b] = xy(Garden.goal);
  label("EXIT", a + 44, b + 5, accent, 19);
  text(
    "status",
    step === path.length - 1
      ? "Arrived"
      : "Step " + step + " / " + (path.length - 1),
  );
  text("result", repairs.length + (repairs.length === 1 ? " wall" : " walls"));
  text("detail", path.length - 1 + " steps · " + cost + " energy units");
  text(
    "hint",
    repairs.length
      ? "Open cells " +
          repairs
            .map(
              (i) =>
                "(" + ((i % 11) + 1) + ", " + (Math.floor(i / 11) + 1) + ")",
            )
            .join(", ") +
          " in column, row order."
      : "The exit is reachable without removing any walls.",
  );
}
function reset() {
  grid = Garden.world("maze");
  for (let i = 0; i < 7; i++) grid[i * 11 + 4] = "rock";
  solve();
}
pointer((x, y, first) => {
  let col = Math.floor((x - 128) / 64),
    row = Math.floor((y - 26) / 64),
    i = col + row * 11;
  if (first) paint = el("brush").value;
  if (
    col < 0 ||
    row < 0 ||
    col >= 11 ||
    row >= 7 ||
    [Garden.start, Garden.goal].includes(i)
  )
    return;
  if (first && grid[i] === paint) paint = "grass";
  grid[i] = paint;
  solve();
}, true);
el("demo").onclick = reset;
el("blank").onclick = () => {
  grid = Garden.world("empty");
  solve();
};
el("run").onclick = () => {
  solve();
  timer = setInterval(() => {
    step++;
    draw();
    if (step === answer.path.length - 1) clearInterval(timer);
  }, 170);
};
el("save").onclick = () =>
  save("rover.json", JSON.stringify({ width: 11, grid, ...answer }));
reset();
