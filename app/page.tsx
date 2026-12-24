import { Noto_Nastaliq_Urdu } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Compare } from "@/components/Compare";
import { InstallNote } from "@/components/InstallNote";
import { SiteHeader } from "@/components/SiteHeader";
import { Story } from "@/components/Story";
// The same three photos as in the sample reports, so there is only one place to change them.
import dirty from "@/scripts/misaali/kachra.jpg";
import clean from "@/scripts/misaali/saaf.jpg";
import someLeft from "@/scripts/misaali/thora-baqi.jpg";
import myStreet from "./images/meri-gali.jpg";
import "./home.css";

// One line far below the story, so it does not hold up the first screen.
const nastaliq = Noto_Nastaliq_Urdu({ weight: "500", subsets: ["arabic"], preload: false });

const THREE = [
  {
    photo: dirty,
    alt: "Gali mein kachre ka dher",
    title: "Kachra dikhaya gaya",
    words: "Photo aur jagah, bas itna.",
  },
  {
    photo: someLeft,
    alt: "Wahi gali, thora kachra abhi bhi para hai",
    title: "Thora kaam baqi",
    words: "Safai dobara koi aur le sakta hai.",
    look: "baqi",
  },
  {
    photo: clean,
    alt: "Wahi gali, bilkul saaf",
    title: "Saaf ho gaya",
    words: "Ab saboot sab ke saamne hai.",
    look: "saaf",
  },
];

export default function Home() {
  return (
    <main>
      <Story />
      <SiteHeader inPage />

      <Compare>
        <h1>
          Safai hui? <span>Saboot dekhein.</span>
        </h1>
        <p className={`urdu ${nastaliq.className}`} lang="ur" dir="rtl">
          صفائی ہوئی؟ ثبوت دیکھیں۔
        </p>
        <div className="compare-links">
          <Link className="button" href="/report">
            Kachra dikhayein
          </Link>
          <Link className="button button-quiet" href="/piles">
            Safai mein madad karein
          </Link>
        </div>
      </Compare>

      <InstallNote inPage />

      <section className="three" aria-labelledby="three-title">
        <div className="three-top">
          <h2 id="three-title">Ek gali, teen tasveerein</h2>
          <p>Madadgar kahe &ldquo;ho gaya&rdquo;, to app purani aur nayi tasveer mila kar dekhti hai.</p>
        </div>
        <div className="three-photos">
          {THREE.map(({ photo, alt, title, words, look }) => (
            <figure key={title}>
              <Image src={photo} alt={alt} sizes="(max-width: 899px) 100vw, 34vw" />
              <span className="cap cap-credit">Misaali tasveer, AI se bani</span>
              <figcaption>
                <h3 className={look}>{title}</h3>
                <p>{words}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="home-heat" aria-label="Garmi aur khatra">
        <p>
          Safai se pehle garmi dekhein, aur qareeb pani aur saya bhi.{" "}
          <Link className="link" href="/garmi">
            Garmi aur pani
          </Link>
        </p>
        <p>
          <strong>Khula gutter dekha?</strong> Ye khatra hai.{" "}
          <Link className="link" href="/khatra">
            Yahan dabayein
          </Link>
        </p>
      </section>

      <section className="about" id="ye-app-kyun" aria-labelledby="about-title">
        <div>
          <h2 id="about-title">Ye app kyun banayi</h2>
          <p>
            Main Muhammad Kaif hoon, Karachi ka Software Engineer. Namaz ke liye nikalta hoon to
            raste mein aksar yehi haal milta hai. Hamare ilaqe mein ye masla aam hai. Is liye
            SaafProof banayi: safai ka sirf daawa na ho, saboot bhi ho.
          </p>
        </div>
        <figure>
          <Image
            src={myStreet}
            alt="Gali ke beech kachre ka dher aur khara ganda pani"
            sizes="240px"
          />
          <figcaption>Asli tasveer, meri gali</figcaption>
        </figure>
      </section>
    </main>
  );
}
