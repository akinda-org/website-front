import { createUseStyles } from "react-jss";
import { PageTitle } from "../PageTitle/PageTitle";

const useStyles = createUseStyles(() => ({
  container: {
    flex: 1,
    minHeight: 0,
    width: "100%",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  iframe: {
    flex: 1,
    width: "100%",
    minHeight: 0,
    border: "none",
    touchAction: "auto",
  },
}));

interface EmbeddedAppFrameProps {
  src: string;
  title: string;
  heading?: string;
}

export function EmbeddedAppFrame({ src, title, heading }: EmbeddedAppFrameProps) {
  const classes = useStyles();

  return (
    <div className={classes.container}>
      {heading ? <PageTitle withoutMb>{heading}</PageTitle> : null}
      <iframe
        src={src}
        className={classes.iframe}
        title={title}
        allow="clipboard-read; clipboard-write; fullscreen"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation allow-modals allow-downloads"
      />
    </div>
  );
}
