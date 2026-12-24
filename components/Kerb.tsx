/** Kerb stones, painted as each part of a form is done. */
export function Kerb({ steps }: { steps: { name: string; done: boolean }[] }) {
  return (
    <ol className="kerb" aria-label="Kya ho gaya">
      {steps.map((step) => (
        <li key={step.name} className={step.done ? "kerb-done" : undefined}>
          {step.name}
          <span className="sr-only">{step.done ? ": ho gaya" : ": baqi hai"}</span>
        </li>
      ))}
    </ol>
  );
}
