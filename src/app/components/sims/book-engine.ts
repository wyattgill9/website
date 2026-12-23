/*
 * A market-by-order (L3) limit order book replaying real Nasdaq order flow: a clip cut from a TotalView-ITCH 5.0
 * day file by itch-clip.ts. The clip opens with every resting order near the market in queue priority, then plays
 * each add, execution, cancel and replace at the time it happened, and loops.
 *
 * - Each price level is a FIFO queue of individual orders, so a fill shows at the front of its queue.
 * - Messages are ITCH's: A add, E executed, X partial cancel, D delete, U replace (new reference number, back of the
 *   queue), P a trade against a non-displayed order, which prints without touching the book.
 * - A visitor's sweep takes real orders out of the book; when the clip later fills or cancels one of them, that
 *   message finds nothing and is skipped.
 * - A sweep also moves the market: every later message is priced off where it left the touch, or the real flow would
 *   refill the old prices within a tenth of a second. An arriving order that now crosses one still resting at its old
 *   price trades with it, so the book never crosses.
 */

export type Side = "B" | "S";
/** `shift` is how far visitors had moved the market when it arrived, already in `price`. */
export type Order = { ref: number; side: Side; price: number; shares: number; born: number; shift: number };
/** A trade for the tape. `side` is the resting order's, so the aggressor is the other; a P print's side is moot. */
export type Msg = { ns: number; type: "E" | "P"; side: Side; shares: number; price: number };
/** For the renderer: a fill, where it happened. offset is shares ahead of it in the queue. */
export type Fx = { side: Side; price: number; offset: number; shares: number };

/** Times are microseconds since the previous message; prices are in ticks (cents), a midpoint print a half tick. */
type ClipMsg =
    | [number, "A", number, Side, number, number]
    | [number, "E", number, number, number]
    | [number, "X", number, number]
    | [number, "D", number]
    | [number, "U", number, number, number, number]
    | [number, "P", number, number];
export type Clip = {
    symbol: string;
    date: string;
    start: number; // nanoseconds since midnight, Eastern, as ITCH timestamps are
    seconds: number;
    book: [number, Side, number, number][]; // ref, side, price, shares, oldest first
    msgs: ClipMsg[];
};

const FEED_KEEP = 120;
const BAND = 10; // ticks a single marketable order may walk the book

export function createBookEngine(clip: Clip) {
    const bids = new Map<number, Order[]>();
    const asks = new Map<number, Order[]>();
    const refs = new Map<number, Order>();
    const feed: Msg[] = [];
    const fx: Fx[] = [];
    let clock = 0; // seconds into the clip
    let next = 0; // the next message to play…
    let nextAt = 0; // …and when, in clip seconds
    let shift = 0; // ticks visitors have moved the market, added to every price the clip sends
    const stats = { lastTrade: null as null | { price: number; side: Side; at: number } };

    const book = (s: Side) => (s === "B" ? bids : asks);
    const best = (s: Side) => {
        let b = s === "B" ? -Infinity : Infinity;
        for (const p of book(s).keys()) b = s === "B" ? Math.max(b, p) : Math.min(b, p);
        return b;
    };

    const emit = (m: Omit<Msg, "ns">, at: number) => {
        feed.push({ ...m, ns: clip.start + Math.round(at * 1e9) });
        if (feed.length > FEED_KEEP) feed.splice(0, feed.length - FEED_KEEP);
    };

    /** An order from the clip arrives: trades with anything it crosses, and the rest joins the queue. */
    const add = (ref: number, side: Side, clipPrice: number, shares: number, born: number) => {
        const price = clipPrice + shift;
        const other: Side = side === "B" ? "S" : "B";
        // Only a shifted market can cross.
        for (let p = best(other); shares > 0 && (side === "B" ? p <= price : p >= price); p = best(other))
            shares -= exec(book(other).get(p)![0], shares, p, born);
        if (!shares) return;
        const o: Order = { ref, side, price, shares, born, shift };
        refs.set(ref, o);
        const q = book(side).get(price);
        if (q) q.push(o);
        else book(side).set(price, [o]);
    };

    const remove = (o: Order) => {
        refs.delete(o.ref);
        const q = book(o.side).get(o.price)!;
        q.splice(q.indexOf(o), 1);
        if (!q.length) book(o.side).delete(o.price);
    };

    const offsetOf = (o: Order) => {
        let ahead = 0;
        for (const x of book(o.side).get(o.price)!) {
            if (x === o) break;
            ahead += x.shares;
        }
        return ahead;
    };

    /** Shares leave a resting order, as a fill; returns how many. */
    const exec = (o: Order, shares: number, price: number, at: number) => {
        const fill = Math.min(shares, o.shares);
        fx.push({ side: o.side, price: o.price, offset: offsetOf(o), shares: fill });
        emit({ type: "E", side: o.side, shares: fill, price }, at);
        o.shares -= fill;
        if (o.shares === 0) remove(o);
        stats.lastTrade = { price, side: o.side === "B" ? "S" : "B", at };
        return fill;
    };

    const play = (m: ClipMsg, at: number) => {
        if (m[1] === "P") return emit({ type: "P", side: "B", shares: m[2], price: m[3] + shift }, at);
        if (m[1] === "A") return add(m[2], m[3], m[5], m[4], at);
        const o = refs.get(m[2]);
        if (!o) return; // a visitor already took it
        if (m[1] === "E") exec(o, m[3], m[4] + o.shift, at);
        else if (m[1] === "D") remove(o);
        else if (m[1] === "U") {
            remove(o);
            add(m[3], o.side, m[5], m[4], at);
        } else {
            o.shares -= Math.min(m[3], o.shares);
            if (o.shares === 0) remove(o);
        }
    };

    const reset = () => {
        bids.clear();
        asks.clear();
        refs.clear();
        for (const [ref, side, price, shares] of clip.book) add(ref, side, price, shares, -1);
        next = 0;
        nextAt = 0;
        stats.lastTrade = null;
    };

    const step = (dt: number) => {
        clock += dt;
        while (next < clip.msgs.length && nextAt + clip.msgs[next][0] / 1e6 <= clock) {
            nextAt += clip.msgs[next][0] / 1e6;
            play(clip.msgs[next++], nextAt);
        }
        if (clock >= clip.seconds) {
            clock -= clip.seconds;
            reset();
        }
    };

    /**
     * A marketable order of `shares` from `side` (B buys, lifting asks): fills resting orders oldest-first, but no
     * more than BAND ticks through the book, like a marketable limit or an exchange price band would stop it. The
     * market then stays as far along as the sweep pushed it.
     */
    const sweep = (side: Side, shares: number) => {
        const passive: Side = side === "B" ? "S" : "B";
        const first = best(passive);
        const done = { shares: 0, cost: 0, levels: new Set<number>() };
        while (shares > 0 && book(passive).size) {
            const price = best(passive);
            if (Math.abs(price - first) > BAND) break;
            const fill = exec(book(passive).get(price)![0], shares, price, clock);
            shares -= fill;
            done.shares += fill;
            done.cost += fill * price;
            done.levels.add(price);
        }
        if (done.shares) shift += (side === "B" ? 1 : -1) * Math.min(BAND, Math.abs(best(passive) - first));
        return done;
    };

    reset();
    return {
        bids,
        asks,
        feed,
        fx,
        stats,
        best,
        step,
        sweep,
        now: () => clock,
        /** The clip's clock, as nanoseconds since midnight Eastern. */
        ns: () => clip.start + Math.round(clock * 1e9),
    };
}
