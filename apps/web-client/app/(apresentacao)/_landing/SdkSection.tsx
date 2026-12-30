import { Code } from "../../_site/Code";
import { SdkCode } from "./SdkCode";
import { webhookSample } from "./samples";

export function SdkSection() {
  return (
    <section id="sdks" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold leading-tight sm:text-5xl">
            Um componente, todas as telas
          </h2>
          <p className="mt-5 text-lg text-muted">
            O SDK mostra a lista de serviços, valida os campos e envia o pedido. Quando publica uma
            versão nova do fluxo, ela aparece sem ter de actualizar a aplicação.
          </p>
        </div>
        <SdkCode />
      </div>
      <div className="mt-20 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div className="site-dark min-w-0 rounded-xl border border-line bg-paper">
          <p className="border-b border-line px-5 py-3 font-mono text-sm text-muted">
            POST para o endereço que definir
          </p>
          <Code code={webhookSample} label="Exemplo do evento enviado por webhook" />
        </div>
        <div className="max-lg:order-first">
          <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">
            Cada pedido chega ao seu servidor
          </h2>
          <p className="mt-5 text-lg text-muted">
            O evento leva os valores do formulário e os seus próprios dados, assinados com HMAC. Se
            o seu servidor não responder, voltamos a tentar durante mais de uma hora.
          </p>
        </div>
      </div>
    </section>
  );
}
