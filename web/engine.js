const Garden = (() => {
  const W = 11,
    H = 7,
    N = W * H,
    start = 55,
    goal = 21;
  function world(mode = "pond") {
    let rocks =
      mode === "pond"
        ? [4, 12, 15, 18, 27, 28, 30, 35, 37, 42, 58, 61, 64, 70, 71]
        : mode === "maze"
          ? [
              2, 4, 6, 17, 24, 26, 28, 30, 35, 37, 41, 50, 52, 57, 59, 63, 68,
              70,
            ]
          : [];
    let ponds =
      mode === "pond"
        ? [7, 22, 25, 36, 50, 62, 68]
        : mode === "maze"
          ? [5, 11, 13, 40, 65]
          : [];
    return Array.from({ length: N }, (_, i) =>
      rocks.includes(i) ? "rock" : ponds.includes(i) ? "pond" : "grass",
    );
  }
  function make(board = world(), settings = {}) {
    const {
      gamma = 0.95,
      alpha = 0.24,
      epsilon = 0.19,
      slip = 0.08,
      seed = 67,
    } = settings;
    let state = seed,
      episodes = 0,
      wins = 0,
      history = [];
    const rng = () =>
      (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
    let q = Array.from({ length: N }, () => [0, 0, 0, 0]);
    const terminal = (s) => s === goal || board[s] === "pond";
    function step(s, a) {
      let i = s + [-W, 1, W, -1][a];
      if (
        i < 0 ||
        i >= N ||
        Math.abs((i % W) - (s % W)) > 1 ||
        board[i] === "rock"
      )
        i = s;
      return {
        s: i,
        r: i === goal ? 10 : board[i] === "pond" ? -8 : i === s ? -0.45 : -0.12,
        done: terminal(i),
      };
    }
    function action(s, random = false) {
      const max = Math.max(...q[s]),
        ids = [0, 1, 2, 3].filter((i) => q[s][i] === max);
      return ids[random ? Math.floor(rng() * ids.length) : 0];
    }
    function fit(n) {
      for (let k = 0; k < n; k++) {
        let s = start,
          total = 0;
        for (let i = 0; i < 150; i++) {
          const a = rng() < epsilon ? Math.floor(rng() * 4) : action(s, true);
          const out = step(
            s,
            rng() < slip ? (a + (rng() < 0.5 ? 1 : 3)) % 4 : a,
          );
          const y = out.r + (out.done ? 0 : gamma * Math.max(...q[out.s]));
          q[s][a] += alpha * (y - q[s][a]);
          s = out.s;
          total += out.r;
          if (out.done) break;
        }
        if (s === goal) wins++;
        history.push({ won: s === goal, total });
        if (history.length > 5000) history.shift();
        episodes++;
      }
    }
    function optimal() {
      let next;
      for (let it = 0; it < 600; it++) {
        let change = 0;
        next = q.map((v, i) => {
          if (terminal(i) || board[i] === "rock") return v.slice();
          return v.map((val, a) => {
            let y = 0;
            for (let j = 0; j < 3; j++) {
              const out = step(i, (a + (j === 0 ? 0 : j === 1 ? 1 : 3)) % 4);
              y +=
                (j ? slip / 2 : 1 - slip) *
                (out.r + (out.done ? 0 : gamma * Math.max(...q[out.s])));
            }
            change = Math.max(change, Math.abs(y - val));
            return y;
          });
        });
        q = next;
        if (change < 1e-7) break;
      }
    }
    function route() {
      const path = [start];
      let s = start,
        total = 0;
      while (!terminal(s) && path.length <= N) {
        const out = step(s, action(s));
        total += out.r;
        s = out.s;
        const seen = path.includes(s);
        path.push(s);
        if (seen) break;
      }
      return {
        path,
        total,
        success: s === goal,
        reason:
          s === goal
            ? "Goal reached"
            : board[s] === "pond"
              ? "Pond reached"
              : "Loop detected",
      };
    }
    function evaluate(n = 100) {
      let x = 1234;
      const next = () =>
        (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296;
      let hits = 0;
      for (let j = 0; j < n; j++) {
        let s = start;
        for (let i = 0; i < 150 && !terminal(s); i++) {
          let a = action(s);
          if (next() < slip) a = (a + (next() < 0.5 ? 1 : 3)) % 4;
          s = step(s, a).s;
        }
        if (s === goal) hits++;
      }
      return hits / n;
    }
    return {
      step,
      fit,
      action,
      optimal,
      route,
      evaluate,
      get data() {
        return {
          episodes,
          wins,
          history,
          q,
          board,
          settings: { gamma, alpha, epsilon, slip, seed },
        };
      },
    };
  }
  return { world, make, W, H, N, start, goal };
})();
if (typeof module !== "undefined") module.exports = Garden;
