const test = require("node:test"),
  assert = require("node:assert/strict"),
  C = require("../web/core.js");
test("minimum wall repair", () => {
  assert.equal(
    C.route(["grass", "rock", "grass", "grass", "rock", "grass"], 3, 0, 5)
      .repairs.length,
    1,
  );
});
test("avoids breaking a wall even on longer path", () => {
  assert.deepEqual(
    C.route(["grass", "rock", "grass", "grass", "grass", "grass"], 3, 0, 2)
      .path,
    [0, 3, 4, 5, 2],
  );
});
