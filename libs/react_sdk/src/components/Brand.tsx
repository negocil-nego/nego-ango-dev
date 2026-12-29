import { useStyles } from "../styles/index.js";
import { BrandMark } from "./BrandMark.js";

/** A assinatura da plataforma, no fundo do painel. */
export function Brand() {
  const styles = useStyles();
  return (
    <p style={styles.brand}>
      <BrandMark size={22} />
      Ovikele
    </p>
  );
}
