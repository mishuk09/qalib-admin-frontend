"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Loader2, Upload } from "lucide-react";

const PsoRun = () => {
  const [fileV1, setFileV1] = useState(null);
  const [fileV2, setFileV2] = useState(null);
  const [resultV1, setResultV1] = useState(null);
  const [resultV2, setResultV2] = useState(null);
  const [loadingV1, setLoadingV1] = useState(false);
  const [loadingV2, setLoadingV2] = useState(false);
  const [downloadPreview, setDownloadPreview] = useState(null);
  const [previewText, setPreviewText] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    const fetchPreviewText = async () => {
      if (!downloadPreview?.downloadUrl) {
        setPreviewText("");
        setPreviewError("");
        setPreviewLoading(false);
        return;
      }

      setPreviewLoading(true);
      setPreviewError("");
      setPreviewText("");

      try {
        const response = await axios.get(
          `https://qalib.cloud${downloadPreview.downloadUrl}`,
          {
            responseType: "text",
          }
        );

        setPreviewText(response.data);
      } catch (error) {
        console.error(error);
        setPreviewError("Unable to load text preview.");
      } finally {
        setPreviewLoading(false);
      }
    };

    fetchPreviewText();
  }, [downloadPreview]);

  // Handle file select
  const handleFileChange = (setter) => (e) => {
    setter(e.target.files[0]);
  };

  const runPSO = async (endpoint, version, file, setLoading, setResult) => {
    if (!file) {
      alert("Please upload an Excel file!");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(response.data);
      setDownloadPreview({
        version,
        downloadUrl: response.data?.download_url,
      });
    } catch (error) {
      console.error(error);
      alert("Profile Matching");
    } finally {
      setLoading(false);
    }
  };

  const runV1 = () =>
    runPSO(
      "https://qalib.cloud/api/admin/pso-run",
      "v1",
      fileV1,
      setLoadingV1,
      setResultV1
    );

  const runV2 = () =>
    runPSO(
      "https://qalib.cloud/api/admin/pso-run-v2",
      "v2",
      fileV2,
      setLoadingV2,
      setResultV2
    );

  const renderPsoCard = ({
    title,
    description,
    version,
    file,
    setFile,
    result,
    loading,
    onRun,
  }) => (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
      <div className="mb-5">
        <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      <div className="mb-6">
        <label className="block text-lg font-semibold text-gray-700 mb-2">
          Upload Excel File
        </label>

        <div className="flex items-center gap-3">
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange(setFile)}
            className="border border-gray-300 p-3 rounded-lg w-full bg-white shadow-sm focus:ring-2 focus:ring-blue-500 transition"
          />
          <Upload className="text-blue-600 h-6 w-6" />
        </div>

        <p className="text-sm text-gray-500 mt-2 italic">
          💡 This upload is only for {version.toUpperCase()}.
        </p>

        {file && (
          <div className="mt-3 text-sm text-gray-700 bg-gray-100 border border-gray-300 rounded-md p-2">
            <strong>Selected:</strong> {file.name}
          </div>
        )}
      </div>

      <button
        onClick={onRun}
        disabled={loading}
        className="w-full px-6 py-3 bg-blue-600 text-white text-lg font-semibold rounded-lg shadow-md hover:bg-blue-700 active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:bg-gray-400"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin h-5 w-5" />
            Running {version.toUpperCase()}…
          </>
        ) : (
          `Run ${version.toUpperCase()}`
        )}
      </button>

      {result?.download_url && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() =>
              setDownloadPreview({
                version,
                downloadUrl: result.download_url,
              })
            }
            className="text-blue-600 font-medium underline hover:text-blue-800 transition"
          >
            📥 Download {version.toUpperCase()} Result File
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="max-w-5xl mx-auto mt-10 bg-gradient-to-br from-blue-50 to-white shadow-xl rounded-2xl p-8 border border-gray-200">
        {/* Heading */}
        <h2 className="text-3xl font-extrabold text-gray-800 mb-6 text-center">
          ⚙️ Profile Matching
        </h2>

        <div className="grid gap-6 lg:grid-cols-2">
          {renderPsoCard({
            title: "Algorithm 1",
            description: "Building strong teams while ensuring no team is left behind.",
            version: "v1",
            file: fileV1,
            setFile: setFileV1,
            result: resultV1,
            loading: loadingV1,
            onRun: runV1,
          })}

          {renderPsoCard({
            title: "Algorithm 2",
            description: "Build strong teams and emphasise on the complementary strengths of team members.",
            version: "v2",
            file: fileV2,
            setFile: setFileV2,
            result: resultV2,
            loading: loadingV2,
            onRun: runV2,
          })}
        </div>
      </div>

      {downloadPreview?.downloadUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4">
              <h3 className="text-2xl font-bold text-gray-800">Result Ready</h3>
              <p className="mt-2 text-sm text-gray-500">
                Review the result text before downloading it.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-semibold text-gray-700">
                📄 {downloadPreview.version.toUpperCase()} Result Text
              </p>

              <div className="mt-3 max-h-80 overflow-auto rounded-lg border border-gray-200 bg-white p-4">
                {previewLoading ? (
                  <p className="text-sm text-gray-500">Loading preview...</p>
                ) : previewError ? (
                  <p className="text-sm text-red-600">{previewError}</p>
                ) : (
                  <pre className="whitespace-pre-wrap break-words text-sm text-gray-700">
                    {previewText}
                  </pre>
                )}
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDownloadPreview(null)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Close
              </button>
              <a
                href={`https://qalib.cloud${downloadPreview.downloadUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Download Now
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PsoRun;
