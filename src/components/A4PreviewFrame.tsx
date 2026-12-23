import { useEffect, useRef, useState, type ReactNode } from 'react';

interface A4PreviewFrameProps {
  children: ReactNode;
  caption?: string;
}

const A4_WIDTH_PX = 794;
const A4_MIN_HEIGHT_PX = 1123;

/**
 * Scales a crisp 794x1123 (96 DPI A4) document preview cleanly inside any container
 * width on mobile and desktop without horizontal scrolling or clipping.
 */
export function A4PreviewFrame({ children, caption }: A4PreviewFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.68);
  const [sheetHeight, setSheetHeight] = useState(A4_MIN_HEIGHT_PX);

  useEffect(() => {
    const updateMeasurements = () => {
      if (containerRef.current) {
        const available = containerRef.current.clientWidth;
        if (available > 0) {
          setScale(Math.min(1, available / A4_WIDTH_PX));
        }
      }
      if (sheetRef.current) {
        setSheetHeight(Math.max(A4_MIN_HEIGHT_PX, sheetRef.current.scrollHeight));
      }
    };

    updateMeasurements();
    const observer = new ResizeObserver(updateMeasurements);
    if (containerRef.current) observer.observe(containerRef.current);
    if (sheetRef.current) observer.observe(sheetRef.current);
    return () => observer.disconnect();
  }, [children]);

  return (
    <div className="w-full">
      {caption && (
        <div className="flex items-center justify-between mb-2.5 text-xs text-slate-500">
          <span>{caption}</span>
          <span className="font-mono tabular-nums">A4 · 210 × 297 mm</span>
        </div>
      )}
      <div
        ref={containerRef}
        className="w-full overflow-hidden rounded-xl bg-slate-200/70 p-3 sm:p-4"
      >
        <div
          className="relative mx-auto"
          style={{
            width: `${A4_WIDTH_PX * scale}px`,
            height: `${sheetHeight * scale}px`,
          }}
        >
          <div
            ref={sheetRef}
            className="a4-paper-sheet"
            style={{
              transform: `scale(${scale})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
