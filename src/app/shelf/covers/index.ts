import type { StaticImageData } from "next/image";
import eightySix from "./86.jpg";
import apocalypseNow from "./apocalypse-now.jpg";
import berserk from "./berserk.jpg";
import chernobyl from "./chernobyl.jpg";
import fate from "./fate.jpg";
import memoriesOfMurder from "./memories-of-murder.jpg";
import monogatari from "./monogatari.jpg";
import neonGenesisEvangelion from "./neon-genesis-evangelion.jpg";
import nierAutomata from "./nier-automata.jpg";
import noCountryForOldMen from "./no-country-for-old-men.jpg";
import notesFromUnderground from "./notes-from-underground.jpg";
import reZero from "./re-zero.jpg";
import slaughterhouseFive from "./slaughterhouse-five.jpg";
import theLastDaysOfSocrates from "./the-last-days-of-socrates.jpg";
import theWindUpBirdChronicle from "./the-wind-up-bird-chronicle.jpg";
import threeDaysOfHappiness from "./three-days-of-happiness.jpg";
import tokyoGhoul from "./tokyo-ghoul.jpg";
import violetEvergarden from "./violet-evergarden.jpg";

/**
 * Covers for the currently and favorites titles, keyed by the title exactly as the shelf writes it.
 * Socrates is a crop of David's The Death of Socrates, the painting on the Penguin edition's cover.
 */
export const COVERS: Record<string, StaticImageData> = {
    "86": eightySix,
    "Apocalypse Now": apocalypseNow,
    Berserk: berserk,
    Chernobyl: chernobyl,
    "Fate series": fate,
    "Memories of Murder": memoriesOfMurder,
    Monogatari: monogatari,
    "Neon Genesis Evangelion": neonGenesisEvangelion,
    "NieR: Automata": nierAutomata,
    "No Country for Old Men": noCountryForOldMen,
    "Notes from Underground": notesFromUnderground,
    "Re:Zero": reZero,
    "Slaughterhouse-Five": slaughterhouseFive,
    "The Last Days of Socrates": theLastDaysOfSocrates,
    "The Wind-Up Bird Chronicle": theWindUpBirdChronicle,
    "Three Days of Happiness": threeDaysOfHappiness,
    "Tokyo Ghoul": tokyoGhoul,
    "Violet Evergarden": violetEvergarden,
};
