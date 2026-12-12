import { useState } from "react";

import {
  Plus,
  SquarePen,
  Utensils,
  Star,
} from "lucide-react";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  useAdminFilters,
} from "../../hooks/useAdminFilters.js";

import {
  AdminPanel,
  AdminDataTable,
  AdminPagination,
  AdminStatusBadge,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminSearch,
  AdminFilter,
  AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney,
} from "../../utils/adminFormatters.js";

import MenuItemModal from
  "./MenuItemModal.jsx";

import {
  MENU_CATEGORIES,
  DIETARY_TAGS,
} from "./menuConstants.js";

const INITIAL_FILTERS = {
  category: "",
  venue: "",
  dietaryTag: "",
  availability: "",
  featured: "",
};

export default function DiningMenuInventory({
  venues = [],
  onChanged,
}) {
  const [selected, setSelected] =
    useState(null);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [notice, setNotice] =
    useState("");

  const filters = useAdminFilters({
    initialFilters: INITIAL_FILTERS,
    initialLimit: 15,
  });

  const menu = useAdminQuery(
    "/dining/menu/admin",
    filters.query
  );

  function refreshAll() {
    menu.refresh();
    onChanged?.();
  }

  function saved(message) {
    setNotice(message);
    refreshAll();
  }

  function closeModal() {
    setSelected(null);
    setCreateOpen(false);
  }

  function openItem(item) {
    setNotice("");
    setSelected(item);
  }

  const columns = [
    {
      key: "name",
      label: "Menu item",

      render: (row) => (
        <div className="ha-menu-record-identity">
          <div className="ha-menu-record-icon">
            <Utensils
              size={19}
              strokeWidth={1.7}
            />
          </div>

          <div className="ha-menu-record-name">
            <button
              type="button"
              className="ha-record-link"
              onClick={() => openItem(row)}
            >
              {row.name}
            </button>

            <span className="ha-table-secondary">
              {row.cuisine || "Cuisine not specified"}
            </span>

            {row.isFeatured && (
              <span className="ha-menu-featured">
                <Star size={12} />
                Featured
              </span>
            )}
          </div>
        </div>
      ),
    },

    {
      key: "category",
      label: "Category",

      render: (row) => (
        <span className="ha-menu-category-label">
          {row.category}
        </span>
      ),
    },

    {
      key: "venues",
      label: "Dining venues",

      render: (row) => {
        const names = (row.venues || [])
          .map((venue) => {
            if (typeof venue === "string") {
              return venues.find(
                (item) => item._id === venue
              )?.name || "Unknown venue";
            }

            return venue?.name;
          })
          .filter(Boolean);

        return (
          <div className="ha-menu-record-venues">
            {names.length ? (
              <>
                {names.slice(0, 2).map(
                  (name, index) => (
                    <span key={`${name}-${index}`}>
                      {name}
                    </span>
                  )
                )}

                {names.length > 2 && (
                  <small>
                    +{names.length - 2} more
                  </small>
                )}
              </>
            ) : (
              <span className="ha-muted">
                Unassigned
              </span>
            )}
          </div>
        );
      },
    },

    {
      key: "price",
      label: "Selling price",

      render: (row) => (
        <strong className="ha-money-cell">
          {formatMoney(row.price)}
        </strong>
      ),
    },

    {
      key: "dietaryTags",
      label: "Dietary information",

      render: (row) => (
        <div className="ha-menu-dietary-tags">
          {(row.dietaryTags || []).map(
            (tag) => (
              <span key={tag}>{tag}</span>
            )
          )}

          {!row.dietaryTags?.length && (
            <span className="ha-menu-no-tags">
              —
            </span>
          )}
        </div>
      ),
    },

    {
      key: "isAvailable",
      label: "Availability",

      render: (row) => (
        <AdminStatusBadge
          status={
            row.isAvailable
              ? "Available"
              : "Inactive"
          }
          label={
            row.isAvailable
              ? "Available"
              : "Unavailable"
          }
        />
      ),
    },

    {
      key: "actions",
      label: "Manage",

      render: (row) => (
        <button
          type="button"
          className="ha-icon-button"
          title="Edit menu item"
          aria-label={`Edit ${row.name}`}
          onClick={() => openItem(row)}
        >
          <SquarePen size={17} />
        </button>
      ),
    },
  ];

  return (
    <div className="ha-dining-register ha-menu-inventory">
      <AdminNotice message={notice} />

      <AdminPanel
        title="Menu management"
        description="Manage culinary offerings, prices and menu availability."
        actions={
          <button
            type="button"
            className="ha-button"
            onClick={() => {
              setNotice("");
              setCreateOpen(true);
            }}
          >
            <Plus size={18} />

            Add menu item
          </button>
        }
      >
        <AdminToolbar
          onRefresh={refreshAll}
          loading={menu.loading}
        >
          <AdminSearch
            value={filters.search}
            placeholder="Search menu items…"
            onChange={(value) =>
              filters.setSearch(
                value.slice(0, 100)
              )
            }
          />

          <AdminFilter
            label="Category"
            value={filters.filters.category}
            options={MENU_CATEGORIES}
            allLabel="All categories"
            onChange={(value) =>
              filters.updateFilter(
                "category",
                value
              )
            }
          />

          <AdminFilter
            label="Dining venue"
            value={filters.filters.venue}
            options={venues.map((venue) => ({
              value: venue._id,
              label: venue.name,
            }))}
            allLabel="All venues"
            onChange={(value) =>
              filters.updateFilter(
                "venue",
                value
              )
            }
          />

          <AdminFilter
            label="Availability"
            value={
              filters.filters.availability
            }
            options={[
              {
                value: "true",
                label: "Available",
              },
              {
                value: "false",
                label: "Unavailable",
              },
            ]}
            allLabel="All items"
            onChange={(value) =>
              filters.updateFilter(
                "availability",
                value
              )
            }
          />
        </AdminToolbar>

        {/* SECONDARY FILTERS */}

        <div className="ha-menu-secondary-filters">
          <AdminFilter
            label="Dietary classification"
            value={
              filters.filters.dietaryTag
            }
            options={DIETARY_TAGS}
            allLabel="All classifications"
            onChange={(value) =>
              filters.updateFilter(
                "dietaryTag",
                value
              )
            }
          />

          <AdminFilter
            label="Featured"
            value={
              filters.filters.featured
            }
            options={[
              {
                value: "true",
                label: "Featured items",
              },
              {
                value: "false",
                label: "Non-featured items",
              },
            ]}
            allLabel="All items"
            onChange={(value) =>
              filters.updateFilter(
                "featured",
                value
              )
            }
          />

          <button
            type="button"
            className="ha-button ha-button--secondary"
            onClick={filters.resetFilters}
          >
            Clear filters
          </button>
        </div>

        {/* MENU REGISTER */}

        <AdminDataTable
          columns={columns}
          rows={menu.data || []}
          loading={
            menu.loading ||
            filters.isSearching
          }
          error={menu.error}
          onRetry={menu.refresh}
          emptyTitle="No menu items found"
          emptyDescription="Add a culinary offering or adjust the selected filters."
        />

        {/* PAGINATION */}

        <div className="ha-table-bottom">
          <AdminFilter
            label="Records per page"
            value={String(filters.limit)}
            allLabel="Select"
            options={[
              { value: "15", label: "15" },
              { value: "30", label: "30" },
              { value: "50", label: "50" },
              { value: "100", label: "100" },
            ]}
            onChange={(value) => {
              if (value) {
                filters.changeLimit(value);
              }
            }}
          />

          <AdminPagination
            pagination={menu.pagination}
            onChange={filters.setPage}
            disabled={
              menu.loading ||
              filters.isSearching
            }
          />
        </div>
      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Unavailable menu items are retained in the
        administrative catalog. Dietary classifications
        and allergen information must be verified by
        the culinary team.
      </p>

      {(selected || createOpen) && (
        <MenuItemModal
          key={selected?._id || "new-menu-item"}
          item={selected}
          venues={venues}
          onClose={closeModal}
          onSaved={saved}
        />
      )}
    </div>
  );
}