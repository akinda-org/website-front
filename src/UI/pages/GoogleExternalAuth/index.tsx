import { useEffect, useRef, useCallback } from "react";
import { Typography } from "antd";
import { useSearchParams } from "react-router-dom";
import { createUseStyles } from "react-jss";
import { APP_DEEP_LINK_SCHEME } from "../../../api/config";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: { theme: string; size: string; width: number }
          ) => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID =
  "505669149554-oals51cp64aq1bcplg8rkmr1hlfn1fne.apps.googleusercontent.com";

const useStyles = createUseStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    padding: 24,
    textAlign: "center",
  },
  message: {
    color: "#717680",
  },
  buttonWrapper: {
    marginTop: 8,
  },
});

function GoogleExternalAuth() {
  const classes = useStyles();
  const [searchParams] = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  const scheme =
    searchParams.get("scheme")?.trim() || APP_DEEP_LINK_SCHEME || "akinda";

  const handleCredential = useCallback(
    (credential: string) => {
      const redirectUrl = `${scheme}://auth/callback?token=${encodeURIComponent(credential)}`;
      window.location.href = redirectUrl;
    },
    [scheme]
  );

  useEffect(() => {
    if (!window.google || initializedRef.current || !containerRef.current)
      return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (res) => {
        if (res?.credential) handleCredential(res.credential);
      },
      use_fedcm_for_prompt: false,
    });

    initializedRef.current = true;
    window.google.accounts.id.renderButton(containerRef.current, {
      theme: "outline",
      size: "large",
      width: 300,
    });
  }, [handleCredential]);

  return (
    <div className={classes.container}>
      <Typography.Title level={4}>Sign in with Google</Typography.Title>
      <Typography.Text className={classes.message}>
        Signing in with Google…
      </Typography.Text>
      <div ref={containerRef} className={classes.buttonWrapper} />
    </div>
  );
}

export default GoogleExternalAuth;
