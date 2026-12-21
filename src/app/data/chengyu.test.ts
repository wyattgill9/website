// Run: node --experimental-strip-types src/app/data/chengyu.test.ts
import assert from "node:assert/strict";
import { CHENGYU, chengyuFor } from "./chengyu.ts";

assert.equal(CHENGYU.length, 50);
assert.equal(new Set(CHENGYU.map(([hanzi]) => hanzi)).size, 50);
for (const [hanzi, pinyin] of CHENGYU) {
    assert.match(hanzi, /^\p{Script=Han}{4}$/u);
    assert.equal(pinyin.split(" ").length, 4, hanzi);
}

// Several zones, so the daylight-saving days are covered too.
for (const tz of ["America/Los_Angeles", "Asia/Shanghai", "Pacific/Kiritimati", "UTC"]) {
    process.env.TZ = tz;
    // 2027 into a leap year: the idiom holds from midnight to midnight, and returns exactly 50 days later.
    for (let d = 1; d <= 365 + 366; d++) {
        const today = chengyuFor(new Date(2027, 0, d));
        assert.equal(today, chengyuFor(new Date(2027, 0, d, 23, 59, 59)), `${tz}: changed during day ${d}`);
        for (let gap = 1; gap < 50; gap++) assert.notEqual(today, chengyuFor(new Date(2027, 0, d + gap)));
        assert.equal(today, chengyuFor(new Date(2027, 0, d + 50)));
    }
}
assert.equal(chengyuFor(new Date(2026, 11, 20))[0], "脱颖而出");
assert.equal(chengyuFor(new Date(2027, 0, 1))[0], "焕然一新");
console.log("ok");
