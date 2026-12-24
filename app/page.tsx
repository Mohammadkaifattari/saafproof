import Link from "next/link";

export default function Home() {
  return (
    <main className="home">
      <h1>SaafProof</h1>
      <p>Gali mein kachra hai? Tasveer lein aur jagah batayein. Madadgar aa kar saaf karega.</p>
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
    </main>
  );
}
