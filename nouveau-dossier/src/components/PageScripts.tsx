export default function PageScripts({ scripts }: { scripts: string[] }) {
  return (
    <>
      {scripts.map((src, index) => (
        <script key={index} src={src} />
      ))}
    </>
  );
}
