import { QRCodeCanvas } from "qrcode.react";
import { useRef } from "react";

interface QRCodeGeneratorProps {
  value: string;
  size?: number;
}

export function QRCodeGenerator({ value, size = 200 }: QRCodeGeneratorProps) {
  const qrRef = useRef<HTMLDivElement>(null);

  const downloadQRCode = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    const fileName = `qr-code-${value
      .replace(/[^a-zA-Z0-9]/g, "-")
      .substring(0, 20)}.png`;

    link.download = fileName;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center space-y-4 p-4 bg-white rounded-lg shadow-md">
      <div ref={qrRef}>
        <QRCodeCanvas
          value={value}
          size={size}
          bgColor="#ffffff"
          fgColor="#000000"
          level="H"
          includeMargin={true}
          className="border border-gray-200 rounded-lg"
        />
      </div>

      <button
        onClick={downloadQRCode}
        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 cursor-pointer transition-colors duration-200 font-medium"
      >
        تحميل QR Code
      </button>

      <p className="text-sm text-gray-600 text-center max-w-xs">
        امسح رمز QR هذا للوصول إلى رابط الإحالة
      </p>
      <p className="text-xs text-gray-400 font-mono break-all max-w-xs text-center">
        {value}
      </p>
    </div>
  );
}
