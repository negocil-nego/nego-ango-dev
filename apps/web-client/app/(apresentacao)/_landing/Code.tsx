const tokens =
  /("[^"\n]*"|'[^'\n]*')|\b(import|from|export|function|return|final|await|if|null)\b/g;

/** Realce simples: textos e palavras-chave. Chega para exemplos curtos e evita uma biblioteca. */
function highlight(code: string) {
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const match of code.matchAll(tokens)) {
    parts.push(code.slice(end, match.index));
    parts.push(
      <span key={match.index} className={match[1] ? "text-[#a9c7f5]" : "text-accent"}>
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
