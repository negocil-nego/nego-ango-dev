const tokens =
  /("[^"\n]*"|'[^'\n]*')|(\/\/.*)|\b(import|from|export|as|function|return|final|const|await|if|null|true|false)\b/g;

/** Realce simples: textos, comentários e palavras-chave. Evita uma biblioteca. */
function highlight(code: string) {
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const match of code.matchAll(tokens)) {
    const color = match[1] ? "text-[#a9c7f5]" : match[2] ? "text-muted" : "text-accent";
    parts.push(code.slice(end, match.index));
    parts.push(
      <span key={match.index} className={color}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  parts.push(code.slice(end));
  return parts;
}

export function Code({ code, label }: { code: string; label: string }) {
  return (
    <pre
      tabIndex={0}
      aria-label={label}
      className="overflow-x-auto p-5 font-mono text-[0.8125rem] leading-6"
    >
      <code>{highlight(code)}</code>
    </pre>
  );
}
