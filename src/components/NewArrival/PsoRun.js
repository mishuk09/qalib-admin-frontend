"use client";
import React, { useState } from "react";
import axios from "axios";
import { Loader2, Upload } from "lucide-react";

const PsoRun = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Handle file select
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Run PSO
  const runPSO = async () => {
    if (!file) {
      alert("Please upload an Excel file!");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(
        "http://localhost:5000/api/admin/pso-run",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Profile Matching");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-gradient-to-br from-blue-50 to-white shadow-xl rounded-2xl p-8 border border-gray-200">
      {/* Heading */}
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6 text-center">
        ⚙️ Profile Matching
      </h2>

      {/* Upload Section */}
      <div className="mb-8">
        <label className="block text-lg font-semibold text-gray-700 mb-2">
          Upload Excel File
        </label>

        <div className="flex items-center gap-3">
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange}
            className="border border-gray-300 p-3 rounded-lg w-full bg-white shadow-sm focus:ring-2 focus:ring-blue-500 transition"
          />
          <Upload className="text-blue-600 h-6 w-6" />
        </div>

        {/* Note */}
        <p className="text-sm text-gray-500 mt-2 italic">
          💡 No worries about file name — PSO will auto-track it as
          <span className="font-semibold text-blue-600"> dataset.xlsx</span>.
        </p>

        {/* Selected file preview */}
        {file && (
          <div className="mt-3 text-sm text-gray-700 bg-gray-100 border border-gray-300 rounded-md p-2">
            <strong>Selected:</strong> {file.name}
          </div>
        )}
      </div>

      {/* Run PSO Button */}
      <button
        onClick={runPSO}
        disabled={loading}
        className="w-full px-6 py-3 bg-blue-600 text-white text-lg font-semibold rounded-lg shadow-md 
                   hover:bg-blue-700 active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:bg-gray-400"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin h-5 w-5" />
            Running PSO…
          </>
        ) : (
          "Match Now"
        )}
      </button>

      {/* Result Section */}
      {result?.download_url && (
        <div className="mt-6 text-center">
          <a
            href={`http://localhost:5000${result.download_url}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 font-medium underline hover:text-blue-800 transition"
          >
            📥 Download Result Excel
          </a>
        </div>
      )}
    </div>
  );
};

export default PsoRun;
