import axios from "axios";
import React, { useEffect, useState } from "react";
import { Trash } from "lucide-react";
import Spin from "../utills/Spin";
import Items from "../utills/Items";

const Home = () => {
  // store date list and grouped users
  const [dates, setDates] = useState(["All"]);
  const [usersByDate, setUsersByDate] = useState({ All: [] });

  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7; // number of rows per page

  const [selectedDate, setSelectedDate] = useState("All");

  const fetchGroupedUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://127.0.0.1:5000/api/admin/users-by-date");
      const data = response.data || {};
      const datesList = data.dates || ["All"];
      const grouped = data.usersByDate || { All: [] };

      setDates(datesList);
      setUsersByDate(grouped);
      // default selection: keep same if exists, otherwise choose All
      setSelectedDate((prev) => (datesList.includes(prev) ? prev : "All"));
    } catch (error) {
      console.error("Error fetching users by date:", error);
    } finally {
      setLoading(false);
      setCurrentPage(1);
    }
  };

  useEffect(() => {
    fetchGroupedUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // derived users for the selected tab
  const users = usersByDate[selectedDate] || [];

  // Pagination logic for the currently selected program
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = users.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.max(1, Math.ceil(users.length / itemsPerPage));

  const handlePageChange = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  const getPaginationItems = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = new Set([1, totalPages, currentPage]);

    if (currentPage > 1) pages.add(currentPage - 1);
    if (currentPage < totalPages) pages.add(currentPage + 1);

    const sortedPages = [...pages].sort((a, b) => a - b);
    const items = [];

    sortedPages.forEach((page, index) => {
      const previousPage = sortedPages[index - 1];
      if (index > 0 && page - previousPage > 1) {
        items.push("...");
      }
      items.push(page);
    });

    return items;
  };

  const handleDelete = async (email) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.post("http://127.0.0.1:5000/api/admin/delete-user", { email });
      // Remove from local grouped state (immutable update)
      setUsersByDate((prev) => {
        const copy = { ...prev };
        Object.keys(copy).forEach((prog) => {
          copy[prog] = copy[prog].filter((u) => u.email !== email);
        });
        return copy;
      });
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user. Try again.");
    }
  };

  const handleExport = async () => {
    try {
      // add createdDate as query param if not All
      const params = selectedDate && selectedDate !== "All" ? `?createdDate=${encodeURIComponent(selectedDate)}` : "";
      const response = await axios.get(
        `http://127.0.0.1:5000/api/admin/export-users${params}`,
        {
          responseType: "blob", // important for file download
        }
      );

      // Create a blob and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      // choose filename based on selection
      const filename = selectedDate && selectedDate !== "All"
        ? `users_${selectedDate.replace(/\s+/g, "_")}.xlsx`
        : "all_users.xlsx";
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

    } catch (error) {
      console.error("Error exporting users:", error);
      alert("Failed to export users. Try again.");
    }
  };

  return (
    <div className="overflow-x-auto max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
      <h1 className="text-3xl font-bold text-center text-gray-800 mt-6">
         Welcome User Dashboard
      </h1>

      {/* Top bar: Items + export + PSO */}
      <div className="flex justify-between">
        <div className="flex items-center gap-4 mt-10 mb-3">
          <Items name={`Users (${usersByDate["All"]?.length || 0})`} />
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={handleExport}
            disabled={loading}
            className="bg-green-500 h-10 items-center hover:bg-green-600 text-white px-4 py-1 rounded shadow transition"
          >
            {loading ? "Generating Excel..." : (selectedDate && selectedDate !== "All") ? `Export ${selectedDate}` : "Export Users to Excel"}
          </button>
          {/* <button
            className="bg-red-500 h-10 items-center hover:bg-red-600 text-white px-4 py-1 rounded shadow transition"
          >
            Run PSO
          </button> */}
        </div>
      </div>

      {/* Date filter */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="text-sm font-medium text-gray-700" htmlFor="date-filter-select">
            Filter by date
          </label>
          <span className="text-xs text-gray-500">
            {dates.length} Dates Available
          </span>
        </div>

        <div className="relative mt-3 max-w-md">
          <select
            id="date-filter-select"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setCurrentPage(1);
            }}
            className="block w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-3 pr-10 text-sm text-gray-800 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {dates.map((date) => (
              <option key={date} value={date}>
                {date} ({(usersByDate[date] || []).length})
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Table */}
      <table className="min-w-full border border-gray-300 table-fixed mt-4">
        <thead className="bg-sky-300 text-gray-800 font-normal">
          <tr>
            {["Name","Email","Gender","Age","Residence","Education","Delete"].map((header, index) => (
              <th key={index} className="px-4 py-2 text-center w-24">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 text-gray-700 text-sm">
          {loading ? (
            <tr>
              <td colSpan="7">
                <div className="flex items-center justify-center min-h-[350px]">
                  <Spin />
                </div>
              </td>
            </tr>
          ) : currentItems.length > 0 ? (
            currentItems.map((user, index) => (
              <tr
                key={index}
                className="bg-white hover:bg-gray-50 text-sm cursor-pointer transition"
              >
                <td className="px-2 py-1 text-start">{user.fullName}</td>
                <td className="px-2 py-1 text-start">{user.email}</td>
                <td className="px-2 py-1 text-center">{user.demographics?.gender || "-"}</td>
                <td className="px-2 py-1 text-center">{user.demographics?.ageGroup || "-"}</td>
                <td className="px-2 py-1 text-center">{user.demographics?.currentLocation || "-"}</td>
                <td className="px-2 py-1 text-center">{user.demographics?.educationLevels || "-"}</td>
                <td className="px-2 py-1 text-center">
                  <button
                    onClick={() => handleDelete(user.email)}
                    className="bg-red-50 hover:bg-gray-100 text-red-500 px-4 py-2 rounded text-sm transition"
                  >
                    <Trash size={15} />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center py-4">
                No users found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-gray-600">
          Showing {users.length === 0 ? 0 : indexOfFirstItem + 1}-{Math.min(indexOfLastItem, users.length)} of {users.length} users
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium transition ${currentPage === 1 ? "cursor-not-allowed border-gray-200 text-gray-400" : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50"}`}
          >
            Prev
          </button>

          {getPaginationItems().map((item, index) =>
            item === "..." ? (
              <span key={`ellipsis-${index}`} className="px-1 text-gray-400">
                ...
              </span>
            ) : (
              <button
                key={item}
                onClick={() => handlePageChange(item)}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition ${currentPage === item ? "border-red-500 bg-red-500 text-white shadow-sm" : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50"}`}
              >
                {item}
              </button>
            )
          )}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium transition ${currentPage === totalPages ? "cursor-not-allowed border-gray-200 text-gray-400" : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50"}`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
