import { useState, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  Download,
  Copy,
  Globe,
  Type,
  Wifi,
  QrCode,
  Check,
  Bookmark,
} from "lucide-react";

const STORAGE_KEY = "qrify_history";

export default function QRGenerator({ onBack }) {
  const [type, setType] = useState("website");
  const [website, setWebsite] = useState("");
  const [text, setText] = useState("");
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [security, setSecurity] = useState("WPA");
  const [qrColor, setQrColor] = useState("#071426");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const qrRef = useRef(null);

  const escapeWifi = (value) => value.replace(/([\\;,":])/g, "\\$1");

  let qrValue = "";

  if (type === "website") qrValue = website.trim();
  if (type === "text") qrValue = text;

  if (type === "wifi" && ssid.trim()) {
    qrValue = `WIFI:T:${security};S:${escapeWifi(ssid)};P:${security === "nopass" ? "" : escapeWifi(password)};;`;
  }

  const saveToHistory = () => {
    if (!qrValue.trim()) {
      alert("Please enter content before saving.");
      return;
    }

    try {
      const oldHistory = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

      const newItem = {
        id: Date.now(),
        type,
        value: qrValue,
        color: qrColor,
        background: bgColor,
        createdAt: new Date().toLocaleString(),
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([newItem, ...oldHistory]),
      );

      setSaved(true);
    } catch (error) {
      console.error(error);
      alert("Could not save. Browser storage may be full or unavailable.");
    }
  };

  const copyContent = async () => {
    try {
      await navigator.clipboard.writeText(qrValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Copy failed. Please check browser permissions.");
    }
  };

  const downloadSVG = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "qrify-code.svg";
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPNG = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 1000;

      const context = canvas.getContext("2d");
      context.fillStyle = bgColor;
      context.fillRect(0, 0, 1000, 1000);
      context.drawImage(image, 0, 0, 1000, 1000);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pngUrl = URL.createObjectURL(pngBlob);
        const link = document.createElement("a");
        link.href = pngUrl;
        link.download = "qrify-code.png";
        link.click();
        URL.revokeObjectURL(pngUrl);
      }, "image/png");

      URL.revokeObjectURL(url);
    };

    image.onerror = () => URL.revokeObjectURL(url);
    image.src = url;
  };

  const tabs = [
    { id: "website", label: "Website", icon: Globe },
    { id: "text", label: "Text", icon: Type },
    { id: "wifi", label: "Wi-Fi", icon: Wifi },
  ];

  const inputStyle = {
    width: "100%",
    padding: "13px 15px",
    borderRadius: "10px",
    border: "1px solid #26364d",
    background: "#0b1728",
    color: "#ffffff",
    outline: "none",
    fontSize: "14px",
    marginTop: "8px",
  };

  const labelStyle = {
    display: "block",
    color: "#a9b8cc",
    fontSize: "13px",
    marginTop: "20px",
  };

  const resetSaved = (callback) => (event) => {
    callback(event);
    setSaved(false);
  };

  return (
    <div
      style={{
        padding: "30px",
        color: "#ffffff",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <button
        onClick={onBack}
        style={{
          background: "transparent",
          border: "none",
          color: "#9db0c9",
          display: "flex",
          alignItems: "center",
          gap: "9px",
          cursor: "pointer",
          marginBottom: "25px",
        }}
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <div style={{ marginBottom: "30px" }}>
        <div
          style={{
            color: "#38bdf8",
            fontSize: "12px",
            letterSpacing: "2px",
            fontWeight: "bold",
          }}
        >
          QRIFY STUDIO
        </div>
        <h1 style={{ fontSize: "30px", margin: "10px 0" }}>Create QR Code</h1>
        <p style={{ color: "#8fa2bb", margin: 0 }}>
          Generate customized QR codes in seconds.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.3fr) minmax(280px, 0.7fr)",
          gap: "25px",
        }}
      >
        <div
          style={{
            background: "#101d30",
            border: "1px solid #22334a",
            borderRadius: "18px",
            padding: "25px",
          }}
        >
          <h3 style={{ marginTop: 0 }}>QR Code Type</h3>

          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              marginTop: "18px",
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setType(tab.id);
                    setSaved(false);
                  }}
                  style={{
                    flex: 1,
                    minWidth: "100px",
                    padding: "13px",
                    borderRadius: "10px",
                    border:
                      type === tab.id
                        ? "1px solid #38bdf8"
                        : "1px solid #26364d",
                    background: type === tab.id ? "#12334b" : "#0b1728",
                    color: type === tab.id ? "#38bdf8" : "#a9b8cc",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <Icon size={17} /> {tab.label}
                </button>
              );
            })}
          </div>

          {type === "website" && (
            <label style={labelStyle}>
              Website URL
              <input
                style={inputStyle}
                value={website}
                onChange={resetSaved((e) => setWebsite(e.target.value))}
                placeholder="https://example.com"
              />
            </label>
          )}

          {type === "text" && (
            <label style={labelStyle}>
              Your Text
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: "130px",
                  resize: "vertical",
                }}
                value={text}
                onChange={resetSaved((e) => setText(e.target.value))}
                placeholder="Enter your message..."
              />
            </label>
          )}

          {type === "wifi" && (
            <>
              <label style={labelStyle}>
                Wi-Fi Network Name
                <input
                  style={inputStyle}
                  value={ssid}
                  onChange={resetSaved((e) => setSsid(e.target.value))}
                  placeholder="Enter Wi-Fi name"
                />
              </label>
              <label style={labelStyle}>
                Wi-Fi Password
                <input
                  style={inputStyle}
                  value={password}
                  onChange={resetSaved((e) => setPassword(e.target.value))}
                  placeholder="Enter Wi-Fi password"
                />
              </label>
              <label style={labelStyle}>
                Security
                <select
                  style={inputStyle}
                  value={security}
                  onChange={resetSaved((e) => setSecurity(e.target.value))}
                >
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No Password</option>
                </select>
              </label>
            </>
          )}

          <h3 style={{ marginTop: "30px" }}>Customize QR Code</h3>
          <div
            style={{
              display: "flex",
              gap: "35px",
              flexWrap: "wrap",
              marginTop: "18px",
            }}
          >
            <label style={labelStyle}>
              QR Color
              <input
                type="color"
                value={qrColor}
                onChange={resetSaved((e) => setQrColor(e.target.value))}
                style={{
                  display: "block",
                  marginTop: "10px",
                  width: "55px",
                  height: "40px",
                }}
              />
            </label>
            <label style={labelStyle}>
              Background Color
              <input
                type="color"
                value={bgColor}
                onChange={resetSaved((e) => setBgColor(e.target.value))}
                style={{
                  display: "block",
                  marginTop: "10px",
                  width: "55px",
                  height: "40px",
                }}
              />
            </label>
          </div>
        </div>

        <div
          style={{
            background: "#101d30",
            border: "1px solid #22334a",
            borderRadius: "18px",
            padding: "25px",
            textAlign: "center",
            alignSelf: "start",
          }}
        >
          <h3 style={{ marginTop: 0 }}>Live Preview</h3>

          <div
            ref={qrRef}
            style={{
              background: bgColor,
              borderRadius: "15px",
              padding: "20px",
              display: "inline-block",
              margin: "20px 0",
              minWidth: "220px",
              minHeight: "220px",
            }}
          >
            {qrValue ? (
              <QRCodeSVG
                value={qrValue}
                size={220}
                bgColor={bgColor}
                fgColor={qrColor}
                level="H"
                marginSize={2}
              />
            ) : (
              <div
                style={{
                  width: "220px",
                  height: "220px",
                  display: "grid",
                  placeItems: "center",
                  color: "#64748b",
                }}
              >
                <QrCode size={65} />
              </div>
            )}
          </div>

          <p
            style={{ color: "#8fa2bb", fontSize: "13px", marginBottom: "22px" }}
          >
            {qrValue
              ? "Your QR code is ready."
              : "Enter content to generate your QR code."}
          </p>

          <div style={{ display: "grid", gap: "10px" }}>
            <button
              disabled={!qrValue}
              onClick={downloadPNG}
              className="qr-action primary"
            >
              <Download size={17} /> Download PNG
            </button>
            <button
              disabled={!qrValue}
              onClick={downloadSVG}
              className="qr-action"
            >
              <Download size={17} /> Download SVG
            </button>
            <button
              disabled={!qrValue}
              onClick={copyContent}
              className="qr-action"
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}
              {copied ? "Copied!" : "Copy Content"}
            </button>
            <button
              disabled={!qrValue}
              onClick={saveToHistory}
              className="qr-action save"
            >
              {saved ? <Check size={17} /> : <Bookmark size={17} />}
              {saved ? "Saved to History!" : "Save to History"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
