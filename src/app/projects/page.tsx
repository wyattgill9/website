import type { Metadata } from "next";
import Container from "../components/container";
import InlineMd from "../components/inline-md";
import TopNav from "../components/top-nav";

// The old projects.html was noindex; kept that way until it's ready to be found.
export const metadata: Metadata = { title: "Projects", robots: { index: false } };

/** One entry. Strings are inline markdown; bullets are dimmed so their **bold** numbers and names read first. */
type Project = {
    title: string;
    dates?: string;
    langs?: string[];
    note?: string;
    /** The headline number, shown in the right column like a benchmark result. */
    metric?: string;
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
                note: "merged PRs to [indexable-inc/index](https://github.com/indexable-inc/index-bak)",
                metric: "113 PRs",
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
                dates: "Jan – Jun 2025",
                langs: ["c", "haskell"],
                note: "HigherOrderCO, the runtime behind Bend",
                metric: "~400 MIPS",
                bullets: [
                    "HVM3: **11** merged PRs. macOS and Linux CI, the test and benchmark harness, the GHC 9.12 upgrade, and a Linux allocation bug fixed by switching to mmap.",
                    "HVM3-Strict: top contributor, **59** commits across **9** merged PRs, which took the runtime from **98 → 127 MIPS**.",
                    "Pushed it to **~400 MIPS** single-threaded on x86 in [my fork](https://github.com/wyattgill9/HVM3-Strict), with 52/48-bit location packing, `extern inline` and core pinning.",
                ],
            },
            {
                title: "[walgit forge](https://github.com/wyattgill9/walgit2)",
                dates: "Aug – Oct 2026",
                langs: ["rust", "typescript"],
                note: "built on [tobi/walgit](https://github.com/tobi/walgit)",
                bullets: [
                    "Added issues, pull requests, line-comment reviews and merging to walgit, a git server whose only durable state is an object-store bucket. All of it is stored as WAL events.",
                    "Built the branches page and API, and the web UI theme.",
                ],
            },
            {
                title: "Other contributions",
                bullets: [
                    "[verlet-kernel](https://github.com/emotionscientific/verlet-kernel): #2 contributor, **13** merged PRs. CI was green while **53** of 2,635 tests failed in the devshell; [got that to 0](https://github.com/emotionscientific/verlet-kernel/pull/176).",
                    "[psyclyx/fix](https://github.com/psyclyx/fix): replaced an insertion sort with an [O(n log n) stable block sort](https://github.com/psyclyx/fix/pull/22).",
                    "[rawgrep](https://github.com/rakivo/rawgrep): Nix packaging, CI and a [flake restructure](https://github.com/rakivo/rawgrep/pull/33).",
                    "[Awesome-Ghostty](https://github.com/wyattgill9/Awesome-Ghostty): maintain the fork (**104★**) and merge community PRs.",
                ],
            },
        ],
    },
    {
        id: "tools",
        label: "tools",
        projects: [
            {
                title: "[lean-helix-view](https://github.com/wyattgill9/lean-helix-view)",
                dates: "Jun – Oct 2026",
                langs: ["rust"],
                bullets: [
                    "Lean 4 goals for Helix, shown in a terminal pane. Needs no changes to Helix or Lean: a transparent LSP proxy tracks the cursor, asks Lean for the goals there, and sends them to a TUI over a Unix socket.",
                ],
            },
            {
                title: "[bincache](https://github.com/wyattgill9/bincache) · [selene](https://github.com/wyattgill9/selene)",
                dates: "Jul – Aug 2026",
                langs: ["rust"],
                bullets: [
                    "**bincache**: a self-hosted Nix binary cache that speaks the standard substituter protocol, built on io_uring with one shard per core.",
                    "**selene**: a shard-per-core backend framework, rewriting the core of [helio](https://github.com/romange/helio) (the C++ framework under DragonflyDB) in Rust.",
                ],
            },
            {
                title: "Small tools",
                bullets: [
                    "[rust-nix-template](https://github.com/wyattgill9/rust-nix-template): a Rust + Nix workspace template, used by verlet-kernel, rawgrep and walgit.",
                    "[gif it](https://wyattgill.com/discord_gif_website/): turns an image or video into a Discord-sized GIF, entirely in the browser.",
                    "[nix-config](https://github.com/wyattgill9/nix-config): my NixOS setup.",
                ],
            },
        ],
    },
    {
        id: "earlier",
        label: "earlier",
        projects: [
            {
                title: "[Rafka](https://github.com/LYZJU2019/rafka)",
                dates: "Oct – Dec 2024",
                langs: ["rust"],
                bullets: [
                    "A Kafka-style peer-to-peer message broker. It started as my [proof of concept](https://github.com/wyattgill9/rafka_PoC), which was merged into the shared repo; I’m the top contributor of about six.",
                ],
            },
            {
                title: "Trading systems",
                langs: ["zig", "c++", "rust"],
                bullets: [
                    "[zig-ob](https://github.com/wyattgill9/zig-ob): an ITCH-compliant L3 order book in Zig, with a comptime protocol parser.",
                    "[cpp-orderbook](https://github.com/wyattgill9/cpp-orderbook): the same order book in C++.",
                    "[kv_store](https://github.com/wyattgill9/kv_store): a key-value store on an SPSC queue, **~2.7M inserts/s**.",
                ],
            },
            {
                title: "Small projects",
                bullets: [
                    "[NAND_MACHINE](https://github.com/wyattgill9/NAND_MACHINE): a 64-bit computer built from NAND gates that computes Fibonacci numbers.",
                    "[1MFC](https://github.com/wyattgill9/1MFC): a contest I ran for the fastest F(1,000,000) in Rust.",
                    "[rbaduk](https://github.com/wyattgill9/rbaduk): a Go board in **92 bytes**.",
                    "[rust-tsdb](https://github.com/wyattgill9/rust-tsdb): time-series storage with Gorilla compression.",
                    "[liu](https://github.com/wyattgill9/liu): a keyboard-layout analyzer.",
                ],
            },
        ],
    },
];

const Entry = ({ title, dates, langs, note, metric, bullets }: Project) => (
    <article className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6">
        <h3 className="text-[15px] font-medium">
            <InlineMd text={title} />
        </h3>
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
        <ul className="col-span-2 mt-3 flex flex-col gap-2">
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
                                    <Entry key={project.title} {...project} />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </Container>
        </div>
    );
}
