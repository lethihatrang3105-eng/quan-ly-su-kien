"use client";

import { QRCodeSVG } from "qrcode.react";

export function Qr({ value, size = 180 }: { value: string; size?: number }) {
  return <QRCodeSVG value={value} size={size} />;
}