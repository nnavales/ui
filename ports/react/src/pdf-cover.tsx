import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { AmbientBackground } from "./ambient-background.js";
import { cx } from "./internal.js";

export type PdfCoverAuthor = {
  name: string;
  role?: string;
};

export type PdfCoverProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  brand?: string;
  logo?: string;
  title: string;
  titleSecondary?: string;
  authors?: readonly PdfCoverAuthor[];
  publishedAt?: string;
  /** Accent color for the built-in ambient background. Ignored when `ambient` is provided. */
  accent?: string;
  /** Background layer node. Defaults to an `AmbientBackground`. Pass `null` for none. */
  ambient?: ReactNode;
  publishedLabel?: string;
  authorsLabel?: string;
  className?: string;
};

/**
 * Print cover page matching the Doc metadata layout. A logo takes
 * precedence over the text brand. Labels default to the English
 * engine strings; pass localized labels for other languages.
 */
export const PdfCover = forwardRef<HTMLElement, PdfCoverProps>(function PdfCover(
  {
    brand,
    logo,
    title,
    titleSecondary,
    authors,
    publishedAt,
    accent,
    ambient,
    publishedLabel = "Published",
    authorsLabel = "Authors",
    className,
    ...rest
  },
  ref,
) {
  const showMeta = publishedAt !== undefined || (authors !== undefined && authors.length > 0);

  return (
    <section ref={ref} className={cx("pdf-cover", className)} {...rest}>
      {ambient === undefined ? (
        <AmbientBackground accent={accent} className="pdf-cover-ambient" />
      ) : (
        ambient
      )}
      <div className="ambient-background-content pdf-cover-content">
        {logo || brand ? (
          <div className="pdf-cover-brand">
            {logo ? (
              <img className="pdf-cover-logo" src={logo} alt="" />
            ) : (
              <span className="pdf-cover-mark">{brand}</span>
            )}
          </div>
        ) : null}
        <div className="pdf-cover-main">
          <h1 className="pdf-cover-title">
            {title}
            {titleSecondary ? (
              <>
                {title.endsWith(":") ? " " : ": "}
                <span className="pdf-cover-title-secondary">{titleSecondary}</span>
              </>
            ) : null}
          </h1>
          <hr className="pdf-cover-rule" />
        </div>
        {showMeta ? (
          <div className="pdf-cover-meta">
            {publishedAt ? (
              <div className="pdf-cover-meta-group">
                <span className="pdf-cover-meta-label">{publishedLabel}</span>
                <span className="pdf-cover-date">{publishedAt}</span>
              </div>
            ) : null}
            {authors && authors.length > 0 ? (
              <div className="pdf-cover-meta-group pdf-cover-meta-authors">
                <span className="pdf-cover-meta-label">{authorsLabel}</span>
                {authors.map((author) => (
                  <span key={author.name} className="pdf-cover-authors">
                    {author.role ? `${author.name} (${author.role})` : author.name}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
});
