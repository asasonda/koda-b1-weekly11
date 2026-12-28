import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Upload, X } from "lucide-react";

import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { AlertBanner } from "../../components/ui/AlertBanner";

import ticketApi from "../../api/ticketApi";
import categoryApi from "../../api/categoryApi";

const ALLOWED_EXT = ["jpg", "jpeg", "png", "pdf"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CreateTicketPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    title: "",
    type: "INCIDENT",
    categoryId: "",
    priority: "HIGH",
    description: "",
  });

  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryApi.getCategories();
        setCategories(data.filter((category) => category.isActive));
      } catch (err) {
        setError(err.message || "Failed to load categories.");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const selectedCategory =
    categories.find(
      (category) => String(category.id) === String(form.categoryId),
    ) || null;

  const handleFiles = (fileList) => {
    setFileError("");

    const incoming = Array.from(fileList || []);
    const accepted = [];

    for (const file of incoming) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";

      if (!ALLOWED_EXT.includes(ext)) {
        setFileError("Only JPG, JPEG, PNG, and PDF files are allowed.");
        continue;
      }

      if (file.size > MAX_SIZE_BYTES) {
        setFileError(`${file.name} exceeds the 5 MB limit.`);
        continue;
      }

      const alreadyExists = [...files, ...accepted].some(
        (item) =>
          item.name === file.name &&
          item.size === file.size &&
          item.lastModified === file.lastModified,
      );

      if (!alreadyExists) {
        accepted.push(file);
      }
    }

    if (accepted.length > 0) {
      setFiles((prev) => [...prev, ...accepted]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    if (!selectedCategory) {
      setError("Please select a category.");
      return;
    }

    if (!selectedCategory.supportTeamId) {
      setError("The selected category has no support team assigned.");
      return;
    }

    setSubmitting(true);

    let createdTicket = null;

    try {
      // Create ticket
      createdTicket = await ticketApi.createTicket({
        categoryId: Number(form.categoryId),
        title: form.title.trim(),
        description: form.description.trim(),
        ticketType: form.type,
        priority: form.priority,
      });

      const failedUploads = [];

      for (const file of files) {
        try {
          await ticketApi.uploadAttachment(createdTicket.id, file);
        } catch (uploadError) {
          console.error("Attachment upload failed:", {
            fileName: file.name,
            message: uploadError.message,
            fileType: file.type,
            fileSize: file.size,
          });

          failedUploads.push(`${file.name} (${uploadError.message})`);
        }
      }

      if (failedUploads.length > 0) {
        setSuccess(
          `Ticket ${createdTicket.ticketNumber} created, but some attachments failed: ${failedUploads.join(", ")}`,
        );
        return;
      }

      setSuccess(`Ticket ${createdTicket.ticketNumber} created successfully.`);

      setTimeout(() => {
        navigate("/requester/tickets");
      }, 1200);
    } catch (err) {
      if (createdTicket) {
        setSuccess(
          `Ticket ${createdTicket.ticketNumber} was created, but an attachment upload failed.`,
        );
      } else {
        setError(err.message || "Failed to create ticket.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="requester"
      unreadCount={2}
      breadcrumbs={[{ label: "Workspace" }, { label: "Create Ticket" }]}
    >
      <div className="mb-5">
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          Create Ticket
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Tell us what you need so we can route your request to the right team.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]"
      >
        {/* Request Details */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Request details
          </h2>

          <div className="space-y-4">
            <Input
              id="title"
              label="Title / Subject"
              required
              placeholder="e.g., Laptop tidak menyala"
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              maxLength={100}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                id="type"
                label="Ticket Type"
                required
                value={form.type}
                disabled={submitting}
                onChange={(e) =>
                  setForm((p) => ({ ...p, type: e.target.value }))
                }
                options={[
                  { value: "INCIDENT", label: "Incident" },
                  { value: "SERVICE_REQUEST", label: "Service Request" },
                ]}
              />

              <Select
                id="category"
                label="Category"
                required
                value={form.categoryId}
                disabled={loadingCategories || submitting}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    categoryId: e.target.value,
                  }))
                }
                placeholder={
                  loadingCategories
                    ? "Loading categories..."
                    : "Select category"
                }
                options={categories.map((category) => ({
                  value: String(category.id),
                  label: category.name,
                }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                id="priority"
                label="Priority"
                required
                value={form.priority}
                disabled={submitting}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    priority: e.target.value,
                  }))
                }
                options={[
                  { value: "LOW", label: "Low" },
                  { value: "MEDIUM", label: "Medium" },
                  { value: "HIGH", label: "High" },
                  { value: "CRITICAL", label: "Critical" },
                ]}
              />

              <Input
                id="supportTeam"
                label="Support Team"
                value={selectedCategory?.supportTeamName || ""}
                placeholder="Select a category first"
                disabled
              />
            </div>

            {selectedCategory?.requiresApproval && (
              <AlertBanner tone="info">
                This request requires supervisor approval before work can begin.
              </AlertBanner>
            )}

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-xs font-semibold text-slate-800"
              >
                Description <span className="text-slate-900">*</span>
              </label>

              <textarea
                id="description"
                rows={4}
                required
                disabled={submitting}
                placeholder="Describe your issue or request clearly..."
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    description: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:bg-slate-100"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-xs text-green-700">
                {success}
              </div>
            )}

            {/* Buttons tetap di dalam Request Details */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                onClick={() => navigate("/requester/tickets")}
                disabled={submitting}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={submitting || loadingCategories}>
                {submitting ? "Submitting..." : "Submit Ticket"}
              </Button>
            </div>
          </div>
        </section>

        {/* Attachments */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900">Attachments</h2>

          <p className="mt-1 text-xs text-slate-500">
            Optional · JPG, JPEG, PNG or PDF. Maximum 5 MB per file.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
            className="mt-3.5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-6 text-center"
          >
            <Upload className="h-5 w-5 text-[#2563EB]" />

            <p className="mt-2 text-xs font-semibold text-slate-800">
              Drag and drop files here
            </p>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = "";
              }}
              className="hidden"
            />

            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => fileInputRef.current?.click()}
              disabled={submitting}
            >
              Browse Files
            </Button>
          </div>

          {fileError && (
            <p className="mt-2 text-xs font-medium text-red-600">{fileError}</p>
          )}

          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((file, idx) => (
                <li
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-[#2563EB]" />

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatBytes(file.size)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label="Remove file"
                    disabled={submitting}
                    onClick={() =>
                      setFiles((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold text-slate-900">
              What happens next?
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {selectedCategory?.requiresApproval
                ? `${selectedCategory.supportTeamName} receives the request. Work starts only after supervisor approval and assignment.`
                : selectedCategory
                  ? `${selectedCategory.supportTeamName} receives the ticket. You'll see updates in My Tickets and Notifications.`
                  : "Select a category to see which support team will receive your ticket."}
            </p>
          </div>
        </aside>
      </form>
    </DashboardLayout>
  );
}
