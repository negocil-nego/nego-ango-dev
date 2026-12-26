import type { StaticImageData } from "next/image";
import africell from "./logos/africell.webp";
import afrimoney from "./logos/afrimoney.webp";
import dstv from "./logos/dstv.webp";
import ende from "./logos/ende.webp";
import epal from "./logos/epal.webp";
import flyAngola from "./logos/fly-angola.webp";
import paratus from "./logos/paratus.webp";
import taag from "./logos/taag.webp";
import tap from "./logos/tap.webp";
import tvcabo from "./logos/tvcabo.webp";
import unitelMoney from "./logos/unitel-money.webp";
import unitel from "./logos/unitel.webp";
import zap from "./logos/zap.webp";

/**
 * Cópia do nego-seed.json do backend. A apresentação não chama o backend, para abrir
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
    { name: "Fly Angola", logo: flyAngola },
    { name: "Taag", logo: taag },
    { name: "Tap Portugal", logo: tap },
  ],
};

export const payments: DemoGroup = {
  name: "Pagamento electrónico",
  services: [
    { name: "Afrimoney", logo: afrimoney },
    { name: "Unitel money", logo: unitelMoney },
  ],
};

export const publicServices: DemoGroup = {
  name: "Serviços públicos",
  services: [
    { name: "Ende", logo: ende },
    { name: "Epal", logo: epal },
  ],
};

export const telecom: DemoGroup = {
  name: "Telecomunicações",
  services: [
    { name: "Africell", logo: africell },
    { name: "Paratus", logo: paratus },
    { name: "Unitel", logo: unitel },
  ],
};

export const television: DemoGroup = {
  name: "TV e Streaming",
  services: [
    { name: "DSTV", logo: dstv },
    { name: "TVCabo", logo: tvcabo },
    { name: "ZAP", logo: zap },
  ],
};

export const allGroups = [airTransport, payments, publicServices, telecom, television];
