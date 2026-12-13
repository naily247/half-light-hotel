import {
  Link,
} from "react-router-dom";

import {
  ArrowLeft,
  Construction,
} from "lucide-react";

import {
  AdminPageHeader,
  AdminPanel,
  AdminEmpty,
} from "../components/ui/AdminUI.jsx";

export default function AdminPendingWorkspace({
  title = "Workspace",
}) {
  return (
    <>
      <AdminPageHeader
        eyebrow="Management console"

        title={title}

        description="Half Light operational workspace."
      />

      <AdminPanel>
        <div className="ha-pending-symbol">
          <Construction
            size={34}
            strokeWidth={1.4}
          />
        </div>

        <AdminEmpty
          title="Workspace under development"

          description="This administration interface will be connected in the next implementation groups. Its controls are not available yet."

          action={
            <Link
              to="/admin"

              className="ha-button ha-button--secondary"
            >
              <ArrowLeft size={17} />

              Return to overview
            </Link>
          }
        />
      </AdminPanel>
    </>
  );
}