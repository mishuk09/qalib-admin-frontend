import axios from "axios";
import React, { useEffect, useState } from "react";

const ShowResource = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [editingResource, setEditingResource] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    videoUrl: "",
    type: "video",
    description: "",
  });
  const [saving, setSaving] = useState(false);

  const fetchResources = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get("http://127.0.0.1:5000/api/training-resources");
      setResources(response.data?.resources || []);
    } catch (err) {
      console.error("Error fetching resources:", err);
      setError("Failed to load resources.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const openEditModal = (resource) => {
    setEditingResource(resource);
    setEditForm({
      title: resource.title || "",
      videoUrl: resource.videoUrl || "",
      type: resource.type || "video",
      description: resource.description || "",
    });
    setMessage("");
    setError("");
  };

  const closeEditModal = () => {
    setEditingResource(null);
    setEditForm({
      title: "",
      videoUrl: "",
      type: "video",
      description: "",
    });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!editingResource) return;

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token");
      const payload = {
        title: editForm.title,
        videoUrl: editForm.videoUrl,
        type: editForm.type,
        description: editForm.description,
      };

      const response = await axios.put(
        `http://127.0.0.1:5000/api/admin/training-resources/${editingResource.id}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      const updatedResource = response.data?.resource;
      setResources((prev) =>
        prev.map((resource) => (resource.id === updatedResource.id ? updatedResource : resource))
      );
      setMessage("Resource updated successfully.");
      closeEditModal();
    } catch (err) {
      const responseMessage = err?.response?.data?.error || "Failed to update resource.";
      setError(responseMessage);
      console.error("Error updating resource:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (resourceId) => {
    if (!window.confirm("Are you sure you want to delete this resource?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://127.0.0.1:5000/api/admin/training-resources/${resourceId}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      setResources((prev) => prev.filter((resource) => resource.id !== resourceId));
      setMessage("Resource deleted successfully.");
    } catch (err) {
      const responseMessage = err?.response?.data?.error || "Failed to delete resource.";
      setError(responseMessage);
      console.error("Error deleting resource:", err);
    }
  };

  const filteredResources =
    activeTab === "all"
      ? resources
      : resources.filter((resource) => (resource.type || "video") === activeTab);

  const formatCreatedAt = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <div className="mx-auto max-w-7xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70">
      <div className="mb-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">
          Resources
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Show Resources</h1>
        <p className="mt-2 text-slate-600">
          View, edit, and delete training resources from the admin panel.
        </p>
      </div>

      {message ? (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2">
        {[
          { key: "all", label: "All" },
          { key: "video", label: "Video" },
          { key: "ppt", label: "PPT" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {tab.label}
            <span
              className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                activeTab === tab.key
                  ? "bg-white/20 text-white"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {tab.key === "all"
                ? resources.length
                : resources.filter((resource) => (resource.type || "video") === tab.key).length}
            </span>
          </button>
        ))}

        <button
          onClick={fetchResources}
          className="ml-auto rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 px-4 py-10 text-center text-slate-500">
          Loading resources...
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="rounded-xl border border-slate-200 px-4 py-10 text-center text-slate-500">
          No {activeTab === "all" ? "training resources" : activeTab.toUpperCase()} resources found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Created By
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Created At
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Resource
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredResources.map((resource) => (
                  <tr key={resource.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 align-top">
                      <div className="max-w-xs">
                        <div className="truncate font-medium text-slate-900">{resource.title}</div>
                        {/* {resource.description ? (
                          <div className="mt-1 line-clamp-1 text-sm text-slate-500">
                            {resource.description}
                          </div>
                        ) : null} */}
                      </div>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                        {resource.type || "video"}
                      </span>
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-slate-700">
                      {resource.createdBy || "-"}
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-slate-700">
                      {formatCreatedAt(resource.created_at)}
                    </td>
                    <td className="px-4 py-4 align-top text-sm">
                      <a
                        href={resource.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Open
                      </a>
                    </td>
                    <td className="px-4 py-4 align-top text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(resource)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(resource.id)}
                          className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingResource ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-6">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Edit Resource
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  Update training resource
                </h2>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="edit-title">
                  Title
                </label>
                <input
                  id="edit-title"
                  name="title"
                  value={editForm.title}
                  onChange={handleEditChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="edit-videoUrl">
                  Video URL
                </label>
                <input
                  id="edit-videoUrl"
                  name="videoUrl"
                  value={editForm.videoUrl}
                  onChange={handleEditChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="edit-type">
                  Type
                </label>
                <select
                  id="edit-type"
                  name="type"
                  value={editForm.type}
                  onChange={handleEditChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                >
                  <option value="video">Video</option>
                  <option value="ppt">PPT</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="edit-description">
                  Description
                </label>
                <textarea
                  id="edit-description"
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  rows="4"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ShowResource;
