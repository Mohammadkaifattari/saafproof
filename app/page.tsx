"use client";

import { Noto_Nastaliq_Urdu } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Compare } from "@/components/Compare";
import { InstallNote } from "@/components/InstallNote";
import { LangQuestion } from "@/components/LangQuestion";
import { SiteHeader } from "@/components/SiteHeader";
import { Story } from "@/components/Story";
import { useLang, useT } from "@/lib/lang";
import type { Words } from "@/lib/words";
// The same three photos as in the sample reports, so there is only one place to change them.
import dirty from "@/scripts/misaali/kachra.jpg";
import clean from "@/scripts/misaali/saaf.jpg";
import someLeft from "@/scripts/misaali/thora-baqi.jpg";
import myStreet from "./images/meri-gali.jpg";
import "./home.css";

// One line far below the story, so it does not hold up the first screen.
const nastaliq = Noto_Nastaliq_Urdu({ weight: "500", subsets: ["arabic"], preload: false });

const THREE: {
  photo: typeof dirty;
  alt: Words;
  title: Words;
  words: Words;
  look?: "baqi" | "saaf";
}[] = [
  {
    photo: dirty,
    alt: ["Gali mein kachre ka dher", "A pile of garbage in a street"],
    title: ["Kachra dikhaya gaya", "Garbage was reported"],
    words: ["Photo aur jagah, bas itna.", "A photo and a place, that is all."],
  },
  {
    photo: someLeft,
    alt: ["Wahi gali, thora kachra abhi bhi para hai", "The same street, some garbage is still there"],
    title: ["Thora kaam baqi", "Some work left"],
    words: ["Safai dobara koi aur le sakta hai.", "Someone else can take the clean-up again."],
    look: "baqi",
  },
  {
    photo: clean,
    alt: ["Wahi gali, bilkul saaf", "The same street, all clean"],
    title: ["Saaf ho gaya", "Clean now"],
    words: ["Ab saboot sab ke saamne hai.", "Now everyone can see the proof."],
    look: "saaf",
  },
];

export default function Home() {
  const t = useT();
  const { lang } = useLang();
  return (
    <main>
      <LangQuestion />
      <Story />
      <SiteHeader inPage />

      <Compare>
        <h1>
          {t("Safai hui?", "Cleaned?")} <span>{t("Saboot dekhein.", "See the proof.")}</span>
        </h1>
        {lang === "roman" && (
          <p className={`urdu ${nastaliq.className}`} lang="ur" dir="rtl">
            صفائی ہوئی؟ ثبوت دیکھیں۔
          </p>
        )}
        <div className="compare-links">
          <Link className="button" href="/report">
            {t("Kachra dikhayein", "Report garbage")}
          </Link>
          <Link className="button button-quiet" href="/piles">
            {t("Safai mein madad karein", "Help clean up")}
          </Link>
        </div>
      </Compare>

      <InstallNote inPage />

      <section className="three" aria-labelledby="three-title">
        <div className="three-top">
          <h2 id="three-title">{t("Ek gali, teen tasveerein", "One street, three photos")}</h2>
          <p>
            {t(
              "Madadgar kahe “ho gaya”, to app purani aur nayi tasveer mila kar dekhti hai.",
              "When a volunteer says “done”, the app compares the old photo with the new one.",
            )}
          </p>
        </div>
        <div className="three-photos">
          {THREE.map(({ photo, alt, title, words, look }) => (
            <figure key={title[0]}>
              <Image src={photo} alt={t(...alt)} sizes="(max-width: 899px) 100vw, 34vw" />
              <span className="cap cap-credit">
                {t("Namoone ki tasveer, AI se bani", "Sample photo, made by AI")}
              </span>
              <figcaption>
                <h3 className={look}>{t(...title)}</h3>
                <p>{t(...words)}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="home-heat" aria-label={t("Garmi aur khatra", "Heat and danger")}>
        <p>
          {t(
            "Safai se pehle garmi dekhein, aur qareeb pani aur saya bhi.",
            "Before you clean, check the heat, and the water and shade nearby.",
          )}{" "}
          <Link className="link" href="/garmi">
            {t("Garmi aur pani", "Heat and water")}
          </Link>
        </p>
        <p>
          <strong>{t("Khula gutter dekha?", "Seen an open manhole?")}</strong>{" "}
          {t("Ye khatra hai.", "It is dangerous.")}{" "}
          <Link className="link" href="/khatra">
            {t("Yahan dabayein", "Press here")}
          </Link>
        </p>
      </section>

      <section className="about" id="ye-app-kyun" aria-labelledby="about-title">
        <div>
          <h2 id="about-title">{t("Ye app kyun banayi", "Why I made this app")}</h2>
          <p>
            {t(
              "Main Muhammad Kaif hoon, Karachi ka Software Engineer. Namaz ke liye nikalta hoon to raste mein aksar yehi haal milta hai. Hamare ilaqe mein ye masla aam hai. Is liye SaafProof banayi: safai ka sirf daawa na ho, saboot bhi ho.",
              "I am Muhammad Kaif, a software engineer from Karachi. When I go out to pray, this is often what I find on the way. It is a common problem in our area. That is why I made SaafProof: nobody should only say that a place is clean, there should be proof too.",
            )}
          </p>
        </div>
        <figure>
          <Image
            src={myStreet}
            alt={t(
              "Gali ke beech kachre ka dher aur khara ganda pani",
              "A pile of garbage and dirty water in the middle of the street",
            )}
            sizes="240px"
          />
          <figcaption>{t("Asli tasveer, meri gali", "Real photo, my street")}</figcaption>
        </figure>
      </section>
    </main>
  );
}
