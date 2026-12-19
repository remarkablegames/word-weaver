export function SprintPausedPanel() {
  return (
    <section
      aria-labelledby="sprint-paused-heading"
      className="border-rule bg-paper-raised dark:border-rule-dark dark:bg-night-raised rounded-sm border px-6 py-10 text-center"
    >
      <p className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.18em] uppercase">
        Sprint paused
      </p>
      <h3
        className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
        id="sprint-paused-heading"
      >
        Clock stopped.
      </h3>
      <p className="text-ink-muted dark:text-cream-muted mx-auto mt-3 max-w-md text-base leading-relaxed">
        Take a breath. Resume from the controls above and the clock picks up
        exactly where it left off.
      </p>
    </section>
  );
}
