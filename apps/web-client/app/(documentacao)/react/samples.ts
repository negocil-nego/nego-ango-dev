export const install = `npm install @nego-ango/react`;

export const use = `"use client";

import { NegoAngoFlow } from "@nego-ango/react";

export function Pagamento() {
  return (
    <NegoAngoFlow
      projectId="..."
      apiKey="..."
      apiPassword="..."
      baseUrl="https://endereco-do-backend"
      onSubmitted={({ submissionId }) => console.log(submissionId)}
    />
  );
}`;

export const modes = `<NegoAngoFlow
  // Claro por omissão. "dark" é sempre escuro.
  themeMode="system"
  {...props}
/>`;

export const colors = `import { createTheme } from "@nego-ango/react";

export const claro = createTheme({
  colors: {
    primary: "#0f766e",
    onPrimary: "#ffffff",
    secondary: "#0f766e",
  },
});

export const escuro = createTheme({
  brightness: "dark",
  colors: { primary: "#2dd4bf", secondary: "#2dd4bf" },
});

// <NegoAngoFlow theme={claro} darkTheme={escuro} themeMode="system" ... />`;

export const components = `import { createTheme } from "@nego-ango/react";

export const tema = createTheme({
  components: {
    // Botão "Enviar" redondo.
    filledButton: { borderRadius: 999 },
    // Cartões sem contorno e com cantos maiores.
    card: { border: 0, borderRadius: 20 },
    // Sem painel, para as telas ficarem directamente na página.
    panel: { border: 0, padding: 0 },
  },
});`;
