
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Bell } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import notificationApi from "../../api/notificationApi";

export function NotificationsPage({ role = "requester" }) {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [tab, setTab] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadNotifications = async () => {
      try {
        const [notificationData, unreadData] = await Promise.all([
          notificationApi.getMyNotifications(page, 20),
          notificationApi.getUnreadCount(),
        ]);

        if (ignore) return;

        setItems(notificationData.items || []);
        setPagination(notificationData);
        setUnreadCount(unreadData);
        setError("");
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load notifications.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      ignore = true;
    };
  }, [page, refresh]);

  const markRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);

      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setError(err.message || "Failed to mark notification as read.");
    }
  };

  const markAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();

      setItems((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(err.message || "Failed to mark all notifications as read.");
    }
  };

  const openTicket = async (item) => {
    if (!item.isRead) {
      await markRead(item.id);
    }

    if (item.ticketId) {
      if (role === "admin") {
        navigate("/admin/reports");
      } else {
        navigate(`/${role}/tickets/${item.ticketId}`);
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const visible =
    tab === "unread"
      ? items.filter((item) => !item.isRead)
      : items;

  return (
    <DashboardLayout
      role={role}
      unreadCount={unreadCount}
      breadcrumbs={[
        { label: "Workspace" },
        { label: "Notifications" },
      ]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay up to date on your tickets and approval requests.
          </p>
        </div>

        <Button
          variant="secondary"
          disabled={unreadCount === 0 || loading}
          onClick={markAllRead}
        >
          Mark All as Read
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === "all"
                ? "bg-[#2563EB] text-white"
                : "text-[#2563EB] hover:bg-blue-50"
            }`}
          >
            All
          </button>

          <button
            type="button"
            onClick={() => setTab("unread")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === "unread"
                ? "bg-[#2563EB] text-white"
                : "text-[#2563EB] hover:bg-blue-50"
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {error && (
          <div className="m-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setRefresh((prev) => prev + 1);
              }}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">
            Loading notifications...
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            title={
              tab === "unread"
                ? "No unread notifications"
                : "No notifications yet"
            }
            description="You're all caught up on updates for your tickets and requests."
            className="rounded-none border-0 py-14"
            action={
              tab === "unread" && (
                <Button
                  variant="secondary"
                  onClick={() => setTab("all")}
                >
                  View All Notifications
                </Button>
              )
            }
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
                  item.isRead ? "bg-white" : "bg-[#F3F6FF]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      item.isRead
                        ? "border-slate-200 bg-slate-50 text-slate-400"
                        : "border-blue-100 bg-white text-[#2563EB]"
                    }`}
                  >
                    <Bell className="h-4 w-4" />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] font-bold text-slate-900">
                        {item.title}
                      </p>

                      {!item.isRead && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                          Unread
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-xs text-slate-600 sm:text-[13px]">
                      {item.message}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:shrink-0">
                  {!item.isRead && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-[#2563EB]"
                      onClick={() => markRead(item.id)}
                    >
                      Mark as Read
                    </Button>
                  )}

                  {item.ticketId && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openTicket(item)}
                    >
                      Open Ticket
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 sm:px-5">
            <p className="text-xs text-slate-500">
              Page {pagination.page + 1} of {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={!pagination.hasPrevious}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Previous
              </Button>

              <Button
                variant="secondary"
                size="sm"
                disabled={!pagination.hasNext}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
