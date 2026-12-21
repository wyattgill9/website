import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Container from "../components/container";
import InlineMd from "../components/inline-md";
import TopNav from "../components/top-nav";
import Chengyu from "./chengyu";

export const metadata: Metadata = { title: "Quotes" };

/** quotes.md: blocks split by blank lines, each `> ` line is a line of the quote, except a `— ` line, which says who. */
function load() {
    const md = readFileSync(path.join(process.cwd(), "src/app/quotes/quotes.md"), "utf8");
    return md
        .replace(/<!--[\s\S]*?-->/g, "")
        .split(/\n\s*\n/)
        .map((block) => {
            const lines = block.split("\n").map((line) => line.replace(/^>\s?/, "").trim());
            return {
                text: lines.filter((line) => line && !line.startsWith("— ")),
                by: lines.find((line) => line.startsWith("— ")),
            };
        })
        .filter(({ text }) => text.length);
}

export default function Quotes() {
    return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <TopNav solid />
            <Container as="main" className="pb-24 pt-28 font-geistMono text-[14px] leading-[1.7]">
                <h1 className="mb-12 text-[15px]">Quotes</h1>
                <ul className="flex max-w-[40rem] flex-col gap-10">
                    {load().map(({ text, by }) => (
                        // Lowercase like the home page's quote; mono has no italic, so the original language is only dimmed.
                        <li key={text.join()} className="[&_em]:not-italic">
                            {text.map((line) => (
                                <p key={line} className="lowercase">
                                    <InlineMd text={line} />
                                </p>
                            ))}
                            {by && (
                                <p className="mt-1 text-[12px] opacity-50 [&_strong]:font-normal">
                                    <InlineMd text={by} />
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
                <Chengyu />
            </Container>
        </div>
    );
}
