import { Divider, Flex, Spin, Typography } from "antd";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../../api/auth/hooks";
import { useWebinar } from "../../../api/services/webinar.hooks";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { LegacyCourseDetail } from "./LegacyCourseDetail";
import { getYouTubeEmbedSrc } from "./youtubeEmbed";
import styles from "./index.module.css";

const { Text } = Typography;

export default function WebinarDetails() {
  const { user } = useAuth();
  const { id = "" } = useParams<{ id: string }>();
  const { pathname } = useLocation();
  const isWebinarRoute = pathname.includes("/webinar-detail");

  if (!user) {
    return <LockDisplay />;
  }

  if (!isWebinarRoute) {
    return <LegacyCourseDetail />;
  }

  return <WebinarDetailFromApi webinarId={id} />;
}

function WebinarDetailFromApi({ webinarId }: { webinarId: string }) {
  const { data, isLoading, isError, error } = useWebinar(webinarId);
  const webinar = data?.data;

  if (isLoading) {
    return (
      <Flex align="center" justify="center" style={{ minHeight: 320 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (isError || !webinar) {
    return (
      <div className={styles.errorWrap}>
        <Text type="danger">
          {error instanceof Error ? error.message : "Webinar could not be loaded."}
        </Text>
        <Link to={Paths.WEBINARS}>
          <Button type="primary" style={{ marginTop: 16 }}>
            Back to webinars
          </Button>
        </Link>
      </div>
    );
  }

  const embedSrc = getYouTubeEmbedSrc(webinar.url);
  const published = webinar.created_at
    ? new Date(webinar.created_at).toLocaleDateString()
    : null;

  return (
    <div className={styles.detailPage}>
      <div className={styles.detailHeader}>
        <Link to={Paths.WEBINARS}>
          <Button type="default">← Back to webinars</Button>
        </Link>
      </div>
      <div className={styles.detailGrid}>
        <div className={styles.detailMain}>
          {embedSrc ? (
            <div className={styles.embedWrap}>
              <iframe
                title={webinar.title}
                src={embedSrc}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : webinar.url ? (
            <p>
              <a href={webinar.url} target="_blank" rel="noopener noreferrer">
                Open webinar recording
              </a>
            </p>
          ) : null}
          <h1 className={styles.title}>{webinar.title}</h1>
          <Divider />
          <h2 className={styles.heading}>About</h2>
          <div
            className={styles.bodyHtml}
            dangerouslySetInnerHTML={{ __html: webinar.body }}
          />
        </div>
        <aside className={styles.detailAside}>
          <div className={styles.metaCard}>
            <Text type="secondary">Category</Text>
            <div className={styles.metaValue}>{webinar.categories || "—"}</div>
            {published ? (
              <>
                <Text type="secondary">Published</Text>
                <div className={styles.metaValue}>{published}</div>
              </>
            ) : null}
            {webinar.url ? (
              <>
                <Text type="secondary">Link</Text>
                <div className={styles.metaValue}>
                  <a href={webinar.url} target="_blank" rel="noopener noreferrer">
                    Original URL
                  </a>
                </div>
              </>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
