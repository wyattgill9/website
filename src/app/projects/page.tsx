import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Container from "../components/container";
import InlineMd from "../components/inline-md";
import TopNav from "../components/top-nav";
import walgit from "./walgit.png";

// The old projects.html was noindex; kept that way until it's ready to be found.
export const metadata: Metadata = { title: "Projects", robots: { index: false } };

/** One entry. Strings are inline markdown; bullets are dimmed so their **bold** numbers and names read first. */
type Project = {
    /** Left out for a plain list of small things at the end of a section. */
    title?: string;
    dates?: string;
    langs?: string[];
    note?: string;
    /** Shown in the right column, level with the title: a role or a headline number. */
    metric?: string;
    /** A screenshot shown under the title while it's hovered. */
    preview?: StaticImageData;
    bullets: string[];
};

const SECTIONS: { id: string; label: string; projects: Project[] }[] = [
    {
        id: "work",
        label: "work",
        projects: [
            {
                title: "[Indexable (ix.dev)](https://ix.dev)",
                dates: "May – Jul 2026",
                langs: ["nix", "rust"],
                metric: "Systems Engineer",
                bullets: [
                    "Ran the company’s entire infrastructure as **100k+** lines of pure Nix: the build system, caching, CI and the cluster.",
                    "Primary developer of nox, a Rust implementation of Nix.",
                    "Developed numerous internal tools, like [blast-radius](https://github.com/indexable-inc/index-bak/pull/575).",
                    "Worked on astlog, our own Datalog implementation that runs queries over ASTs.",
                    "A [grep-able data lake](https://github.com/indexable-inc/index-bak/pull/785) of everything in the company, backed by Mixedbread: every developer’s chats, every document, every line of code, every Slack message.",
                ],
            },
        ],
    },
    {
        id: "open-source",
        label: "open source",
        projects: [
            {
                title: "[HVM3](https://github.com/HigherOrderCO/HVM3) / [HVM3-Strict](https://github.com/HigherOrderCO-archive/HVM3-Strict)",
                langs: ["c", "haskell"],
                note: "for [HigherOrderCO](https://github.com/HigherOrderCO), the company behind the [Bend](https://bend-lang.com) language",
                bullets: [
                    "HVM3: **11** merged PRs. macOS and Linux CI, the test and benchmark harness, the GHC 9.12 upgrade, and a Linux allocation bug fixed by switching to mmap.",
                    "HVM3-Strict: top contributor, **59** commits across **9** merged PRs, which took the runtime from **98 → 127 MIPS**.",
                    "Pushed it to **~400 MIPS** single-threaded on x86 in [my fork](https://github.com/wyattgill9/HVM3-Strict), with 52/48-bit location packing, `extern inline` and core pinning.",
                ],
            },
            {
                title: "Other contributions",
                bullets: [
                    "[verlet-kernel](https://github.com/emotionscientific/verlet-kernel): 2nd largest contributor, and the harness I use every day.",
                    "[psyclyx/fix](https://github.com/psyclyx/fix): [bug hunting](https://github.com/psyclyx/fix/issues?q=author%3Awyattgill9) across the evaluator, and an [O(n log n) stable block sort](https://github.com/psyclyx/fix/pull/22).",
                    "[rawgrep](https://github.com/rakivo/rawgrep): [Nix packaging](https://github.com/rakivo/rawgrep/pull/33) and CI.",
                    "[Awesome-Ghostty](https://github.com/wyattgill9/Awesome-Ghostty): maintain the fork (**104★**) and merge community PRs.",
                ],
            },
        ],
    },
    {
        id: "personal",
        label: "personal",
        projects: [
            {
                title: "[walgit forge](https://github.com/wyattgill9/walgit2)",
                dates: "Aug – Oct 2026",
                langs: ["rust", "typescript"],
                preview: walgit,
                bullets: ["A full git forge based on [walgit](https://github.com/tobi/walgit)."],
            },
            {
                title: "[bincache](https://github.com/wyattgill9/bincache)",
                dates: "Jul – Aug 2026",
                langs: ["rust"],
                bullets: ["A self-hostable Nix binary cache on io_uring, one shard per core."],
            },
            {
                title: "[lean-helix-view](https://github.com/wyattgill9/lean-helix-view)",
                dates: "Jun – Oct 2026",
                langs: ["rust"],
                bullets: ["A live Lean 4 goal view for Helix, with no changes to Helix or Lean."],
            },
        ],
    },
    {
        id: "other",
        label: "other",
        projects: [
            {
                bullets: [
                    "[zig-ob](https://github.com/wyattgill9/zig-ob) / [cpp-orderbook](https://github.com/wyattgill9/cpp-orderbook): an ITCH-compliant L3 order book, in Zig with a comptime protocol parser and again in C++.",
                    "[kv_store](https://github.com/wyattgill9/kv_store): a key-value store on an SPSC queue, **~2.7M inserts/s**.",
                    "[rust-tsdb](https://github.com/wyattgill9/rust-tsdb): time-series storage with Gorilla compression.",
                    "[rust-nix-template](https://github.com/wyattgill9/rust-nix-template): a Rust + Nix workspace template, used by verlet-kernel, rawgrep and walgit.",
                    "[gif it](https://wyattgill.com/discord_gif_website/): turns an image or video into a Discord-sized GIF, entirely in the browser.",
                ],
            },
        ],
    },
];

