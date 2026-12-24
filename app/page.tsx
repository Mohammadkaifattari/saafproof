import Image from "next/image";
import Link from "next/link";
import lane from "@/public/samples/saaf.jpg";

export default function Home() {
  return (
    <main>
      <div className="lane">
        <Image
          src={lane}
          alt="Karachi ki aik saaf gali"
          sizes="(max-width: 480px) 100vw, 480px"
          placeholder="blur"
          preload
        />
        <span className="mark mark-demo">Misali tasveer</span>
      </div>
      <h1 className="name">SaafProof</h1>
      <p className="lead">“Ho gaya” kehna aasan hai. SaafProof tasveer se saboot maangta hai.</p>
      <p>
        Gali ka kachra dikhayein. Madadgar saaf karega, phir nayi tasveer se pata chalega ke kachra
        waqai gaya ya nahi.
      </p>
      <div className="stack">
        <Link className="button" href="/report">
          Kachra dikhayein
        </Link>
        <Link className="button button-quiet" href="/piles">
          Safai mein madad karein
        </Link>
        <Link className="button button-quiet" href="/garmi">
          Garmi aur pani
        </Link>
      </div>
      <Link className="danger danger-link" href="/khatra">
        <strong>Khula gutter dekha?</strong> Ye khatra hai. Yahan dabayein.
      </Link>
    </main>
  );
}
