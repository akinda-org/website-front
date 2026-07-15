import type { FC } from "react";
import { createUseStyles } from "react-jss";
import { normalizeNullableText } from "../../../../utils/textEncoding";

interface props {
  text: string;
  color?: string;
}

const useStyles = createUseStyles<string, { textColor?: string }>({
  text: ({ textColor }) => ({
    color: textColor,
  }),
});

export const TextTableValue: FC<props> = ({
  text,
  color = "var(--app-text)",
}) => {
  const classes = useStyles({ textColor: color });
  const safeText = normalizeNullableText(text, "-");

  return (
    <div title={safeText} className={classes.text}>
      {safeText}
    </div>
  );
};
