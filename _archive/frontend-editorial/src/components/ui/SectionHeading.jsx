import { Reveal } from './Reveal.jsx';
import styles from './SectionHeading.module.css';

/**
 * The section header used by every section on the page.
 *
 * Keeping this in one component is what makes the vertical rhythm consistent:
 * the label, the orange tick, the heading size and the gap below it are defined
 * once. `title` accepts an array of strings to force line breaks, because an
 * editorial heading needs its breaks controlled rather than left to the
 * browser.
 *
 *   <SectionHeading label="FUTURE / 02" title={['EXPLORE', 'THE FUTURE.']} />
 */
export function SectionHeading({
  label,
  title,
  lead,
  align = 'split',
  onDark = false,
  cased = false,
  id,
  className = '',
}) {
  const lines = Array.isArray(title) ? title : [title];

  return (
    <header
      className={[
        styles.head,
        align === 'center' ? styles.center : styles.split,
        onDark && styles.onDark,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div>
        {label && (
          <Reveal direction="none" className={styles.labelRow}>
            <span className={styles.tick} aria-hidden="true" />
            <span className="kawn-label">{label}</span>
          </Reveal>
        )}

        <Reveal delay={0.06}>
          <h2
            id={id}
            className={`${styles.title} ${cased ? styles.titleCased : ''}`}
          >
            {lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
        </Reveal>
      </div>

      {lead && (
        <Reveal delay={0.14}>
          <p className={styles.lead}>{lead}</p>
        </Reveal>
      )}
    </header>
  );
}
