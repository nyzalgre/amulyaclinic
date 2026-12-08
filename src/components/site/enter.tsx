/** Hero entrance: each word rises out of its own mask once on load (pure CSS, see globals.css). */
export function EnterWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className="enter-line inline-block align-top">
          <span style={{ "--i": start + i } as React.CSSProperties}>{w}{i < words.length - 1 ? " " : ""}</span>
        </span>
      ))}
    </>
  );
}
