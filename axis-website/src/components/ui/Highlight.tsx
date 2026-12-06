/** `text`, with its first occurrence of `highlight` set in green. */
export default function Highlight({ text, highlight }: { text: string; highlight?: string }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="text-green">{highlight}</span>
      {text.slice(at + highlight.length)}
    </>
  );
}
