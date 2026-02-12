import type React from "react";
import styles from "./InfoCard.module.css";

/**
 * InfoCard component for displaying subscription information in a card layout.
 * @param {InfoCardProps} props - InfoCard properties
 */
interface InfoCardProps {
  title: string;
  desc?: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

/**
 * Renders an information card for subscriptions.
 */
const InfoCard: React.FC<InfoCardProps> = ({ title, desc, children, onClick }) => {
  return (
    <div 
      className={styles.card} 
      onClick={onClick}
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      <div className={styles.title}>{title}</div>
      {desc && <div className={styles.desc}>{desc}</div>}
      {children}
    </div>
  );
};

export default InfoCard;