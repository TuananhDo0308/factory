import type React from "react";

// 90-degree rotationally symmetric 20x20 pixel rasterization of Factory's 4-blade mark
const BLADE_0: ReadonlyArray<readonly [number, number]> = [
  [8, 0],
  [7, 1],
  [8, 1],
  [13, 1],
  [14, 1],
  [7, 2],
  [8, 2],
  [12, 2],
  [13, 2],
  [14, 2],
  [7, 3],
  [8, 3],
  [11, 3],
  [12, 3],
  [13, 3],
  [7, 4],
  [8, 4],
  [10, 4],
  [11, 4],
  [12, 4],
  [7, 5],
  [8, 5],
  [10, 5],
  [11, 5],
  [12, 5],
  [7, 6],
  [8, 6],
  [9, 6],
  [10, 6],
  [11, 6],
  [7, 7],
  [8, 7],
  [9, 7],
  [10, 7],
  [8, 8],
  [9, 8],
];

const BLADE_ANGLES = [0, 90, 180, 270] as const;

export interface FactoryPixelLogoProps {
  className?: string;
  variant?: "header" | "badge" | "hub" | "footer";
}

export function FactoryPixelLogo({
  className = "size-24",
  variant = "header",
}: FactoryPixelLogoProps) {
  return (
    <svg
      aria-hidden="true"
      className={`factory-pixel-logo factory-pixel-logo--${variant} ${className}`}
      data-factory-pixel-logo={variant}
      fill="none"
      height="100%"
      shapeRendering="crispEdges"
      viewBox="0 0 20 20"
      width="100%"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g className="factory-pixel-rotor">
        {BLADE_ANGLES.map((angle, bladeIdx) => (
          <g
            className={`factory-pixel-blade factory-pixel-blade--${bladeIdx}`}
            key={angle}
            transform={angle === 0 ? undefined : `rotate(${angle} 10 10)`}
          >
            {BLADE_0.map(([x, y]) => (
              <rect
                fill="currentColor"
                height="1"
                key={`${x}-${y}`}
                width="1"
                x={x}
                y={y}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
