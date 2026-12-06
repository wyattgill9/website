// Run: node --experimental-strip-types src/app/components/sims/book-engine.test.ts
// Plays the NVDA clip through twice (so across the loop), with a visitor sweeping both ways every half second.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createBookEngine, type Clip } from "./book-engine.ts";

const clip: Clip = JSON.parse(readFileSync(new URL("../../../../public/book/nvda.json", import.meta.url), "utf8"));
const e = createBookEngine(clip);
const DT = 1 / 60;
let trades = 0;
let oneTick = 0;
const steps = Math.ceil((clip.seconds * 2) / DT);
for (let i = 0; i < steps; i++) {
    e.step(DT);
    if (i % 30 === 0) e.sweep(i % 60 === 0 ? "B" : "S", 3000);
    const bb = e.best("B");
    const ba = e.best("S");
    assert.ok(Number.isFinite(bb) && Number.isFinite(ba), `a side of the book emptied at step ${i}`);
    assert.ok(bb < ba, `crossed or locked book at step ${i}: ${bb} ≥ ${ba}`);
    if (ba - bb === 1) oneTick++;
    for (const book of [e.bids, e.asks])
        for (const [p, q] of book) {
            assert.ok(q.length > 0, "empty level left in the map");
            for (const o of q) assert.ok(o.shares > 0 && o.price === p, "order on the wrong level or empty");
        }
    trades += e.feed.splice(0).length;
    e.fx.length = 0;
}
console.log({
    tradesPerSec: (trades / (clip.seconds * 2)).toFixed(1),
    oneTickSpread: `${((oneTick / steps) * 100).toFixed(1)}%`,
});
assert.ok(trades / (clip.seconds * 2) > 10, "the clip should trade steadily");
console.log("book engine ok");
