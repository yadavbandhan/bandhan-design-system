import { useId } from 'react';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../cx';

export type CardElement = 'div' | 'section' | 'article';
export type CardPadding = 'sm' | 'md' | 'lg';
export type CardElevation = 0 | 1 | 2;
export type CardHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * The HTML element. div by default; section for a named part of a page;
   * article for content that stands on its own, like a post or a product.
   */
  as?: CardElement;
  /** Heading at the top of the card. A section or article card is named by it. */
  heading?: ReactNode;
  /** Heading level, so the card fits the page's outline. Default 3. */
  headingLevel?: CardHeadingLevel;
  /** Short text under the heading. */
  description?: ReactNode;
  /** Controls at the top right, such as a Button. */
  actions?: ReactNode;
  /** Content at the bottom, separated by a line, such as form buttons. */
  footer?: ReactNode;
  /** Inner spacing: sm 16px, md 24px, lg 32px. */
  padding?: CardPadding;
  /** 0: flat with a border. 1: slight shadow (default). 2: raised, for content above the page. */
  elevation?: CardElevation;
  ref?: Ref<HTMLElement>;
}

/**
 * A surface that groups related content. Not clickable as a whole:
 * put links and buttons inside it instead.
 */
export function Card({
  as: Element = 'div',
  heading,
  headingLevel = 3,
  description,
  actions,
  footer,
  padding = 'md',
  elevation = 1,
  className,
  children,
  ref,
  ...rest
}: CardProps) {
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;
  const hasHeader = Boolean(heading || description || actions);
  // Landmarks (section, article) need a name; the heading is the natural one.
  const labelledBy =
    heading && Element !== 'div' && !rest['aria-label'] ? headingId : rest['aria-labelledby'];

  return (
    <Element
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      aria-labelledby={labelledBy}
      className={cx(
        'bds-card',
        `bds-card--pad-${padding}`,
        `bds-card--elevation-${elevation}`,
        className,
      )}
    >
      {hasHeader && (
        <div className="bds-card__header">
          <div className="bds-card__titles">
            {heading && (
              <Heading id={headingId} className="bds-card__heading">
                {heading}
              </Heading>
            )}
            {description && <p className="bds-card__description">{description}</p>}
          </div>
          {actions && <div className="bds-card__actions">{actions}</div>}
        </div>
      )}
      {children !== undefined && children !== null && (
        <div className="bds-card__body">{children}</div>
      )}
      {footer && <div className="bds-card__footer">{footer}</div>}
    </Element>
  );
}
