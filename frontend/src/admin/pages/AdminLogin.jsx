import {
  useState,
} from "react";

import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import ThemeSwitch from
  "../../components/common/ThemeSwitch.jsx";

import {
  useAdminAuth,
} from "../auth/adminAuthContext.js";

import {
  AdminLoading,
  AdminNotice,
} from "../components/ui/AdminUI.jsx";

import brand from
  "../../assets/images/branding/half-light-brand-lockup.png";

import reception from
  "../../assets/images/about/architecture-reception.png";

// ---------------------------------------------------------
// SAFE ADMIN REDIRECTION
// ---------------------------------------------------------

function safeDestination(value) {
  return (
    typeof value === "string" &&
    (
      value === "/admin" ||
      value.startsWith("/admin/")
    ) &&
    !value.startsWith("/admin/login")
  )
    ? value
    : "/admin";
}

// ---------------------------------------------------------
// ADMIN LOGIN
// ---------------------------------------------------------

export default function AdminLogin() {
  const {
    login,
    status,
    sessionError,
  } = useAdminAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const destination = safeDestination(
    location.state?.from
  );

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [visible, setVisible] = useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  // -------------------------------------------------------
  // EXISTING SESSION
  // -------------------------------------------------------

  if (status === "authenticated") {
    return (
      <Navigate
        to={destination}
        replace
      />
    );
  }

  if (status === "loading") {
    return (
      <div className="hl-admin hl-admin-session">
        <AdminLoading
          text="Checking your session…"
        />
      </div>
    );
  }

  // -------------------------------------------------------
  // AUTHENTICATION
  // -------------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");
    setBusy(true);

    try {
      await login(email, password);

      navigate(destination, {
        replace: true,
      });

    } catch (failure) {
      setError(failure.message);
      setPassword("");

    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="hl-admin ha-login">

      {/* HOTEL BRAND AND PHOTOGRAPHY */}

      <section
        className="ha-login-visual"
        style={{
          backgroundImage:
            `linear-gradient(180deg, rgba(10,30,32,.15), rgba(10,30,32,.88)), url("${reception}")`,
        }}
      >
        <img
          src={brand}
          alt="Half Light"
          className="ha-login-brand"
        />

        <div className="ha-login-editorial">
          <span>
            Behind every memorable stay
          </span>

          <h2>
            Hospitality,
            <br />
            thoughtfully managed.
          </h2>

          <p>
            One connected workspace for the
            people who make Half Light possible.
          </p>
        </div>

        <span className="ha-login-location">
          Ahungalla · Sri Lanka
        </span>
      </section>

      {/* AUTHENTICATION INTERFACE */}

      <section className="ha-login-main">
        <div className="ha-login-top">
          <Link to="/">
            <ArrowLeft size={17} />
            Guest website
          </Link>

          <ThemeSwitch />
        </div>

        <div className="ha-login-form-wrap">
          <div className="ha-login-lock">
            <LockKeyhole
              size={24}
              strokeWidth={1.6}
            />
          </div>

          <div className="ha-eyebrow">
            Management console
          </div>

          <h1>Welcome back.</h1>

          <p className="ha-login-description">
            Sign in to access your property
            management workspace.
          </p>

          <AdminNotice
            type="info"
            message={
              location.state?.notice ||
              sessionError
            }
          />

          <AdminNotice
            type="error"
            message={error}
          />

          <form onSubmit={handleSubmit}>

            {/* EMAIL ADDRESS */}

            <label className="ha-field">
              <span>Email address</span>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                autoComplete="username"
                placeholder="Your administrator email"
                maxLength={254}
                required
                disabled={busy}
              />
            </label>

            {/* PASSWORD */}

            <div className="ha-field">
              <label htmlFor="admin-password">
                Password
              </label>

              <div className="ha-password-field">
                <input
                  id="admin-password"
                  type={
                    visible
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  disabled={busy}
                />

                <button
                  type="button"
                  onClick={() =>
                    setVisible(
                      (current) => !current
                    )
                  }
                  aria-label={
                    visible
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={visible}
                >
                  {visible
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              className="ha-button ha-login-submit"
              disabled={busy}
            >
              <span>
                {busy
                  ? "Signing in…"
                  : "Access workspace"}
              </span>

              {busy ? (
                <LoaderCircle
                  size={20}
                  className="ha-spinner"
                />
              ) : (
                <ArrowRight size={20} />
              )}
            </button>
          </form>

          <div className="ha-login-security">
            <ShieldCheck size={18} />

            <span>
              Authorized hotel personnel only.
            </span>
          </div>
        </div>

        <div className="ha-login-footer">
          Half Light · Property Management System
        </div>
      </section>
    </main>
  );
}