import type { StaticImageData } from "next/image";
import ande from "./logos/ande.svg";
import angoplay from "./logos/angoplay.svg";
import cilair from "./logos/cilair.svg";
import cilcabo from "./logos/cilcabo.svg";
import cilmoney from "./logos/cilmoney.svg";
import cilnet from "./logos/cilnet.svg";
import epril from "./logos/epril.svg";
import negocel from "./logos/negocel.svg";
import negofly from "./logos/negofly.svg";
import negomoney from "./logos/negomoney.svg";
import negotv from "./logos/negotv.svg";
import telango from "./logos/telango.svg";
import voango from "./logos/voango.svg";

/**
 * Cópia do nego-seed.json do backend. As empresas são inventadas: ainda não há integrações reais. A apresentação não chama o backend, para abrir
 * depressa e continuar a funcionar se ele estiver em baixo.
 */
export interface DemoService {
  name: string;
  logo: StaticImageData;
}

export interface DemoGroup {
  name: string;
  services: DemoService[];
}

export const airTransport: DemoGroup = {
  name: "Transporte aéreo",
  services: [
    { name: "Negofly", logo: negofly },
    { name: "Cilair", logo: cilair },
    { name: "Voango", logo: voango },
  ],
};

export const payments: DemoGroup = {
  name: "Pagamento electrónico",
  services: [
    { name: "Negomoney", logo: negomoney },
    { name: "Cilmoney", logo: cilmoney },
  ],
};

export const publicServices: DemoGroup = {
  name: "Serviços públicos",
  services: [
    { name: "Ande", logo: ande },
    { name: "Epril", logo: epril },
  ],
};

export const telecom: DemoGroup = {
  name: "Telecomunicações",
  services: [
    { name: "Negocel", logo: negocel },
    { name: "Cilnet", logo: cilnet },
    { name: "Telango", logo: telango },
  ],
};

export const television: DemoGroup = {
  name: "TV e Streaming",
  services: [
    { name: "NegoTV", logo: negotv },
    { name: "Cilcabo", logo: cilcabo },
    { name: "Angoplay", logo: angoplay },
  ],
};

export const allGroups = [airTransport, payments, publicServices, telecom, television];
