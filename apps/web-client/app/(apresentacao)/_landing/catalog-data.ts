import type { StaticImageData } from "next/image";
import africellMoney from "./logos/africell-money.webp";
import africell from "./logos/africell.webp";
import dstv from "./logos/dstv.webp";
import eKwanza from "./logos/e-kwanza.webp";
import ende from "./logos/ende.webp";
import epal from "./logos/epal.webp";
import epasb from "./logos/epasb.webp";
import movicel from "./logos/movicel.svg";
import referencePayment from "./logos/reference-payment.png";
import statePayment from "./logos/state-payment.png";
import tvcabo from "./logos/tvcabo.webp";
import unitelMoney from "./logos/unitel-money.webp";
import unitel from "./logos/unitel.webp";
import zap from "./logos/zap.webp";

/**
 * Cópia dos seeders do backend (db/seed), com os mesmos nomes e grupos. A apresentação não chama o
 * backend, para abrir depressa e continuar a funcionar se ele estiver em baixo.
 */
export interface DemoService {
  name: string;
  /** Sem logótipo, mostra-se a inicial do nome. */
  logo?: StaticImageData;
  /** As opções do campo "Serviços" do formulário. Vazio nos pagamentos electrónicos. */
  options?: string[];
}

export interface DemoGroup {
  name: string;
  services: DemoService[];
}

export const payments: DemoGroup = {
  name: "Pagamento electrónico",
  services: [
    { name: "Unitel Money", logo: unitelMoney },
    { name: "Africell Money", logo: africellMoney },
    { name: "E kwanza", logo: eKwanza },
  ],
};

export const publicServices: DemoGroup = {
  name: "Serviços públicos",
  services: [
    { name: "ENDE PRÉ-PAGO", logo: ende, options: ["PAGAMENTO"] },
    { name: "EPAL", logo: epal, options: ["PAGAMENTO FACTURAS"] },
    { name: "EPASB - EP", logo: epasb, options: ["PAGAMENTO FACTURAS"] },
  ],
};

export const telecom: DemoGroup = {
  name: "Telecomunicações",
  services: [
    { name: "Unitel", logo: unitel },
    { name: "Africell", logo: africell },
    { name: "Movicel", logo: movicel },
  ],
};

export const television: DemoGroup = {
  name: "TV e Streaming",
  services: [
    { name: "DSTV", logo: dstv, options: ["NORMAL", "HDPVR", "FRENCH TOUCH", "BOX OFFICE"] },
    { name: "ZAP", logo: zap, options: ["ZAP FIBRA", "ZAP EMPRESAS", "ZAP LINK"] },
    { name: "TVCABO", logo: tvcabo },
    { name: "DSTV STREAM", logo: dstv },
    { name: "ZAP SATELITE", logo: zap },
  ],
};

export const generalPayments: DemoGroup = {
  name: "Pagamentos",
  services: [
    { name: "Pagamento por referência", logo: referencePayment },
    { name: "Pagamento ao Estado", logo: statePayment },
  ],
};

export const allGroups = [payments, publicServices, telecom, television, generalPayments];
