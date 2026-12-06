import styles from "./LegalDocument.module.css";

interface LegalDocumentSkeletonBodyProps {
  loadingLabel?: string;
}

export function LegalDocumentSkeletonBody({
  loadingLabel,
}: LegalDocumentSkeletonBodyProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={loadingLabel}
      className={`${styles.prose} ${styles.loadingProse}`}
    >
      <div className="summary" aria-hidden="true">
        <strong>
          <span className="sk sk-s sk-x" />
        </strong>
        <ul>
          <li>
            <span className="sk sk-t sk-f" />
            <span className="sk sk-t sk-m" />
          </li>
          <li>
            <span className="sk sk-t sk-f" />
            <span className="sk sk-t sk-l" />
          </li>
          <li>
            <span className="sk sk-t sk-f" />
            <span className="sk sk-t sk-x" />
          </li>
        </ul>
      </div>

      <nav className="contents" aria-hidden="true">
        <h2>
          <span className="sk sk-h sk-m" />
        </h2>
        <ol>
          <li><span className="sk sk-i sk-m" /></li>
          <li><span className="sk sk-i sk-x" /></li>
          <li><span className="sk sk-i sk-m" /></li>
          <li><span className="sk sk-i sk-x" /></li>
          <li><span className="sk sk-i sk-m" /></li>
          <li><span className="sk sk-i sk-x" /></li>
        </ol>
      </nav>

      <section aria-hidden="true">
        <h2>
          <span className="sk sk-h sk-m" />
        </h2>
        <p>
          <span className="sk sk-t sk-f" />
          <span className="sk sk-t sk-l" />
          <span className="sk sk-t sk-m" />
        </p>
        <p>
          <span className="sk sk-t sk-f" />
          <span className="sk sk-t sk-f" />
          <span className="sk sk-t sk-x" />
        </p>
      </section>

      <section aria-hidden="true">
        <h2>
          <span className="sk sk-h sk-l" />
        </h2>
        <p>
          <span className="sk sk-t sk-f" />
          <span className="sk sk-t sk-l" />
          <span className="sk sk-t sk-m" />
        </p>
        <p>
          <span className="sk sk-t sk-f" />
          <span className="sk sk-t sk-m" />
        </p>
      </section>
    </div>
  );
}
