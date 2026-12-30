import { useStyles } from "../styles/index.js";

/** Confirmação de que a plataforma recebeu o pedido. */
export function Submitted({ onRestart }: { onRestart: () => void }) {
  const styles = useStyles();
  return (
    <div role="status" style={styles.message}>
      <svg aria-hidden viewBox="0 0 48 48" style={styles.symbol}>
        <circle cx="24" cy="24" r="22" />
        <path d="m16 24 6 6 11-12" />
      </svg>
      <p style={styles.title}>Pedido enviado.</p>
      <button type="button" style={styles.secondary} onClick={onRestart}>
        Fazer outro pedido
      </button>
    </div>
  );
}
