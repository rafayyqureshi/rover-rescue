const Core = (() => {
  function route(grid, w, start, goal) {
    const n = grid.length,
      dist = Array(n).fill(Infinity),
      prev = [],
      queue = new Set([start]),
      penalty = 4 * n + 1;
    dist[start] = 0;
    while (queue.size) {
      let a = [...queue].reduce((a, b) => (dist[a] < dist[b] ? a : b));
      queue.delete(a);
      if (a === goal) break;
      for (let b of [a - w, a + w, a - 1, a + 1]) {
        if (
          b < 0 ||
          b >= n ||
          (Math.abs(a - b) === 1 && Math.floor(a / w) !== Math.floor(b / w))
        )
          continue;
        let cost =
          dist[a] +
          (grid[b] === "rock" ? penalty + 1 : grid[b] === "pond" ? 4 : 1);
        if (cost < dist[b]) {
          dist[b] = cost;
          prev[b] = a;
          queue.add(b);
        }
      }
    }
    const path = [goal];
    while (path[0] !== start) path.unshift(prev[path[0]]);
    return {
      path,
      repairs: path.filter((i) => grid[i] === "rock"),
      cost: dist[goal] % penalty,
    };
  }
  return { route };
})();
if (typeof module !== "undefined") module.exports = Core;
