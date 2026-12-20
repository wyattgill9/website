"use client";
import { motion } from "motion/react";
import { useState } from "react";
import { useGlobal } from "../../context-providers/global-provider";
import Container from "./container";
import { SOURCES } from "../data/sources";

const SOCIALS = [
    { label: "github", href: "https://github.com/wyattgill9" },
    { label: "linkedin", href: "https://www.linkedin.com/in/wyatt-gill-17380b323/" },
    { label: "x", href: "https://x.com/WyattGill_" },
    { label: "email", href: "mailto:wyattgill01@outlook.com" },
    { label: "spotify", href: "https://open.spotify.com/user/31m3ssoq4vnipec7zglk2quiauaq" },
    { label: "steam", href: "https://steamcommunity.com/id/rainyzen" },
];

const UNDERLINE =
    "underline decoration-[color-mix(in_srgb,var(--foreground-color)_35%,transparent)] decoration-1 underline-offset-[5px] outline-none transition-opacity duration-150 hover:decoration-foreground focus-visible:decoration-foreground";

const QuoteLines = () => (
    <>
        {/* 鲤鱼跃龙门, "the carp leaps the dragon gate": a carp that clears the falls becomes a dragon. */}
        <span lang="zh-Hans">鲤鱼跃龙门</span>
        <br />
        the carp that clears the gate
        <br />
        becomes a dragon
    </>
);

const Socials = ({ className }: { className?: string }) => (
    <p className={className}>
        {SOCIALS.map(({ label, href }, i) => (
            <span key={label}>
                {i > 0 && <span className="opacity-40"> · </span>}
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${UNDERLINE} opacity-60 hover:opacity-100 focus-visible:opacity-100`}
                >
                    {label}
                </a>
            </span>
        ))}
    </p>
);

/** `epigraph` sits above the bio: the carp quote by default, or whatever the background experiment narrates. */
const FrontPage = ({ epigraph = <QuoteLines /> }: { epigraph?: React.ReactNode }) => {
    const { isMobile } = useGlobal();

    if (isMobile === null) return null;
    return isMobile ? mobilePage(epigraph) : desktopPage(epigraph);
};

const desktopPage = (epigraph: React.ReactNode) => {
    return (
        <Container
            as="header"
            className="flex h-full flex-col justify-end gap-10 bg-transparent pb-32 pt-32 text-foreground [@media(max-height:720px)]:gap-6 [@media(max-height:720px)]:pb-12 [@media(max-height:720px)]:pt-20"
        >
            <motion.div
                data-dragon-avoid
                className="font-geistMono text-[14px] lowercase leading-relaxed tracking-[0.02em]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ duration: 0.4 }}
            >
                {epigraph}
            </motion.div>
            <motion.div
                data-dragon-avoid
                className="max-w-[54rem] font-geistMono text-[15px] leading-[max(22px,3vh)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
            >
                <Bio />
                <Socials className="mt-[1.5vh]" />
            </motion.div>
        </Container>
    );
};

/** One line each for mind, body and hands, left unlabelled. */
const PURSUITS = [
    ["mandarin", "code", "weiqi", "reading"],
    ["gym", "golf", "mountains"],
    ["guitar", "balisong"],
];

/** The name, then three lines about work; the name is a link that swaps them for three lines of pursuits. */
const Bio = ({ className }: { className?: string }) => {
    const [pursuits, setPursuits] = useState(false);
    return (
        <>
            <h1>
                <button
                    type="button"
                    aria-expanded={pursuits}
                    onClick={() => setPursuits(!pursuits)}
                    className={UNDERLINE}
                >
                    Wyatt Gill
                </button>
                .
            </h1>
            <motion.div
                key={String(pursuits)}
                className={className}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
            >
                {pursuits ? (
                    PURSUITS.map((line) => (
                        <p key={line[0]}>
                            {line.map((p, i) => (
                                <span key={p}>
                                    {i > 0 && <span className="opacity-40"> · </span>}
                                    {p}
                                </span>
                            ))}
                        </p>
                    ))
                ) : (
                    <>
                        <p>
                            Systems engineer in San Francisco, most recently @ <Mention source="ix">ix.dev</Mention>.
                        </p>
                        <p>
                            <Mention source="rust">Rust</Mention> and <Mention source="cpp">C++</Mention> on{" "}
                            <Mention source="nixos">NixOS</Mention>, with <Mention source="helix">Helix</Mention> +{" "}
                            <Mention source="tmux">tmux</Mention>.
                        </p>
                        <p>
                            Favorite paper: <Mention source="raft">Raft</Mention>.
                        </p>
                    </>
                )}
            </motion.div>
        </>
    );
};

/** A mention in the bio: an underlined link straight to its site. */
const Mention = ({ source, children }: { source: string; children: React.ReactNode }) => (
    <a href={SOURCES[source]} target="_blank" rel="noopener noreferrer" className={UNDERLINE}>
        {children}
    </a>
);

const mobilePage = (epigraph: React.ReactNode) => {
    return (
        // Top padding clears the floating nav pill.
        <Container
            as="header"
            className="flex h-full flex-col justify-end gap-8 bg-transparent pb-12 pt-28 font-geistMono text-foreground [@media(max-height:640px)]:gap-5 [@media(max-height:640px)]:pb-8"
        >
            <motion.div
                data-dragon-avoid
                className="text-[13px] lowercase leading-relaxed tracking-[0.02em]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ duration: 0.4 }}
            >
                {epigraph}
            </motion.div>
            <motion.div
                data-dragon-avoid
                className="flex flex-col gap-3 text-[14px] leading-[1.6]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
            >
                <Bio className="flex flex-col gap-3" />
                <Socials className="mt-2" />
            </motion.div>
        </Container>
    );
};

export default FrontPage;
