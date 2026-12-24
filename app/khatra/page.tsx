import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Khula gutter | SaafProof" };

export default function OpenManholePage() {
  return (
    <main>
      <h1>Khula gutter? Door rahein</h1>
      <a className="call" href="tel:1334">
        <strong>1334</strong>
        <span>Abhi call karein</span>
      </a>
      <p className="hint">Ye Karachi mein pani aur gutter ke sarkari idare ka number hai.</p>

      <section aria-labelledby="now-title">
        <h2 id="now-title">Jab tak madad aaye</h2>
        <ul className="rules">
          <li>Bachon aur guzarne walon ko door rakhein.</li>
          <li>Andar na jhankein aur na utrein.</li>
          <li>Khud dhakkan lagane ki koshish na karein.</li>
        </ul>
      </section>

      <section aria-labelledby="say-title">
        <h2 id="say-title">Call par kya batayein</h2>
        <ul className="rules">
          <li>Gutter khula hai, dhakkan nahi hai ya toot gaya hai.</li>
          <li>Ilaqa, gali aur qareeb ki mashhoor jagah.</li>
        </ul>
      </section>

      <p>Call ke baad jagah yahan bhi dikha dein, taake doosre log bach kar chalein.</p>
      <Link className="button button-quiet" href="/report">
        Tasveer aur jagah bhejein
      </Link>
    </main>
  );
}
