/** Plain text from the datasets: blank lines separate paragraphs. */
export default function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk, i) => (
          <p key={i}>{chunk}</p>
        ))}
    </>
  );
}
