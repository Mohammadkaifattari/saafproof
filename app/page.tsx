import Image from "next/image";
import Link from "next/link";
import { Lid } from "@/components/Lid";
import { Mark } from "@/components/Mark";
import { Story } from "@/components/Story";
import clean from "@/public/samples/saaf.jpg";
import myStreet from "./images/meri-gali.jpg";
import "./home.css";

export default function Home() {
  return (
    <main className="home">
      <Story />

      <section className="hero">
        <div className="hero-photo">
          <Image src={clean} alt="Karachi ki aik saaf gali" sizes="(max-width: 860px) 100vw, 50vw" />
          <span className="mark mark-demo">Misaali tasveer, AI se bani</span>
        </div>
        <div className="hero-words">
          <Lid closes />
          <h1>
            Safai hui? <span>Saboot dekhein.</span>
          </h1>
          <div className="stack">
            <Link className="button" href="/report">
              Kachra dikhayein
            </Link>
            <Link className="button button-quiet" href="/piles">
              Safai mein madad karein
            </Link>
          </div>
        </div>
      </section>

      <section className="home-part" aria-labelledby="how-title">
        <h2 id="how-title">Kaise kaam karta hai</h2>
        <ol className="how">
          <li>Kachre ki photo aur jagah dein.</li>
          <li>Madadgar safai kare aur nayi photo lagaye.</li>
          <li>
            App dono photos mila kar bataye: <Mark status="saaf" /> ya <Mark status="adhoora" />
          </li>
        </ol>
      </section>

      <section className="home-part home-heat" aria-label="Garmi aur pani">
        <p>Safai se pehle garmi dekhein, aur qareeb pani aur saye wali jagah bhi.</p>
        <Link className="button button-quiet" href="/garmi">
          Garmi aur pani
        </Link>
        <Link className="danger danger-link" href="/khatra">
          <strong>Khula gutter dekha?</strong> Ye khatra hai. Yahan dabayein.
        </Link>
      </section>

      <section className="home-part about" aria-labelledby="about-title">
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
