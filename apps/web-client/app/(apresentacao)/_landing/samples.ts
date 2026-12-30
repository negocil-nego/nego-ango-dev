import type { Tech } from "../../_site/TechIcon";

/** Os exemplos seguem os README dos SDKs em libs. Se um SDK mudar, mude também aqui. */
export const sdkSamples: { name: Tech; docs: string; code: string }[] = [
  {
    name: "React",
    docs: "/react",
    code: `import { NegoAngoFlow } from "@nego-ango/react";

export function Pagamento() {
  return (
    <NegoAngoFlow
      projectId="..."
      apiKey="..."
      apiPassword="..."
      baseUrl="https://endereco-do-backend"
      onSubmitted={({ submissionId }) =>
        console.log(submissionId)
      }
    />
  );
}`,
  },
  {
    name: "React Native",
    docs: "/react-native",
    code: `import { NegoAngoSheet } from "@nego-ango/react-native";

export function Pagamento({ visible, onClose }) {
  return (
    <NegoAngoSheet
      visible={visible}
      onClose={onClose}
      projectId="..."
      apiKey="..."
      apiPassword="..."
      baseUrl="https://endereco-do-backend"
    />
  );
}`,
  },
  {
    name: "Flutter",
    docs: "/flutter",
    code: `import 'package:nego_ango_flutter/nego_ango_flutter.dart';

final submission = await showNegoAngoFlow(
  context,
  projectId: '...',
  apiKey: '...',
  apiPassword: '...',
  baseUrl: 'https://endereco-do-backend',
);

if (submission != null) {
  print(submission.submissionId);
}`,
  },
];

/** A forma do evento está em WebhookSender.java, no backend. */
export const webhookSample = `{
  "type": "submission.created",
  "createdAt": "2026-12-26T10:42:07Z",
  "data": {
    "serviceName": "DSTV",
    "formName": "DSTV",
    "values": {
      "service": "NORMAL",
      "operation": "DSTV_FACIL",
      "reference": "900450781"
    },
    "metadata": { "pedido": "1042" }
  }
}`;
