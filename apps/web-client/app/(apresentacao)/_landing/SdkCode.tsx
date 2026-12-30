"use client";

import Link from "next/link";
import { useState } from "react";
import { Code } from "../../_site/Code";
import { TechIcon } from "../../_site/TechIcon";
import { sdkSamples } from "./samples";

export function SdkCode() {
  const [current, setCurrent] = useState(sdkSamples[0]);
  return (
    <div className="site-dark min-w-0 rounded-xl border border-line bg-paper">
      <div role="group" aria-label="Linguagem do exemplo" className="flex border-b border-line px-2">
        {sdkSamples.map((sample) => (
          <button
            key={sample.name}
            type="button"
            aria-pressed={sample === current}
            onClick={() => setCurrent(sample)}
            className="-mb-px flex items-center gap-2 border-b-2 border-transparent px-3 py-3 text-sm text-muted hover:text-ink aria-pressed:border-accent aria-pressed:text-ink"
          >
            <TechIcon name={sample.name} className="size-4" />
            {sample.name}
          </button>
        ))}
      </div>
      {/* Altura do exemplo mais comprido, para a página não saltar ao trocar. */}
      <div className="min-h-[26.5rem]">
        <Code code={current.code} label={`Exemplo em ${current.name}`} />
      </div>
      <p className="border-t border-line px-5 py-3 text-sm">
        <Link href={current.docs} className="font-medium text-(--link) underline underline-offset-2">
          Documentação do SDK {current.name}
        </Link>
      </p>
    </div>
  );
}
