import { useStyles } from "../styles/index.js";

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const styles = useStyles();
  return (
    <div role="alert" style={styles.message}>
      <p style={{ margin: 0 }}>{message}</p>
      <button type="button" style={styles.secondary} onClick={onRetry}>
        Tentar novamente
      </button>
    </div>
  );
}
