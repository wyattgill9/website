"use client";

import { useSyncExternalStore } from "react";
import { chengyuFor } from "../data/chengyu";

const never = () => () => {};

/** The day's idiom. The page is prerendered, so it's blank until the browser says what day it is there. */
export default function Chengyu() {
    const today = useSyncExternalStore(never, chengyuToday, () => null);
    if (!today) return null;
    const [hanzi, pinyin, meaning] = today;
    return (
        <section className="mt-16 max-w-[40rem] lowercase">
            <h2 className="mb-1 text-[12px] opacity-50">Chengyu of the day</h2>
            <p>
                <span lang="zh-Hans">{hanzi}</span> {/* Geist Mono has no ǎ ě ǐ ǒ ǔ; Geist Sans does. */}
                <span lang="zh-Latn" className="font-geistSans opacity-60">
                    {pinyin}
                </span>
            </p>
            <p>{meaning}</p>
        </section>
    );
}

const chengyuToday = () => chengyuFor();
