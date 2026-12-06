/*
 * Cuts a replay clip for the home page's order book out of a Nasdaq TotalView-ITCH 5.0 day file: the book for one
 * symbol as it stood at a moment, order by order in queue priority, then every message for it over the next stretch.
 * Nasdaq publishes sample days at https://emi.nasdaq.com/ITCH/Nasdaq%20ITCH/. Stream one through; it stops reading
 * once the window has passed, so a mid-morning clip only downloads the first part of the file:
 *
 *   curl -s https://emi.nasdaq.com/ITCH/Nasdaq%20ITCH/S120925-v50.txt.gz | gunzip -c \
 *     | node src/app/components/sims/itch-clip.ts NVDA 2025-12-09 10:05:00 120 > public/book/clip.json
 *
 * Orders far from the market are dropped (with every later message about them), and reference numbers are renumbered
 * from 1, so the clip stays small. Times are microseconds, each message's as a delta from the one before.
 */
import { writeSync } from "node:fs";

const [symbol, date, hms, seconds] = process.argv.slice(2);
const [h, mi, s] = hms.split(":").map(Number);
const from = ((h * 60 + mi) * 60 + s) * 1e9;
const to = from + Number(seconds) * 1e9;
const NEAR = 60; // ticks either side of the mid an order must rest within to be kept

type Live = { side: "B" | "S"; price: number; shares: number; seq: number; id: number };
const book = new Map<bigint, Live>(); // ITCH reference number → resting order
let locate = -1;
let seq = 0;
let nextId = 0;
const ids = new Map<bigint, number>(); // kept orders only
const msgs: (string | number)[][] = [];
let seed: (string | number)[][] | null = null;
let lastUs = 0;

/** The mid from the full book, in ticks (cents). */
const mid = () => {
    let bb = -Infinity;
    let ba = Infinity;
    for (const o of book.values()) {
        if (o.side === "B") bb = Math.max(bb, o.price);
        else ba = Math.min(ba, o.price);
    }
    return (bb + ba) / 2;
};
let midCache = NaN;
const near = (price: number) => Math.abs(price - midCache) <= NEAR;
const keep = (ref: bigint) => {
    const id = ++nextId;
    ids.set(ref, id);
    return id;
};
const out = (ts: number, m: (string | number)[]) => {
    const us = Math.round((ts - from) / 1e3);
    msgs.push([us - lastUs, ...m]);
    lastUs = us;
};

const take = (ts: number, inWindow: boolean, m: Buffer) => {
    const type = String.fromCharCode(m[0]);
    const ref = type === "P" ? BigInt(0) : m.readBigUInt64BE(11);
    const o = book.get(ref);
    const id = ids.get(ref);
    switch (type) {
        case "A":
        case "F": {
            const side = String.fromCharCode(m[19]) as "B" | "S";
            const shares = m.readUInt32BE(20);
            const price = m.readUInt32BE(32) / 100;
            book.set(ref, { side, price, shares, seq: seq++, id: 0 });
            if (inWindow && near(price)) out(ts, ["A", keep(ref), side, shares, price]);
            return;
        }
        case "E":
        case "C": {
            if (!o) return;
            const shares = m.readUInt32BE(19);
            o.shares -= shares;
            if (o.shares <= 0) book.delete(ref);
            // C executes at a price other than the order's own; a non-printable one is part of a cross, not a trade.
            const price = type === "C" ? m.readUInt32BE(32) / 100 : o.price;
            if (id && (type === "E" || m[31] === 0x59)) out(ts, ["E", id, shares, price]);
            else if (id) out(ts, ["X", id, shares]);
            return;
        }
        case "X": {
            if (!o) return;
            const shares = m.readUInt32BE(19);
            o.shares -= shares;
            if (o.shares <= 0) book.delete(ref);
            if (id) out(ts, ["X", id, shares]);
            return;
        }
        case "D":
            if (!o) return;
            book.delete(ref);
            if (id) out(ts, ["D", id]);
            return;
        case "U": {
            if (!o) return;
            const nref = m.readBigUInt64BE(19);
            const shares = m.readUInt32BE(27);
            const price = m.readUInt32BE(31) / 100;
            book.delete(ref);
            book.set(nref, { side: o.side, price, shares, seq: seq++, id: 0 });
            if (!inWindow) return;
            // Replaced out of range: gone. Replaced into range from far away: new.
            if (id && near(price)) out(ts, ["U", id, keep(nref), shares, price]);
            else if (id) out(ts, ["D", id]);
            else if (near(price)) out(ts, ["A", keep(nref), o.side, shares, price]);
            return;
        }
        case "P":
            if (inWindow) out(ts, ["P", m.readUInt32BE(20), m.readUInt32BE(32) / 100]);
    }
};

const snapshot = () => {
    midCache = mid();
    seed = [...book.entries()]
        .filter(([, o]) => near(o.price))
        .sort(([, a], [, b]) => a.seq - b.seq)
        .map(([ref, o]) => [keep(ref), o.side, o.price, o.shares]);
};

let buf: Buffer = Buffer.alloc(0);
let msgCount = 0;
process.stdin.on("data", (chunk: Buffer) => {
    buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
    let i = 0;
    while (i + 2 <= buf.length) {
        const len = buf.readUInt16BE(i);
        if (i + 2 + len > buf.length) break;
        const m = buf.subarray(i + 2, i + 2 + len);
        i += 2 + len;
        if (m[0] === 0x52 && m.toString("latin1", 11, 19).trim() === symbol) locate = m.readUInt16BE(1);
        if (locate < 0 || m.readUInt16BE(1) !== locate || !"AFECXDUP".includes(String.fromCharCode(m[0]))) continue;
        const ts = m.readUIntBE(5, 6);
        if (ts >= from && !seed) snapshot();
        if (ts >= to) return finish();
        // The mid moves; refresh the range test now and then rather than per message.
        if (seed && msgCount++ % 200 === 0) midCache = mid();
        take(ts, !!seed, m);
    }
    buf = Buffer.from(buf.subarray(i));
});
process.stdin.on("end", finish);

let finished = false;
function finish() {
    if (finished) return;
    finished = true;
    if (!seed) throw new Error(`no ${symbol} messages at or after ${hms}`);
    // Synchronous: exiting right after an async write to a pipe would cut it off.
    writeSync(1, JSON.stringify({ symbol, date, start: from, seconds: Number(seconds), book: seed, msgs }));
    process.exit(0);
}
