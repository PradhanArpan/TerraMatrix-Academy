import type { ReactNode, RefObject } from "react";
import { AlertCircle, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, Search, Sparkles, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useModalAccessibility } from "../lib/useModalAccessibility";

export function Eyebrow({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "green" | "light" }) {
  return <div className={`tm3-eyebrow tm3-eyebrow--${tone}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`tm3-section-heading tm3-section-heading--${align}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "gold" | "dark" | "live" | "blue" }) {
  return <span className={`tm3-badge tm3-badge--${tone}`}>{children}</span>;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  icon = "book",
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  icon?: "book" | "calendar" | "search" | "spark";
}) {
  const Icon = icon === "calendar" ? CalendarDays : icon === "search" ? Search : icon === "spark" ? Sparkles : BookOpen;
  return (
    <div className="tm3-empty-state">
      <div className="tm3-empty-state__icon"><Icon size={26} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && actionTo && (
        <Link className="tm3-button tm3-button--dark" to={actionTo}>
          {actionLabel}<ArrowRight size={17} />
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button className="tm3-button tm3-button--dark" type="button" onClick={onAction}>
          {actionLabel}<ArrowRight size={17} />
        </button>
      )}
    </div>
  );
}

export function Metric({ value, label, helper }: { value: string | number; label: string; helper?: string }) {
  return (
    <div className="tm3-metric">
      <strong>{value}</strong>
      <span>{label}</span>
      {helper && <small>{helper}</small>}
    </div>
  );
}

export function FeatureList({ items }: { items: string[] }) {
  return (
    <ul className="tm3-feature-list">
      {items.map((item) => (
        <li key={item}><span><Check size={15} /></span>{item}</li>
      ))}
    </ul>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow: string;
  title: string;
  description: string;
  aside?: ReactNode;
}) {
  return (
    <section className="tm3-page-intro">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {aside && <div className="tm3-page-intro__aside">{aside}</div>}
    </section>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialogRef = useModalAccessibility(open, onCancel);
  if (!open) return null;

  return (
    <div
      className="tm3-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef as RefObject<HTMLDivElement>}
        className="tm3-modal tm3-modal--compact"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="tm3-confirm-title"
        aria-describedby="tm3-confirm-desc"
      >
        <div className="tm3-modal__head">
          <h3 id="tm3-confirm-title">{title}</h3>
          <button type="button" className="tm3-icon-btn" onClick={onCancel} aria-label="Close confirmation dialog">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p id="tm3-confirm-desc" style={{ margin: "4px 0 20px", lineHeight: 1.6, color: "var(--tm3-text-soft)" }}>
          {message}
        </p>
        <div className="tm3-modal__actions">
          <button type="button" className="tm3-button tm3-button--ghost" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`tm3-button ${tone === "danger" ? "tm3-button--danger" : "tm3-button--primary"}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function InlineNotice({
  message,
  tone = "info",
  onDismiss,
}: {
  message: string;
  tone?: "info" | "success" | "error";
  onDismiss?: () => void;
}) {
  if (!message) return null;
  const isError = tone === "error";
  return (
    <div
      className={`tm3-inline-notice tm3-inline-notice--${tone}`}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
    >
      <span className="tm3-inline-notice__body">
        {isError ? <AlertCircle size={16} aria-hidden="true" /> : <CheckCircle2 size={16} aria-hidden="true" />}
        <span>{message}</span>
      </span>
      {onDismiss && (
        <button type="button" className="tm3-inline-notice__close" onClick={onDismiss} aria-label="Dismiss notice">
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