const Entry = ({ title, dates, langs, note, metric, preview, bullets }: Project) => (
    <article className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6">
        {title && (
            <h3 className="group relative w-fit text-[15px] font-medium">
                <InlineMd text={title} />
                {/* ponytail: CSS hover only, so phones never see it; same card look as the shelf's CoverHover. */}
                {preview && (
                    <span className="pointer-events-none absolute left-0 top-full z-50 mt-2 hidden w-[min(32rem,calc(100vw-3rem))] rounded-[8px] bg-[color-mix(in_srgb,var(--foreground-color)_7%,var(--background-color))] p-[6px] shadow-[0_12px_40px_rgba(0,0,0,0.35)] duration-150 animate-in fade-in-0 group-hover:block">
                        <Image src={preview} alt="" sizes="512px" placeholder="blur" className="w-full rounded-[4px]" />
                    </span>
                )}
            </h3>
        )}
        {/* The number sits level with the title, right-aligned, like a result in a benchmark table. */}
        <div className="row-span-2 text-right text-[15px] tabular-nums">{metric}</div>
        {(dates || langs || note) && (
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
                {dates && <span className="tabular-nums opacity-50">{dates}</span>}
                {langs && <span className="opacity-70">{langs.join(" · ")}</span>}
                {note && (
                    <span className="opacity-50">
                        <InlineMd text={note} />
                    </span>
                )}
            </p>
        )}
        <ul className={`col-span-2 flex flex-col gap-2 ${title ? "mt-3" : ""}`}>
            {bullets.map((text) => (
                <li key={text} className="flex gap-3">
                    <span aria-hidden="true" className="select-none opacity-30">
                        -
                    </span>
                    <span className="text-[color-mix(in_srgb,var(--foreground-color)_70%,transparent)]">
                        <InlineMd text={text} />
                    </span>
                </li>
            ))}
        </ul>
    </article>
);

export default function Projects() {
    return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <TopNav solid />
            <Container as="main" className="pb-24 pt-28 font-geistMono text-[14px] leading-[1.7]">
                <h1 className="text-[15px]">Projects</h1>
                <nav aria-label="Sections" className="mb-14 mt-2 flex flex-wrap gap-x-4 text-[12px]">
                    {SECTIONS.map(({ id, label }) => (
                        <a key={id} href={`#${id}`} className="opacity-50 transition-opacity hover:opacity-100">
                            {label}
                        </a>
                    ))}
                </nav>
                <div className="flex max-w-[54rem] flex-col gap-16">
                    {SECTIONS.map(({ id, label, projects }) => (
                        <section key={id} id={id} className="scroll-mt-28">
                            <h2 className="mb-6 text-[12px] lowercase tracking-[0.04em] opacity-50">{label}</h2>
                            <div className="flex flex-col gap-10">
                                {projects.map((project) => (
                                    <Entry key={project.title ?? "small"} {...project} />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </Container>
        </div>
    );
}
