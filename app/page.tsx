import { Checker } from "@/components/checker";
import { CinBreakdown } from "@/components/cin-breakdown";
import { ThemeToggle } from "@/components/theme-toggle";
import { checkCin } from "@/lib/cin";

const example = checkCin("L17110MH1973PLC019786");

export default function Page() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[70rem] flex-col px-4 sm:px-6">
      <header className="flex h-16 items-center justify-between border-b">
        <p className="font-semibold">CIN Checker</p>
        <ThemeToggle />
      </header>

      <main className="flex-1 pb-20 pt-10 sm:pt-14">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-[2.5rem] sm:leading-tight">
          Check a CIN and see what it means
        </h1>
        <p className="mb-8 mt-3 max-w-[60ch] text-lg text-muted">
          Paste company or LLP numbers to find mistakes and read the state, year and company type.
        </p>

        <Checker />

        <section aria-labelledby="read-heading" className="mt-20">
          <h2 id="read-heading" className="text-2xl font-semibold tracking-tight">
            How to read a CIN
          </h2>
          <p className="mb-6 mt-2 max-w-[65ch] text-muted">
            A Corporate Identity Number has 21 characters in six parts. Choose a part to see what it
            stands for.
          </p>
          <CinBreakdown segments={example.segments} />
          <div className="mt-8 grid gap-6 text-[0.95rem] md:grid-cols-2 md:gap-10">
            <p>
              <strong className="font-semibold">LLPs have a shorter number.</strong> An LLPIN, such
              as <span className="font-mono">AAA-1234</span>, has 3 letters and 4 digits. It doesn’t
              include a state, year or listing status.
            </p>
            <p>
              <strong className="font-semibold">A CIN can change.</strong> It changes when a company
              lists, moves to another state or becomes a different type. Details here are according
              to the CIN you entered.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-sm text-muted">
        <p className="max-w-[75ch]">
          A valid format doesn’t prove that a company exists or is active. Confirm that in the MCA
          records.
        </p>
      </footer>
    </div>
  );
}
