import { useState } from "react";

import {
  Search,
  RefreshCw,
  LoaderCircle,
  X,
} from "lucide-react";

import {
  AdminModal,
  AdminNotice,
} from "./AdminUI.jsx";

// ---------------------------------------------------------
// SEARCH FIELD
// ---------------------------------------------------------

export function AdminSearch({
  value,
  onChange,
  placeholder = "Search records…",
}) {
  return (
    <div className="ha-search">
      <Search size={18} />

      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
      />

      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// SELECT FILTER
// ---------------------------------------------------------

export function AdminFilter({
  label,
  value,
  options = [],
  onChange,
  allLabel = "All",
}) {
  return (
    <label className="ha-filter">
      <span>{label}</span>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
      >
        <option value="">
          {allLabel}
        </option>

        {options.map((option) => {
          const item =
            typeof option === "string"
              ? {
                  value: option,
                  label: option,
                }
              : option;

          return (
            <option
              key={item.value}
              value={item.value}
            >
              {item.label}
            </option>
          );
        })}
      </select>
    </label>
  );
}

// ---------------------------------------------------------
// FILTER TOOLBAR
// ---------------------------------------------------------

export function AdminToolbar({
  children,
  onRefresh,
  loading = false,
}) {
  return (
    <div className="ha-toolbar">
      <div className="ha-toolbar-filters">
        {children}
      </div>

      {onRefresh && (
        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={
              loading ? "ha-spinner" : ""
            }
          />

          Refresh
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// WORKSPACE TABS
// ---------------------------------------------------------

export function AdminTabs({
  tabs,
  value,
  onChange,
}) {
  return (
    <div
      className="ha-workspace-tabs"
      role="group"
      aria-label="Workspace views"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={value === tab.value}
          className={[
            "ha-workspace-tab",

            value === tab.value
              ? "ha-workspace-tab--active"
              : "",
          ].join(" ")}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}

          {tab.count !== undefined && (
            <span>{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------
// RECORD DETAILS
// ---------------------------------------------------------

export function AdminDetails({
  items,
}) {
  return (
    <dl className="ha-record-details">
      {items.map((item) => (
        <div
          key={item.label}
          className={
            item.full
              ? "ha-record-detail--full"
              : ""
          }
        >
          <dt>{item.label}</dt>

          <dd>
            {item.value === null ||
            item.value === undefined ||
            item.value === ""
              ? "—"
              : item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// ---------------------------------------------------------
// FORM FIELD
// ---------------------------------------------------------

export function AdminField({
  label,
  children,
  full = false,
  help,
}) {
  return (
    <label
      className={[
        "ha-field",

        full
          ? "ha-field--full"
          : "",
      ].join(" ")}
    >
      <span>{label}</span>

      {children}

      {help && (
        <small className="ha-field-help">
          {help}
        </small>
      )}
    </label>
  );
}

// ---------------------------------------------------------
// SUBMIT BUTTON
// ---------------------------------------------------------

export function AdminSubmit({
  busy,
  children = "Save changes",
  form,
  danger = false,
  disabled = false,
}) {
  return (
    <button
      type="submit"
      form={form}
      disabled={busy || disabled}
      className={[
        "ha-button",

        danger
          ? "ha-button--danger"
          : "",
      ].join(" ")}
    >
      {busy && (
        <LoaderCircle
          size={17}
          className="ha-spinner"
        />
      )}

      {busy
        ? "Processing…"
        : children}
    </button>
  );
}

// ---------------------------------------------------------
// CONFIRMATION DIALOG
// ---------------------------------------------------------

export function AdminConfirm({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  danger = false,
  requireReason = false,
  onConfirm,
  onClose,
}) {
  const [reason, setReason] = useState("");

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  function close() {
    if (busy) return;

    setReason("");
    setError("");

    onClose();
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (
      requireReason &&
      !reason.trim()
    ) {
      setError("A reason is required.");
      return;
    }

    setBusy(true);

    try {
      await onConfirm(reason.trim());

      setReason("");

      setError("");

      onClose();

    } catch (failure) {
      setError(
        failure.message ||
        "The operation could not be completed."
      );

    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminModal
      open={open}
      size="compact"
      title={title}
      description={description}
      onClose={close}
      busy={busy}
    >
      <form
        className="ha-operation-form"
        onSubmit={submit}
      >
        <AdminNotice
          message={error}
          type="error"
        />

        {requireReason && (
          <AdminField
            label="Reason"
            full
          >
            <textarea
              value={reason}
              onChange={(event) =>
                setReason(event.target.value)
              }
              required
              maxLength={500}
              disabled={busy}
              placeholder="Enter a reason for this operation"
            />
          </AdminField>
        )}

        <div className="ha-operation-actions">
          <button
            type="button"
            className="ha-button ha-button--secondary"
            onClick={close}
            disabled={busy}
          >
            Cancel
          </button>

          <AdminSubmit
            busy={busy}
            danger={danger}
          >
            {confirmLabel}
          </AdminSubmit>
        </div>
      </form>
    </AdminModal>
  );
}