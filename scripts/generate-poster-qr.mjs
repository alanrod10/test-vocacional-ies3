import QRCode from "qrcode";

const targetUrl = process.env.APP_URL ?? "https://test-vocacional-ies3.vercel.app";
const outputPath = process.argv[2] ?? "./qr-test-vocacional-ies3.png";

await QRCode.toFile(outputPath, targetUrl, {
  width: 1800,
  margin: 4,
  errorCorrectionLevel: "H",
  color: { dark: "#7F1D1D", light: "#FFFFFF" },
});

console.log(`QR listo para impresión (IES N.° 3): ${outputPath}`);
