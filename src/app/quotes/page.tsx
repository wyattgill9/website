import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Container from "../components/container";
import InlineMd from "../components/inline-md";
import TopNav from "../components/top-nav";

export const metadata: Metadata = { title: "Quotes", description: "Lines that stuck." };

/** quotes.md: blocks split by blank lines, each `> ` line is a line of the quote, except a `— ` line, which says who. */
function load() {
    const md = readFileSync(path.join(process.cwd(), "src/app/quotes/quotes.md"), "utf8");
    return md
        .replace(/<!--[\s\S]*?-->/g, "")
        .split(/\n\s*\n/)
        .map((block) => {
            const lines = block.split("\n").map((line) => line.replace(/^>\s?/, "").trim());
            // `**name** · where it's from`: the name, then the rest under it.
            const [who, ...from] =
                lines
                    .find((line) => line.startsWith("— "))
                    ?.slice(2)
                    .split(" · ") ?? [];
            return { text: lines.filter((line) => line && !line.startsWith("— ")), who, from: from.join(" · ") };
        })
        .filter(({ text }) => text.length);
}

/** A list of rows split by hairlines, quote on the left, who said it in a narrow column on the right. */
export default function Quotes() {
    const quotes = load();
    return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <TopNav solid />
            <Container as="main" className="pb-40 pt-28 lg:pt-36">
                <header className="flex max-w-[52rem] items-baseline justify-between pb-6 font-geistMono text-[12px] uppercase tracking-[0.12em]">
                    <h1 className="opacity-60">Quotes</h1>
                    <span className="tabular-nums opacity-30">{String(quotes.length).padStart(2, "0")}</span>
                </header>
                <ol className="flex max-w-[52rem] flex-col divide-y divide-[color-mix(in_srgb,var(--foreground-color)_10%,transparent)] border-t border-[color-mix(in_srgb,var(--foreground-color)_10%,transparent)]">
                    {quotes.map(({ text, who, from }) => (
                        <li
                            key={text.join()}
                            className="grid gap-y-5 py-10 md:grid-cols-[minmax(0,1fr)_13rem] md:gap-x-12 lg:py-12"
                        >
                            {/* The translation reads first; an _italic_ line (the original language) sits under it, smaller and dimmed. */}
                            <blockquote className="font-geistSans [text-wrap:pretty] [&_em]:not-italic">
                                {text.map((line) =>
                                    /^_.*_$/.test(line) ? (
                                        <p key={line} className="mt-3 text-[15px] leading-[1.5] opacity-[.45]">
                                            {line.slice(1, -1)}
                                        </p>
                                    ) : (
                                        <p
                                            key={line}
                                            className="text-[21px] font-medium leading-[1.35] tracking-[-0.015em] lg:text-[24px]"
                                        >
                                            <InlineMd text={line} />
                                        </p>
                                    )
                                )}
                            </blockquote>
                            {who && (
                                <footer className="font-geistMono text-[12px] leading-[1.6] md:pt-[0.55em]">
                                    <p>
                                        <InlineMd text={who} />
                                    </p>
                                    {from && (
                                        <p className="mt-1 opacity-[.45]">
                                            <InlineMd text={from} />
                                        </p>
                                    )}
                                </footer>
                            )}
                        </li>
                    ))}
                </ol>
            </Container>
        </div>
    );
}
