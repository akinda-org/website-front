import { Button } from "../../components/CustomAntdComponents/Button";
import styles from "./PriceBlock.module.css";

interface PriceBlockProps {
  image: string;
  planName: string;
  ctaLabel: string;
  ctaDisabled?: boolean;
  onCta: () => void;
}

export const PriceBlock = ({
  image,
  planName,
  ctaLabel,
  ctaDisabled = false,
  onCta,
}: PriceBlockProps) => {
  return (
    <div className={styles.priceBlock}>
      <img className={styles.image} src={image} alt={planName} />
      <div className={styles.body}>
        <div className={styles.title}>Subscribe to {planName}</div>
        <Button
          className={styles.button}
          type="primary"
          size="large"
          disabled={ctaDisabled}
          onClick={onCta}
        >
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
};
