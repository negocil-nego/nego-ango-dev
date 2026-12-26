const steps = [
  {
    title: "Desenhe e publique",
    text: "Ligue grupos de serviços ao início e ajuste os campos de cada formulário. Cada publicação cria uma versão nova.",
  },
  {
    title: "Cole as credenciais",
    text: "O projecto gera um identificador, uma chave e uma senha. O SDK usa-os para ir buscar os serviços publicados.",
  },
  {
    title: "Receba os pedidos",
    text: "Cada formulário enviado fica no seu painel e segue para o seu servidor por webhook assinado.",
  },
];

export function Steps() {
  return (
    <section id="passos" className="landing-light scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <h2 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
          Do quadro à aplicação em três passos
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map(({ title, text }, index) => (
            <li key={title} className="border-t-2 border-ink pt-5">
              <span aria-hidden className="font-mono text-sm text-muted">
                {index + 1}
              </span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
