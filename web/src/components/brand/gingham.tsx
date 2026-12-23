/** The cloth as an SVG pattern. Give it an id from `useId` and fill shapes with `url(#id)`. */
export function Gingham({ id, check = 9 }: { id: string; check?: number }) {
  return (
    <pattern id={id} width={check * 2} height={check * 2} patternUnits="userSpaceOnUse">
      <rect width={check * 2} height={check * 2} fill="#fff" />
      <rect width={check} height={check * 2} className="fill-cloth" opacity=".5" />
      <rect width={check * 2} height={check} className="fill-cloth" opacity=".5" />
    </pattern>
  );
}
