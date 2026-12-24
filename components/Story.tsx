"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import flooded from "@/public/samples/gali-pani.jpg";
import clean from "@/public/samples/saaf.jpg";
import { Logo } from "./Logo";

// A square photo that covers the screen is as wide as the longer side of that screen.
const SIZES = "max(100vw, 100vh)";

/**
 * One pinned screen: the clean lane fills with water, the drain comes closer, then plain neel.
 * scroll-craft publishes the progress as --sc-p, and home.css turns it into opacity and scale.
 */
export function Story() {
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
      aria-label="Ye app kis masle ke liye hai"
      data-sc-act="pin"
      data-sc-span="6"
    >
      <div className="story-stage" data-sc-stage>
        <div className="story-photos" aria-hidden="true">
          <Image src={clean} alt="" fill sizes={SIZES} preload fetchPriority="high" placeholder="blur" />
          <Image className="story-water" src={flooded} alt="" fill sizes={SIZES} loading="eager" />
        </div>
        <p className="story-label">Misaali tasveer, AI se bani</p>
        <div className="story-neel" aria-hidden="true" />

        <div className="story-line story-azan" data-sc-cue="0 0.16 0 0.35">
          <p>
            <span>
              Azan ho gayi.
              <br />
              Aap namaz ke liye nikle.
            </span>
          </p>
        </div>
        <div className="story-line story-haal" data-sc-cue="0.192 0.352">
          <p>
            <span>Aur gali ka ye haal hai.</span>
          </p>
        </div>
        <div className="story-line story-gutter" data-sc-cue="0.352 0.656 0.18 0.14">
          <p>
            <span>Pair rakhein to cheentay.</span>
          </p>
          <p className="story-second">
            <span>Ruk jayein to jamaat nikal jaye.</span>
          </p>
        </div>
        <div className="story-line story-suna" data-sc-cue="0.68 1 0.13 0">
          <p>Phir suna: safai ho gayi.</p>
          <p>Kya waqai?</p>
        </div>

        <header className="story-top">
          <span className="logo">
            <Logo />
          </span>
          <Link className="story-skip" href="/report">
            Seedha app kholein
          </Link>
        </header>
      </div>
    </section>
  );
}
