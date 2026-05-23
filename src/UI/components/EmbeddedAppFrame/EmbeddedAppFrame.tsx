import { createUseStyles } from "react-jss";
import { useAuth } from "../../../api/auth/AuthProvider";
import { LockDisplay } from "../LockDisplay/LockDisplay";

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
}

export function EmbeddedAppFrame({ src, title }: EmbeddedAppFrameProps) {
  const { user } = useAuth();
  const classes = useStyles();

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={classes.container}>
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
