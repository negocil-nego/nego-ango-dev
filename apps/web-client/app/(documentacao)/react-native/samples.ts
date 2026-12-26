export const install = `npm install @nego-ango/react-native`;

export const use = `import { useState } from "react";
import { Button } from "react-native";
import { NegoAngoSheet } from "@nego-ango/react-native";

export function Pagamento() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button title="Pagar um serviço" onPress={() => setVisible(true)} />
      <NegoAngoSheet
        visible={visible}
        onClose={() => setVisible(false)}
        projectId="..."
        apiKey="..."
        apiPassword="..."
        baseUrl="https://endereco-do-backend"
        onSubmitted={({ submissionId }) => console.log(submissionId)}
      />
    </>
  );
}`;

export const modes = `<NegoAngoSheet
  // Claro por omissão. "dark" é sempre escuro.
  themeMode="system"
  {...props}
/>`;

export const colors = `import { createTheme } from "@nego-ango/react-native";

export const claro = createTheme({
  colors: {
    primary: "#0F766E",
    onPrimary: "#FFFFFF",
    secondary: "#0F766E",
  },
});

export const escuro = createTheme({
  brightness: "dark",
  colors: { primary: "#2DD4BF", secondary: "#2DD4BF" },
});

// <NegoAngoSheet theme={claro} darkTheme={escuro} themeMode="system" ... />`;

export const components = `import { createTheme } from "@nego-ango/react-native";

export const tema = createTheme({
  components: {
    // Botão "Enviar" redondo.
    filledButton: {
      container: { borderRadius: 27 },
      text: { fontWeight: "700" },
    },
    // Cartões sem contorno e com cantos maiores.
    card: { borderWidth: 0, borderRadius: 20 },
  },
});`;
