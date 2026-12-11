import {
  useEffect,
  useId,
  useRef,
} from "react";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Inbox,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";

// ---------------------------------------------------------
// PAGE HEADER
// ---------------------------------------------------------

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}) {
  return (
    <div className="ha-page-header">
      <div>
        {eyebrow && (
          <div className="ha-eyebrow">
            {eyebrow}
          </div>
        )}

        <h1>{title}</h1>

        {description && (
          <p>{description}</p>
        )}
      </div>

      {actions && (
        <div className="ha-page-actions">
          {actions}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// LOADING STATE
// ---------------------------------------------------------

export function AdminLoading({
  text = "Loading records…",
}) {
  return (
    <div
      className="ha-feedback"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        size={26}
        className="ha-spinner"
      />

      <p>{text}</p>
    </div>
  );
}

// ---------------------------------------------------------
// ERROR STATE
// ---------------------------------------------------------

export function AdminError({
  message,
  onRetry,
}) {
  return (
    <div className="ha-feedback ha-feedback--error">
      <AlertCircle size={26} />

      <div role="alert">
        <h3>
          Unable to load information
        </h3>

        <p>{message}</p>
      </div>

      {onRetry && (
        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={onRetry}
        >
          <RefreshCw size={15} />

          Try again
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// EMPTY STATE
// ---------------------------------------------------------

export function AdminEmpty({
  title = "No records found",

  description =
    "Records will appear here when available.",

  action,
}) {
  return (
    <div className="ha-feedback">
      <Inbox
        size={30}
        strokeWidth={1.4}
      />

      <h3>{title}</h3>

      <p>{description}</p>

      {action}
    </div>
  );
}

// ---------------------------------------------------------
// INLINE NOTIFICATIONS
// ---------------------------------------------------------

export function AdminNotice({
  message,
  type = "success",
}) {
  if (!message) return null;

  const Icon =
    type === "success"
      ? CheckCircle2
      : AlertCircle;

  return (
    <div
      className={`ha-notice ha-notice--${type}`}
      role={
        type === "error" ||
        type === "warning"
          ? "alert"
          : "status"
      }
    >
      <Icon size={18} />

      <span>{message}</span>
    </div>
  );
}

// ---------------------------------------------------------
// STATUS CONFIGURATION
// ---------------------------------------------------------

const SUCCESS_STATUSES = [
  "Active",
  "Available",
  "Clean",
  "Confirmed",
  "Checked In",
  "Completed",
  "Resolved",
  "Accepted",
  "Settled",
  "Delivered",
  "Published",
];

const WARNING_STATUSES = [
  "Pending",
  "New",
  "Dirty",
  "Inspection Required",
  "Partially Paid",
  "Unpaid",
  "Urgent",
  "High",
  "Maintenance",
];

const ERROR_STATUSES = [
  "Cancelled",
  "Failed",
  "Rejected",
  "Expired",
  "No Show",
  "Void",
];

const INFO_STATUSES = [
  "In Progress",
  "Cleaning",
  "Issued",
  "Contacted",
  "In Discussion",
];

// ---------------------------------------------------------
// STATUS BADGE
// ---------------------------------------------------------

export function AdminStatusBadge({
  status,
  label: displayLabel,
}) {
  const label =
    status || "Unknown";

  const tone =
    SUCCESS_STATUSES.includes(label)
      ? "success"
      : WARNING_STATUSES.includes(label)
        ? "warning"
        : ERROR_STATUSES.includes(label)
          ? "error"
          : INFO_STATUSES.includes(label)
            ? "info"
            : "neutral";

  return (
    <span
      className={`ha-status ha-status--${tone}`}
    >
      <span aria-hidden="true" />

      {displayLabel || label}
    </span>
  );
}

// ---------------------------------------------------------
// STATISTIC CARD
// ---------------------------------------------------------

export function AdminStatCard({
  label,
  value,
  detail,
  icon: Icon,
  accent = false,
}) {
  return (
    <article
      className={[
        "ha-stat-card",

        accent
          ? "ha-stat-card--accent"
          : "",
      ].join(" ")}
    >
      <div className="ha-stat-top">
        <span>{label}</span>

        {Icon && (
          <div className="ha-stat-icon">
            <Icon
              size={20}
              strokeWidth={1.7}
            />
          </div>
        )}
      </div>

      <div className="ha-stat-value">
        {value ?? "—"}
      </div>

      {detail && (
        <p className="ha-stat-detail">
          {detail}
        </p>
      )}
    </article>
  );
}

// ---------------------------------------------------------
// CONTENT PANEL
// ---------------------------------------------------------

export function AdminPanel({
  title,
  description,
  actions,
  children,
  className = "",
}) {
  return (
    <section
      className={`ha-panel ${className}`}
    >
      {(title || description || actions) && (
        <div className="ha-panel-header">
          <div>
            {title && (
              <h2>{title}</h2>
            )}

            {description && (
              <p>{description}</p>
            )}
          </div>

          {actions}
        </div>
      )}

      {children}
    </section>
  );
}

// ---------------------------------------------------------
// REUSABLE DATA TABLE
// ---------------------------------------------------------

export function AdminDataTable({
  columns,
  rows = [],
  loading = false,
  error = "",
  onRetry,
  emptyTitle,
  emptyDescription,
}) {
  if (loading) {
    return <AdminLoading />;
  }

  if (error) {
    return (
      <AdminError
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (!rows.length) {
    return (
      <AdminEmpty
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div
      className="ha-table-scroll"
      tabIndex={0}
      role="region"
      aria-label="Records table"
    >
      <table className="ha-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={row._id || index}>
              {columns.map((column) => (
                <td key={column.key}>
                  {column.render
                    ? column.render(row)
                    : row[column.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------
// PAGINATION
// ---------------------------------------------------------

export function AdminPagination({
  pagination,
  onChange,
  disabled = false,
}) {
  if (!pagination) return null;

  const {
    page,
    totalPages,
    total,
    limit,
  } = pagination;

  const first =
    total > 0 && (page - 1) * limit < total
      ? (page - 1) * limit + 1
      : 0;

  const last =
    first > 0
      ? Math.min(page * limit, total)
      : 0;

  return (
    <div className="ha-pagination">
      <span>
        Showing {first}–{last} of {total}
      </span>

      <div>
        <button
          type="button"
          className="ha-icon-button"
          aria-label="Previous page"
          disabled={
            disabled || page <= 1
          }
          onClick={() =>
            onChange(page - 1)
          }
        >
          <ArrowLeft size={16} />
        </button>

        <span>
          {page} / {Math.max(1, totalPages)}
        </span>

        <button
          type="button"
          className="ha-icon-button"
          aria-label="Next page"
          disabled={
            disabled ||
            page >= totalPages
          }
          onClick={() =>
            onChange(page + 1)
          }
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// NATIVE MODAL DIALOG
// ---------------------------------------------------------
export function AdminModal({
  open,
  title,
  description,
  children,
  footer,
  onClose,
  busy = false,
  size = "standard",
  className = "",
}) {
  const ref = useRef(null);

  const titleId = useId();

  const descriptionId = useId();

  const supportedSizes = [
    "compact",
    "standard",
    "wide",
    "expanded",
  ];

  const modalSize = supportedSizes.includes(size)
    ? size
    : "standard";

  // -------------------------------------------------------
  // NATIVE DIALOG LIFECYCLE
  // -------------------------------------------------------

  useEffect(() => {
    const dialog = ref.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();

    } else if (!open && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [open]);

  // -------------------------------------------------------
  // MODAL INTERFACE
  // -------------------------------------------------------

  return (
    <dialog
      ref={ref}

      className={[
        "hl-admin",
        "ha-modal",
        `ha-modal--${modalSize}`,
        className,
      ].filter(Boolean).join(" ")}

      aria-labelledby={titleId}

      aria-describedby={
        description
          ? descriptionId
          : undefined
      }

      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
    >
      <div className="ha-modal-shell">

        {/* ALWAYS VISIBLE HEADER */}

        <header className="ha-modal-header">
          <div className="ha-modal-heading">
            <h2 id={titleId}>
              {title}
            </h2>

            {description && (
              <p id={descriptionId}>
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            className="ha-icon-button ha-modal-close"
            aria-label="Close dialog"
            disabled={busy}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>

        {/* RESPONSIVE CONTENT AREA */}

        <div className="ha-modal-body">
          {children}
        </div>

        {/* ALWAYS VISIBLE ACTIONS */}

        {footer && (
          <footer className="ha-modal-footer">
            {footer}
          </footer>
        )}

      </div>
    </dialog>
  );
}