"use client";

/** The listing's sort menu: choosing an option applies it at once (the form is a plain GET). */
export default function SortSelect({
  value,
  options,
}: {
  value: string;
  options: Record<string, string>;
}) {
  return (
    <select
      id="sort"
      name="sort"
      defaultValue={value}
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
    >
      {Object.entries(options).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  );
}
