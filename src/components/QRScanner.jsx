import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  ArrowLeft,
  Camera,
  Image,
  Copy,
  ExternalLink,
  ScanLine,
  Square,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

const STORAGE_KEY = "qrify_scan_history";
const SCANNER_ID = "qrify-camera-reader";

export default function QRScanner({ onBack }) {
  const scannerRef = useRef(null);
  const runningRef = useRef(false);
  const lastSavedRef = useRef("");

  const [result, setResult] = useState("");
  const [status, setStatus] = useState("Camera is not started.");
  const [error, setError] = useState("");
  const [cameraRunning, setCameraRunning] = useState(false);
  const [busy, setBusy] = useState(false);

  function saveResult(decoded) {
    if (!decoded) return;

    setResult(decoded);
    setError("");
    setStatus("QR code detected!");

    if (decoded !== lastSavedRef.current) {
      lastSavedRef.current = decoded;

      try {
        const old = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

        old.unshift({
          id: Date.now(),
          value: decoded,
          createdAt: new Date().toLocaleString(),
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(old.slice(0, 300)));
      } catch {
        setError("QR scanned, but could not save to history.");
      }
    }
  }

  async function stopCamera() {
    const scanner = scannerRef.current;

    if (!scanner) {
      runningRef.current = false;
      setCameraRunning(false);
      return;
    }

    try {
      if (runningRef.current) {
        await scanner.stop();
      }
    } catch (err) {
      console.log("Camera already stopped.");
    }

    try {
      scanner.clear();
    } catch (err) {
      console.log("Scanner already cleared.");
    }

    scannerRef.current = null;
    runningRef.current = false;
    setCameraRunning(false);
  }

  async function startCamera() {
    setError("");
    setResult("");
    lastSavedRef.current = "";
    setStatus("Starting camera...");
    setBusy(true);

    try {
      await stopCamera();

      const scanner = new Html5Qrcode(SCANNER_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        (decodedText) => {
          saveResult(decodedText);
        },
        () => {},
      );

      runningRef.current = true;
      setCameraRunning(true);
      setStatus("Camera active. Point it at a QR code.");
    } catch (err) {
      scannerRef.current = null;
      runningRef.current = false;
      setCameraRunning(false);
      setStatus("Camera could not start.");

      setError(
        err?.message ||
          "Please allow camera permission and try again. Camera access requires localhost or HTTPS.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function scanImage(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setError("");
    setResult("");
    lastSavedRef.current = "";
    setBusy(true);
    setStatus("Scanning uploaded image...");

    try {
      await stopCamera();

      const imageScanner = new Html5Qrcode(SCANNER_ID);

      const decoded = await imageScanner.scanFile(file, true);

      saveResult(decoded);
      setStatus("QR code found in image!");
    } catch (err) {
      setError("No readable QR code found. Try uploading a clearer image.");
      setStatus("Image scanning failed.");
    } finally {
      setBusy(false);
    }
  }

  async function copyResult() {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result);
      alert("Copied successfully!");
    } catch {
      alert("Unable to copy. Please copy manually.");
    }
  }

  function openResult() {
    if (!result) return;

    try {
      const url = new URL(result);

      if (url.protocol === "http:" || url.protocol === "https:") {
        window.open(url.href, "_blank", "noopener,noreferrer");
      } else {
        alert("Only HTTP and HTTPS website links can be opened.");
      }
    } catch {
      alert("This QR code does not contain a valid website URL.");
    }
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner && runningRef.current) {
        scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => {});
      }

      scannerRef.current = null;
      runningRef.current = false;
    };
  }, []);

  return (
    <div className="tool-page">
      <header className="tool-topbar">
        <button
          className="back-button"
          onClick={async () => {
            await stopCamera();
            onBack?.();
          }}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="tool-brand">
          <ScanLine />
          QRIFY
        </div>
      </header>

      <div className="tool-content">
        <div className="tool-heading">
          <span className="eyebrow">QR SCANNER</span>
          <h1>Scan any QR code</h1>
          <p>Use your camera or upload an image to scan instantly.</p>
        </div>

        <div className="generator-layout">
          <section className="tool-panel scanner-panel">
            <h2>
              <Camera size={20} />
              Live camera scanner
            </h2>

            <div className="scanner-container">
              <div id={SCANNER_ID}></div>

              {!cameraRunning && !busy && (
                <div className="scanner-placeholder">
                  <ScanLine size={65} />
                  <strong>Camera is ready</strong>
                  <span>Start your camera to scan QR codes.</span>
                </div>
              )}
            </div>

            <p className="scanner-status">{status}</p>

            {error && <div className="scanner-error">{error}</div>}

            <div className="scanner-buttons">
              {!cameraRunning ? (
                <button
                  className="primary-button full-button"
                  onClick={startCamera}
                  disabled={busy}
                >
                  <Camera size={18} />
                  {busy ? "Please wait..." : "Start Camera"}
                </button>
              ) : (
                <button
                  className="danger-button full-button"
                  onClick={stopCamera}
                >
                  <Square size={17} />
                  Stop Camera
                </button>
              )}

              <label className="secondary-button upload-button">
                <Image size={18} />
                Upload QR Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={scanImage}
                  hidden
                  disabled={busy}
                />
              </label>
            </div>
          </section>

          <section className="tool-panel result-panel">
            <h2>
              <CheckCircle size={20} />
              Scan result
            </h2>

            {result ? (
              <div className="scan-result">
                <div className="result-success">
                  <CheckCircle size={22} />
                  QR code scanned successfully!
                </div>

                <div className="result-content">
                  <span>DECODED CONTENT</span>
                  <p>{result}</p>
                </div>

                <button
                  className="primary-button full-button"
                  onClick={copyResult}
                >
                  <Copy size={17} />
                  Copy Content
                </button>

                <button
                  className="secondary-button full-button"
                  onClick={openResult}
                >
                  <ExternalLink size={17} />
                  Open Website
                </button>

                <button
                  className="secondary-button full-button"
                  onClick={() => {
                    setResult("");
                    setError("");
                    setStatus("Ready for another scan.");
                    lastSavedRef.current = "";
                  }}
                >
                  <RefreshCw size={17} />
                  Scan Another
                </button>
              </div>
            ) : (
              <div className="empty-state scan-empty">
                <ScanLine size={55} />
                <strong>No QR code scanned yet</strong>
                <p>Your scanned content will appear here.</p>
              </div>
            )}
          </section>
        </div>

        <div className="scanner-tip">
          <SparklesIcon />
          <div>
            <strong>Scanning tip</strong>
            <p>
              Keep the QR code inside the camera frame and ensure good lighting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SparklesIcon() {
  return <ScanLine size={22} />;
}
