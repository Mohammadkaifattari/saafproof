"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useT } from "@/lib/lang";
import flooded from "@/public/samples/gali-pani.jpg";
import clean from "@/public/samples/saaf.jpg";
import { LangButton } from "./LangButton";
import { Logo } from "./Logo";

// A square photo that covers the screen is as wide as the longer side of that screen.
const SIZES = "max(100vw, 100vh)";

/**
 * One pinned screen: the clean lane fills with water, the drain comes closer, then plain neel.
 * scroll-craft publishes the progress as --sc-p, and home.css turns it into opacity and scale.
 */
export function Story() {
  const t = useT();
  const story = useRef<HTMLElement>(null);

  useEffect(() => {
    // With reduced motion home.css lays the same four lines out as still pictures.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let left = false;
    let running: { destroy(): void } | undefined;
    void import("@/vendor/scrollcraft.js").then(() => {
      if (!left && story.current) {
        running = window.ScrollCraft?.mount(story.current.parentElement!);
      }
    });
    return () => {
      left = true;
      running?.destroy();
    };
  }, []);

  return (
    <section
      ref={story}
      className="story"
      aria-label={t("Ye app kis masle ke liye hai", "The problem this app is for")}
      data-sc-act="pin"
      data-sc-span="6"
    >
      <div className="story-stage" data-sc-stage>
        <div className="story-photos" aria-hidden="true">
          <Image src={clean} alt="" fill sizes={SIZES} preload fetchPriority="high" placeholder="blur" />
          <Image className="story-water" src={flooded} alt="" fill sizes={SIZES} loading="eager" />
        </div>
        <p className="story-label">{t("Namoone ki tasveer, AI se bani", "Sample photo, made by AI")}</p>
        <div className="story-neel" aria-hidden="true" />

        <div className="story-line story-azan" data-sc-cue="0 0.16 0 0.35">
          <p>
            <span>
              {t("Azan ho gayi.", "It is time to pray.")}
              <br />
              {t("Aap namaz ke liye nikle.", "You leave for the mosque.")}
            </span>
          </p>
        </div>
        <div className="story-line story-haal" data-sc-cue="0.192 0.352">
          <p>
            <span>{t("Aur gali ka ye haal hai.", "And this is your street.")}</span>
          </p>
        </div>
        <div className="story-line story-gutter" data-sc-cue="0.352 0.656 0.18 0.14">
          <p>
            <span>{t("Pair rakhein to cheentay.", "Step in and it splashes you.")}</span>
          </p>
          <p className="story-second">
            <span>{t("Ruk jayein to jamaat nikal jaye.", "Wait and you miss the prayer.")}</span>
          </p>
        </div>
        <div className="story-line story-suna" data-sc-cue="0.68 1 0.13 0">
          <p>{t("Phir suna: safai ho gayi.", "Then you hear: it was cleaned.")}</p>
          <p>{t("Kya waqai?", "Really?")}</p>
        </div>

        <header className="story-top">
          <span className="logo">
            <Logo />
          </span>
          <Link className="story-skip" href="/report">
            {t("Seedha app kholein", "Go to the app")}
          </Link>
          <LangButton />
        </header>
      </div>
    </section>
  );
}
