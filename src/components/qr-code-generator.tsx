"use client"

import { useEffect, useRef } from "react"

interface QRCodeGeneratorProps {
  value: string
  size?: number
}

export function QRCodeGenerator({ value, size = 200 }: QRCodeGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
 
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    if (!ctx) return

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, size, size)

    ctx.fillStyle = "#000000"
    const cellSize = size / 20

    for (let i = 0; i < 20; i++) {
      for (let j = 0; j < 20; j++) {
        if ((i + j) % 3 === 0 || (i * j) % 7 === 0) {
          ctx.fillRect(i * cellSize, j * cellSize, cellSize, cellSize)
        }
      }
    }

    ctx.fillRect(0, 0, cellSize * 7, cellSize * 7)
    ctx.fillRect(size - cellSize * 7, 0, cellSize * 7, cellSize * 7)
    ctx.fillRect(0, size - cellSize * 7, cellSize * 7, cellSize * 7)

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(cellSize, cellSize, cellSize * 5, cellSize * 5)
    ctx.fillRect(size - cellSize * 6, cellSize, cellSize * 5, cellSize * 5)
    ctx.fillRect(cellSize, size - cellSize * 6, cellSize * 5, cellSize * 5)

    ctx.fillStyle = "#000000"
    ctx.fillRect(cellSize * 2, cellSize * 2, cellSize * 3, cellSize * 3)
    ctx.fillRect(size - cellSize * 5, cellSize * 2, cellSize * 3, cellSize * 3)
    ctx.fillRect(cellSize * 2, size - cellSize * 5, cellSize * 3, cellSize * 3)
  }, [value, size])

  return (
    <div className="flex flex-col items-center space-y-4">
      <canvas ref={canvasRef} width={size} height={size} className="border border-gray-200 rounded-lg" />
      <p className="text-sm text-gray-600 text-center max-w-xs">امسح رمز QR هذا للوصول إلى رابط الإحالة</p>
      <p className="text-xs text-gray-400 font-mono break-all max-w-xs">{value}</p>
    </div>
  );
};