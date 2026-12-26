"use client";

import { useState } from "react";
import { Code } from "./Code";
import { sdkSamples } from "./samples";

export function SdkCode() {
  const [current, setCurrent] = useState(sdkSamples[0]);
  return (
    <div className="min-w-0 rounded-xl border border-line bg-surface">
      <div role="group" aria-label="Linguagem do exemplo" className="flex border-b border-line px-2">
        {sdkSamples.map((sample) => (
          <button
            key={sample.name}
            type="button"
            aria-pressed={sample === current}
            onClick={() => setCurrent(sample)}
            className="-mb-px border-b-2 border-transparent px-3 py-3 text-sm text-muted hover:text-ink aria-pressed:border-accent aria-pressed:text-ink"
          >
            {sample.name}
          </button>
        ))}
      </div>
      {/* Altura do exemplo mais comprido, para a página não saltar ao trocar. */}
      <div className="min-h-[26.5rem]">
        <Code code={current.code} label={`Exemplo em ${current.name}`} />
      </div>
    </div>
  );
}
