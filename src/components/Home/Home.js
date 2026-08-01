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
    <div className="overflow-x-auto">
      <h1 className="text-3xl font-bold text-center text-gray-800 mt-6">
        👋 Welcome Admin Dashboard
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

      {/* Tabs: created_at date */}
      <div className="mt-6">
        <div className="flex flex-wrap gap-2">
          {dates.map((date) => (
            <button
              key={date}
              onClick={() => { setSelectedDate(date); setCurrentPage(1); }}
              className={`px-4 py-1 rounded-full border ${selectedDate === date ? "bg-red-500 text-white" : "bg-white hover:bg-gray-100"}`}
            >
              {date} <span className="ml-2 text-sm text-gray-600">({(usersByDate[date]||[]).length})</span>
            </button>
          ))}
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
      <div className="pagination flex justify-end space-x-2 p-4">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-3 py-1 border shadow rounded-lg ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-100"}`}
        >
          Prev
        </button>
        {[...Array(totalPages)].map((_, index) => (
          <button
            key={index}
            onClick={() => handlePageChange(index + 1)}
            className={`px-3 py-1 border rounded-lg transition-colors ${currentPage === index + 1 ? "bg-red-500 text-white" : "hover:bg-blue-100"}`}
          >
            {index + 1}
          </button>
        ))}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-3 py-1 border shadow rounded-lg ${currentPage === totalPages ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-100"}`}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Home;
