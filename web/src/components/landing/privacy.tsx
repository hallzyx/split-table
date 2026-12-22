import { LiftTheCloth } from "./lift-the-cloth";
import { CoveredTable, OpenTable } from "./table-art";

const covered = [
  "How you voted",
  "How many points each person got",
  "The private balance you hold",
];
const open = [
  "The rule and who is at the table",
  "The prize, once it arrives",
  "Any amount you turn into ordinary USDC",
];

export function Privacy() {
  return (
    <section id="private" className="scroll-mt-4 bg-rose py-20 sm:py-28">
      <div className="wrap">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-title">Your vote stays under the cloth.</h2>
            <p className="mt-6 text-lead">
              Wherever you see this checked cloth, something is private. You can be honest about who
              carried the project without anyone reading your vote.
            </p>
          </div>
          <LiftTheCloth />
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2 md:gap-6 lg:gap-8">
          <div data-scene className="in-apart overflow-hidden rounded-sheet border-2 border-table bg-white p-6 sm:p-10 md:[--from:24px]">
            <CoveredTable className="mx-auto w-full max-w-md" />
            <h3 className="mt-6 text-heading">Under the cloth</h3>
            <ul className="mt-4 space-y-2.5 text-lead">
              {covered.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div data-scene className="in-apart on-dark overflow-hidden rounded-sheet border-2 border-table bg-table p-6 text-white sm:p-10 md:translate-y-12 md:[--from:-24px]">
            <OpenTable className="mx-auto w-full max-w-md" />
            <h3 className="mt-6 text-heading">On the table</h3>
            <ul className="mt-4 space-y-2.5 text-lead">
              {open.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
        <p className="mt-6 max-w-3xl md:mt-20">
          <strong>Worth knowing:</strong> in a very small team, people can sometimes work out parts
          of the vote from the amounts they do know. Four or more teammates gives better cover than
          three.
        </p>
      </div>
    </section>
  );
}
