import type React from "react";
import styles from "./legalDocument.module.css";

function isMainSectionHeading(line: string): boolean {
  return /^\d+\.\s/.test(line) && !/^\d+\.\d+/.test(line);
}

function isSubsectionHeading(line: string): boolean {
  return /^\d+\.\d+\s/.test(line);
}

function isBullet(line: string): boolean {
  return line.startsWith("* ");
}

function isAllCapsEmphasis(line: string): boolean {
  if (line.length < 20) return false;
  const letters = line.replace(/[^A-Za-z]/g, "");
  if (letters.length < 15) return false;
  return line === line.toUpperCase() && /[A-Z]/.test(line);
}

function isEmail(line: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(line);
}

function formatParagraph(line: string): React.ReactNode {
  const parts = line.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, i) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={i}
          href={part}
          className={styles.link}
          target="_blank"
          rel="noopener noreferrer"
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

type Props = {
  /** Raw paragraphs from legal JSON (includes title line + Last Updated). */
  paragraphs: readonly string[];
  eyebrow: string;
  documentTitle: string;
  /** Skip first title line in JSON (e.g. PRIVACY POLICY) */
  skipLeadingTitle?: boolean;
};

export function LegalDocumentRenderer({
  paragraphs,
  eyebrow,
  documentTitle,
  skipLeadingTitle = true,
}: Props) {
  const lines = [...paragraphs];
  let lastUpdated: string | null = null;

  if (skipLeadingTitle) {
    while (lines.length > 0) {
      const first = lines[0];
      if (
        first.includes("USER AGREEMENT") ||
        first === "PRIVACY POLICY" ||
        first === "COOKIE POLICY" ||
        first === "RISK DISCLOSURE"
      ) {
        lines.shift();
        continue;
      }
      break;
    }
  }

  if (lines.length > 0 && /^Last Updated:/i.test(lines[0])) {
    lastUpdated = lines.shift()!;
  }

  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const p = lines[i];

    if (p === "COOKIE POLICY") {
      i++;
      if (lines[i] && /^Last Updated:/i.test(lines[i])) {
        i++;
      }
      blocks.push(
        <h2 key={`cookie-${i}`} className={styles.sectionBreak}>
          Cookie policy
        </h2>,
      );
      continue;
    }

    if (p === "PRIVACY POLICY" || p === "RISK DISCLOSURE") {
      i++;
      continue;
    }

    if (isBullet(p)) {
      const items: string[] = [];
      while (i < lines.length && isBullet(lines[i])) {
        items.push(lines[i].slice(2).trim());
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className={styles.ul}>
          {items.map((item, j) => (
            <li key={`${i}-${j}-${item.slice(0, 24)}`} className={styles.li}>
              {formatParagraph(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (isSubsectionHeading(p)) {
      blocks.push(
        <h4 key={`h4-${i}`} className={styles.h4}>
          {p}
        </h4>,
      );
      i++;
      continue;
    }

    if (isMainSectionHeading(p)) {
      blocks.push(
        <h3 key={`h3-${i}`} className={styles.h3}>
          {p}
        </h3>,
      );
      i++;
      continue;
    }

    if (isAllCapsEmphasis(p)) {
      blocks.push(
        <div key={`em-${i}`} className={styles.emphasis}>
          {p}
        </div>,
      );
      i++;
      continue;
    }

    if (isEmail(p)) {
      blocks.push(
        <p key={`eml-${i}`} className={styles.p}>
          <a className={styles.link} href={`mailto:${p}`}>
            {p}
          </a>
        </p>,
      );
      i++;
      continue;
    }

    if (p === "Company Contact:" || p === "Akinda Capital Technologies LLC") {
      blocks.push(
        <p key={`p-${i}`} className={p === "Company Contact:" ? styles.subLabel : styles.p}>
          {p}
        </p>,
      );
      i++;
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className={styles.p}>
        {formatParagraph(p)}
      </p>,
    );
    i++;
  }

  return (
    <div className={styles.shell}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 className={styles.docTitle}>{documentTitle}</h1>
          {lastUpdated ? (
            <p className={styles.lastUpdated}>{lastUpdated}</p>
          ) : null}
        </div>
      </header>
      <div className={styles.body}>{blocks}</div>
    </div>
  );
}
