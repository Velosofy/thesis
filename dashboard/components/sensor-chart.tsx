'use client';

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { ChartDataPoint } from '@/lib/types';
import { format } from 'date-fns';

function ThresholdLabel({ viewBox, value, color }: {
  viewBox?: { x: number; y: number };
  value?: string;
  color?: string;
}) {
  if (!viewBox || !value) return null;
  return (
    <text
      x={viewBox.x - 8}
      y={viewBox.y}
      fill={color}
      fontSize={11}
      textAnchor="end"
      dominantBaseline="middle"
      fontWeight={500}
    >
      {value}
    </text>
  );
}

interface SensorChartProps {
  data: ChartDataPoint[];
  height?: number;
  safeThreshold?: number;
  warningThreshold?: number;
}

export function SensorChart({ data, height = 400, safeThreshold, warningThreshold }: SensorChartProps) {
  // Prepare data for dual-axis chart
  const chartData = useMemo(() => {
    return data.map(point => ({
      ...point,
      // Main line: handle different data states
      co_main: point.co_completely_missing
        ? null // Create gap in line when completely missing
        : point.co_missing
          ? (point.co_imputed ?? null) // Use imputed when available
          : (point.co_actual ?? null), // Use actual when available
      vibration_main: point.vibration_completely_missing
        ? null // Create gap in line when completely missing
        : point.vibration_missing
          ? (point.vibration_imputed ?? null) // Use imputed when available
          : (point.vibration_actual ?? null), // Use actual when available
      // Indicator dots: show for imputed data or completely missing data
      co_imputed_indicator: point.co_missing && !point.co_completely_missing
        ? (point.co_imputed ?? null)
        : null,
      vibration_imputed_indicator: point.vibration_missing && !point.vibration_completely_missing
        ? (point.vibration_imputed ?? null)
        : null,
      // Gap indicators: show different marker for completely missing data
      co_gap_indicator: point.co_completely_missing ? 0 : null, // Use 0 as placeholder for gap marker
      vibration_gap_indicator: point.vibration_completely_missing ? 0.5 : null, // Use 0.5 as placeholder for gap marker
    }));
  }, [data]);

  const formatTooltipTime = (value: unknown): string => {
    if (typeof value === 'number') {
      return format(new Date(value), 'MMM dd, HH:mm:ss');
    }
    return String(value || '');
  };

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload?: ChartDataPoint }> }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0]?.payload;

      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
          <p className="text-gray-400 text-xs mb-0.5">{dataPoint?.timestamp}</p>
          <p className="font-medium mb-2">{formatTooltipTime(dataPoint?.timestamp)}</p>

          {/* CO Data */}
          <div className="mb-2">
            <p className="font-medium text-blue-600">Carbon Monoxide (ppm)</p>
            {dataPoint?.co_completely_missing ? (
              // Both actual and imputed are null
              <p className="text-red-600">
                <span className="font-medium">No Data Available</span>
                <span className="text-xs ml-1">(Sensor offline or data not yet imputed)</span>
              </p>
            ) : dataPoint?.co_simulation ? (
              // Show both actual and imputed when it's a simulation
              <div className="space-y-1">
                <p className="text-blue-600">
                  <span className="font-medium">Actual:</span> {dataPoint?.co_actual?.toFixed(2)}
                </p>
                <p className="text-orange-600">
                  <span className="font-medium">Imputed:</span> {dataPoint?.co_imputed?.toFixed(2)}
                  <span className="text-xs ml-1">(Simulation)</span>
                </p>
              </div>
            ) : dataPoint?.co_missing ? (
              // Only imputed present (no simulation)
              <p className="text-orange-600">
                <span className="font-medium">Imputed:</span> {dataPoint?.co_main?.toFixed(2)}
                <span className="text-xs ml-1">(No simulation)</span>
              </p>
            ) : (
              // Only actual present
              <p className="text-blue-600">
                <span className="font-medium">Actual:</span> {dataPoint?.co_main?.toFixed(2)}
              </p>
            )}
          </div>

          {/* Vibration Data */}
          <div>
            <p className="font-medium text-green-600">Vibration Level</p>
            {dataPoint?.vibration_completely_missing ? (
              // Both actual and imputed are null
              <p className="text-red-600">
                <span className="font-medium">No Data Available</span>
                <span className="text-xs ml-1">(Sensor offline or data not yet imputed)</span>
              </p>
            ) : dataPoint?.vibration_simulation ? (
              // Show both actual and imputed when it's a simulation
              <div className="space-y-1">
                <p className="text-green-600">
                  <span className="font-medium">Actual:</span> {dataPoint?.vibration_actual?.toFixed(2)}
                </p>
                <p className="text-red-600">
                  <span className="font-medium">Imputed:</span> {dataPoint?.vibration_imputed?.toFixed(2)}
                  <span className="text-xs ml-1">(Simulation)</span>
                </p>
              </div>
            ) : dataPoint?.vibration_missing ? (
              // Only imputed present (no simulation)
              <p className="text-red-600">
                <span className="font-medium">Imputed:</span> {dataPoint?.vibration_main?.toFixed(2)}
                <span className="text-xs ml-1">(No simulation)</span>
              </p>
            ) : (
              // Only actual present
              <p className="text-green-600">
                <span className="font-medium">Actual:</span> {dataPoint?.vibration_main?.toFixed(2)}
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 60, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />

          {/* Primary X-axis for time */}
          <XAxis
            dataKey="timestamp"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(value) => format(new Date(value), 'HH:mm')}
            angle={-45}
            textAnchor="end"
            height={60}
            stroke="#666"
          />

          {/* Single Y-axis for numeric values */}
          <YAxis
            label={{ value: 'Sensor Values', angle: -90, position: 'insideLeft' }}
            stroke="#666"
          />

          <Tooltip content={<CustomTooltip />} />

          {/* CO Main Line - continuous line using actual or imputed values */}
          <Line
            type="monotone"
            dataKey="co_main"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            name="CO Level"
            connectNulls={false}
            isAnimationActive={false}
          />

          {/* CO Imputed Indicators - dots only where data is imputed */}
          <Line
            type="monotone"
            dataKey="co_imputed_indicator"
            stroke="transparent"
            strokeWidth={0}
            dot={{
              fill: '#f97316',
              stroke: '#f97316',
              strokeWidth: 2,
              r: 4,
              fillOpacity: 0.8
            }}
            name="CO (Imputed Points)"
            connectNulls={false}
            isAnimationActive={false}
          />

          {/* CO Gap Indicators - Red dots for completely missing data */}
          <Line
            type="monotone"
            dataKey="co_gap_indicator"
            stroke="transparent"
            strokeWidth={0}
            dot={{
              fill: '#ef4444',
              stroke: '#ef4444',
              strokeWidth: 3,
              r: 6,
              fillOpacity: 1
            }}
            name="CO (Missing Data)"
            connectNulls={false}
            isAnimationActive={false}
          />

          {/* Vibration Main Line - continuous line using actual or imputed values */}
          <Line
            type="monotone"
            dataKey="vibration_main"
            stroke="#16a34a"
            strokeWidth={2}
            dot={false}
            name="Vibration Level"
            connectNulls={false}
            isAnimationActive={false}
          />

          {/* Vibration Imputed Indicators - dots only where data is imputed */}
          <Line
            type="monotone"
            dataKey="vibration_imputed_indicator"
            stroke="transparent"
            strokeWidth={0}
            dot={{
              fill: '#dc2626',
              stroke: '#dc2626',
              strokeWidth: 2,
              r: 4,
              fillOpacity: 0.8
            }}
            name="Vibration (Imputed Points)"
            connectNulls={false}
            isAnimationActive={false}
          />

          {/* Vibration Gap Indicators - Red dots for completely missing data */}
          <Line
            type="monotone"
            dataKey="vibration_gap_indicator"
            stroke="transparent"
            strokeWidth={0}
            dot={{
              fill: '#ef4444',
              stroke: '#ef4444',
              strokeWidth: 3,
              r: 6,
              fillOpacity: 1
            }}
            name="Vibration (Missing Data)"
            connectNulls={false}
            isAnimationActive={false}
          />

          {/* CO threshold reference lines */}
          {safeThreshold !== undefined && (
            <ReferenceLine
              y={safeThreshold}
              yAxisId={0}
              stroke="#16a34a"
              strokeWidth={1.5}
              strokeDasharray="6 3"
              label={<ThresholdLabel value={`Safe: ${safeThreshold} ppm`} color="#16a34a" />}
            />
          )}
          {warningThreshold !== undefined && (
            <ReferenceLine
              y={warningThreshold}
              yAxisId={0}
              stroke="#dc2626"
              strokeWidth={1.5}
              strokeDasharray="6 3"
              label={<ThresholdLabel value={`Danger: ${warningThreshold} ppm`} color="#dc2626" />}
            />
          )}
        </LineChart>
      </ResponsiveContainer>

      {/* Custom legend */}
      <div className="mt-5 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm px-4">

        {/* CO group */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Carbon Monoxide</p>
          <div className="flex items-center gap-2">
            <svg width="28" height="10" aria-hidden="true"><line x1="0" y1="5" x2="28" y2="5" stroke="#2563eb" strokeWidth="2.5" /></svg>
            <span className="text-gray-700">Actual reading</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="28" height="10" aria-hidden="true"><circle cx="14" cy="5" r="4" fill="#f97316" /></svg>
            <span className="text-gray-700">Imputed (estimated) value</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="28" height="10" aria-hidden="true"><circle cx="14" cy="5" r="5" fill="#ef4444" /></svg>
            <span className="text-gray-700">No data — gap in readings</span>
          </div>
        </div>

        <div className="hidden sm:block w-px bg-gray-200 self-stretch" />

        {/* Vibration group */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Vibration</p>
          <div className="flex items-center gap-2">
            <svg width="28" height="10" aria-hidden="true"><line x1="0" y1="5" x2="28" y2="5" stroke="#16a34a" strokeWidth="2.5" /></svg>
            <span className="text-gray-700">Actual reading</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="28" height="10" aria-hidden="true"><circle cx="14" cy="5" r="4" fill="#dc2626" /></svg>
            <span className="text-gray-700">Imputed (estimated) value</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="28" height="10" aria-hidden="true"><circle cx="14" cy="5" r="5" fill="#ef4444" /></svg>
            <span className="text-gray-700">No data — gap in readings</span>
          </div>
        </div>

        {(safeThreshold !== undefined || warningThreshold !== undefined) && (
          <div className="hidden sm:block w-px bg-gray-200 self-stretch" />
        )}

        {/* Threshold group */}
        {(safeThreshold !== undefined || warningThreshold !== undefined) && (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">CO Thresholds</p>
            {safeThreshold !== undefined && (
              <div className="flex items-center gap-2">
                <svg width="28" height="10" aria-hidden="true">
                  <line x1="0" y1="5" x2="28" y2="5" stroke="#16a34a" strokeWidth="2" strokeDasharray="6 3" />
                </svg>
                <span className="text-gray-700">Safe limit — {safeThreshold} ppm</span>
              </div>
            )}
            {warningThreshold !== undefined && (
              <div className="flex items-center gap-2">
                <svg width="28" height="10" aria-hidden="true">
                  <line x1="0" y1="5" x2="28" y2="5" stroke="#dc2626" strokeWidth="2" strokeDasharray="6 3" />
                </svg>
                <span className="text-gray-700">Danger limit — {warningThreshold} ppm</span>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}