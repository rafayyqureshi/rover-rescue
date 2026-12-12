const t = require("node:test"),
  a = require("node:assert/strict"),
  G = require("../web/engine");
t("wall prevents movement", () => {
  const m = G.make();
  a.equal(m.step(0, 0).s, 0);
  a.equal(m.step(10, 1).s, 10);
  a.equal(m.step(3, 1).s, 3);
});
t("terminal reward signs", () => {
  let m = G.make();
  a.deepEqual(m.step(20, 1), { s: 21, r: 10, done: true });
  a.deepEqual(m.step(6, 1), { s: 7, r: -8, done: true });
});
t("seeded simulation repeats", () => {
  let x = G.make(),
    y = G.make();
  x.fit(1500);
  y.fit(1500);
  a.deepEqual(x.data.q, y.data.q);
  a.ok(x.route().success);
  a.ok(x.evaluate() > 0.7);
});
for (const mode of ["pond", "maze", "open"])
  t(mode + " is reachable under model-based planning", () => {
    let m = G.make(G.world(mode));
    m.optimal();
    a.ok(m.route().success);
    a.ok(m.evaluate() > 0.6);
  });
t("trapped cells end the deterministic replay", () => {
  let b = G.world("open");
  b[44] = b[56] = b[66] = "rock";
  let m = G.make(b);
  m.optimal();
  a.equal(m.route().success, false);
  a.equal(m.evaluate(), 0);
});
t("zero slip matches discounted shortest return", () => {
  let m = G.make(G.world("open"), { slip: 0 });
  m.optimal();
  let v = 10;
  for (let n = 0; n < 13; n++) v = -0.12 + 0.95 * v;
  a.ok(Math.abs(Math.max(...m.data.q[G.start]) - v) < 1e-5);
});
