// Marks content the owner has not supplied (a testimonial, a press logo, a person's
// name, a metric, an award) so sample copy is never mistaken for fact. Render it next
// to every such item and keep the items themselves in one `src/content/*.ts` file;
// when the owner swaps in the real thing, they delete the tag.
export function SampleTag({ label = "Sample" }: { label?: string }) {
  return (
    <span
      data-sample
      className="inline-flex items-center rounded-full border border-dashed border-current px-2 py-0.5 text-[0.6875rem] font-medium uppercase tracking-wide opacity-70"
    >
      {label}
    </span>
  );
}
