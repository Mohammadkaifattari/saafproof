import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>Ye jagah nahi mili</h1>
      <p>Shayad link adhoora hai. Yahan se dobara dekhein.</p>
      <Link className="button" href="/piles">
        Safai wali jagahein dekhein
      </Link>
    </main>
  );
}
