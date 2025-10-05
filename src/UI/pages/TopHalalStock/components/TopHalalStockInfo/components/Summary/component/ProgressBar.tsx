import { Typography } from "antd";
import { createUseStyles } from "react-jss";

const { Text } = Typography;

// Интерфейс для пропсов прогресс-бара
export interface ProgressBarProps {
  value: number;
  max: number;
  color: string;
  showLabel?: boolean;
  height?: number;
  backgroundColor?: string;
}

// Стили для прогресс-бара
const useStyles = createUseStyles({
  container: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    width: "100%",
  },
  progressBar: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
    borderRadius: "8px",
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    borderRadius: "8px",
    transition: "width 0.3s ease",
  },
  label: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#414651",
    whiteSpace: "nowrap",
  },
});

// Переиспользуемый компонент прогресс-бара
export const ProgressBar = ({
  value,
  max,
  color,
  showLabel = true,
  height = 8,
  backgroundColor = "#e9eaeb",
}: ProgressBarProps) => {
  const classes = useStyles();
  const percentage = (value / max) * 100;

  return (
    <div className={classes.container}>
      <div
        className={classes.progressBar}
        style={{
          height: `${height}px`,
          background: backgroundColor,
        }}
      >
        <div
          className={classes.progressFill}
          style={{
            height: `${height}px`,
            width: `${percentage}%`,
            background: color,
          }}
        />
      </div>
      {showLabel && (
        <Text className={classes.label}>
          {value}/{max}
        </Text>
      )}
    </div>
  );
};
