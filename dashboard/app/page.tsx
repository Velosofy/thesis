'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { SensorChart } from '@/components/sensor-chart';
import { SensorDataService } from '@/lib/sensor-service';
import { ChartDataPoint, TimeRange, TimeRangeOption, CURATED_DATASETS } from '@/lib/types';
import { format } from 'date-fns';
import { Activity, Zap, Clock, Info, ShieldCheck, ShieldAlert, TriangleAlert, Settings } from 'lucide-react';
import Link from 'next/link';
import { API_CONFIG } from '@/lib/config';

const CO_THRESHOLDS_DEFAULT = { SAFE: 35, WARNING: 87 };

function loadThresholds() {
  if (typeof window === 'undefined') return CO_THRESHOLDS_DEFAULT;
  try {
    const stored = localStorage.getItem('co-thresholds');
    if (stored) return JSON.parse(stored) as typeof CO_THRESHOLDS_DEFAULT;
  } catch { /* ignore */ }
  return CO_THRESHOLDS_DEFAULT;
}

const TIME_RANGES: TimeRangeOption[] = [
  { value: '1m', label: '1 minute', minutes: 1 },
  { value: '3m', label: '3 minutes', minutes: 3 },
  { value: '5m', label: '5 minutes', minutes: 5 },
  { value: '10m', label: '10 minutes', minutes: 10 },
  { value: '15m', label: '15 minutes', minutes: 15 },
  { value: '30m', label: '30 minutes', minutes: 30 },
  { value: '1h', label: '1 hour', minutes: 60 },
  { value: 'all', label: 'All time', minutes: null },
];

export default function Dashboard() {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>('5m');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [curatedDataset, setCuratedDataset] = useState<string | null>(null);
  const [coThresholds, setCoThresholds] = useState(loadThresholds);
  const [thresholdModalOpen, setThresholdModalOpen] = useState(false);
  const [editSafe, setEditSafe] = useState('');
  const [editWarning, setEditWarning] = useState('');

  const sensorService = SensorDataService.getInstance();

  const fetchData = useCallback(async () => {
    if (isPaused || curatedDataset) return;

    setIsLoading(true);
    try {
      const sensorData = await sensorService.fetchSensorData(timeRange);
      const transformedData = sensorService.transformToChartData(sensorData);
      setChartData(transformedData);
      setLastUpdate(new Date());
      setIsConnected(true);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [timeRange, isPaused, curatedDataset, sensorService]);

  // Fetch curated (static) dataset when selection changes
  useEffect(() => {
    if (!curatedDataset) return;
    let cancelled = false;
    const fetchCurated = async () => {
      setIsLoading(true);
      try {
        const sensorData = await sensorService.fetchCuratedData(curatedDataset);
        if (cancelled) return;
        const transformedData = sensorService.transformToChartData(sensorData);
        setChartData(transformedData);
        setLastUpdate(new Date());
        setIsConnected(true);
      } catch (error) {
        if (cancelled) return;
        console.error('Failed to fetch curated data:', error);
        setIsConnected(false);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    fetchCurated();
    return () => { cancelled = true; };
  }, [curatedDataset, sensorService]);

  // Initial data fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Set up real-time polling 
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(fetchData, API_CONFIG.POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData, isPaused]);

  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value as TimeRange);
  };

  const handleCuratedDatasetChange = (value: string) => {
    setCuratedDataset(value === 'live' ? null : value);
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const openThresholdModal = () => {
    setEditSafe(String(coThresholds.SAFE));
    setEditWarning(String(coThresholds.WARNING));
    setThresholdModalOpen(true);
  };

  const saveThresholds = () => {
    const safe = Number(editSafe);
    const warning = Number(editWarning);
    if (isNaN(safe) || isNaN(warning) || safe < 0 || warning <= safe) return;
    const updated = { SAFE: safe, WARNING: warning };
    setCoThresholds(updated);
    localStorage.setItem('co-thresholds', JSON.stringify(updated));
    setThresholdModalOpen(false);
  };

  // Calculate statistics from current data
  const stats = {
    totalDataPoints: chartData.length,
    missingCOPoints: chartData.filter(d => d.co_missing).length,
    missingVibrationPoints: chartData.filter(d => d.vibration_missing).length,
    avgCO: chartData.length > 0
      ? chartData.reduce((sum, d) => sum + (d.co_actual ?? d.co_imputed ?? 0), 0) / chartData.length
      : 0,
    avgVibration: chartData.length > 0
      ? chartData.reduce((sum, d) => sum + (d.vibration_actual ?? d.vibration_imputed ?? 0), 0) / chartData.length
      : 0,
  };

  const coHealth = (() => {
    if (chartData.length === 0) return null;
    if (stats.avgCO < coThresholds.SAFE)
      return { label: 'Safe', sublabel: `< ${coThresholds.SAFE} ppm`, Icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' };
    if (stats.avgCO < coThresholds.WARNING)
      return { label: 'Caution', sublabel: `${coThresholds.SAFE}–${coThresholds.WARNING} ppm`, Icon: TriangleAlert, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' };
    return { label: 'Dangerous', sublabel: `> ${coThresholds.WARNING} ppm`, Icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
  })();

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="h-8 w-8 text-blue-600" />
              Sensor Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Real-time monitoring of CO levels and vibration detection
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/about">
              <Button variant="outline" className="flex items-center gap-2">
                <Info className="h-4 w-4" />
                About
              </Button>
            </Link>

            <Select value={curatedDataset ?? 'live'} onValueChange={handleCuratedDatasetChange}>
              <SelectTrigger className="w-72">
                <SelectValue placeholder="Live Data" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="live">Live Data</SelectItem>
                {CURATED_DATASETS.map((ds) => (
                  <SelectItem key={ds.value} value={ds.value}>
                    {ds.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {!curatedDataset && (
              <Select value={timeRange} onValueChange={handleTimeRangeChange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_RANGES.map((range) => (
                    <SelectItem key={range.value} value={range.value}>
                      {range.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {!curatedDataset && (
              <Button
                variant={isPaused ? "default" : "secondary"}
                onClick={togglePause}
                className="flex items-center gap-2"
              >
                {isPaused ? "Resume" : "Pause"}
              </Button>
            )}
          </div>
        </div>

        {/* Status Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Clock className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Last Update</p>
                <p className="font-medium">
                  {lastUpdate ? format(lastUpdate, 'HH:mm:ss') : '--:--:--'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-600">Average Carbon Monoxide Level</p>
              <p className="text-2xl font-bold text-blue-600">{stats.avgCO.toFixed(1)} ppm</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-600">Average Vibration Level</p>
              <p className="text-2xl font-bold text-green-600">{stats.avgVibration.toFixed(1)}</p>
            </CardContent>
          </Card>

          <Card className={coHealth ? `border ${coHealth.border} ${coHealth.bg}` : ''}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">CO Health Status</p>
                <button
                  onClick={openThresholdModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  title="Configure CO thresholds"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
              {coHealth ? (
                <div className="flex items-center gap-2 mt-1">
                  <coHealth.Icon className={`h-6 w-6 ${coHealth.color}`} />
                  <div>
                    <p className={`text-xl font-bold leading-tight ${coHealth.color}`}>{coHealth.label}</p>
                    <p className="text-xs text-gray-500">{coHealth.sublabel}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 mt-1">No data</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Sensor Data Timeline
            </CardTitle>
            <CardDescription>
              Carbon monoxide levels (ppm) and vibration detection over time.
              Dashed lines indicate imputed data for missing measurements.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && chartData.length === 0 ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading sensor data...</p>
                </div>
              </div>
            ) : (
              <SensorChart data={chartData} height={500} safeThreshold={coThresholds.SAFE} warningThreshold={coThresholds.WARNING} />
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        {/* <div className="text-center text-sm text-gray-500 py-4">
          Dashboard updates every {API_CONFIG.POLL_INTERVAL / 1000} second{API_CONFIG.POLL_INTERVAL !== 1000 ? 's' : ''} • {isPaused ? 'Updates paused' : 'Real-time monitoring active'}
        </div> */}
      </div>

      {/* CO Threshold Settings Modal */}
      {thresholdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setThresholdModalOpen(false)}
          />
          <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-sm mx-4 z-10">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">CO Threshold Settings</h2>
            <p className="text-sm text-gray-500 mb-5">Set the ppm levels that define each health status zone.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Safe threshold (ppm)
                </label>
                <p className="text-xs text-gray-400 mb-2">Below this value is considered safe</p>
                <input
                  type="number"
                  value={editSafe}
                  onChange={(e) => setEditSafe(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Warning threshold (ppm)
                </label>
                <p className="text-xs text-gray-400 mb-2">Above this value is considered dangerous</p>
                <input
                  type="number"
                  value={editWarning}
                  onChange={(e) => setEditWarning(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                />
              </div>

              {editSafe && editWarning && Number(editWarning) <= Number(editSafe) && (
                <p className="text-xs text-red-500">Warning threshold must be greater than the safe threshold.</p>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setThresholdModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={saveThresholds}
                disabled={!editSafe || !editWarning || Number(editWarning) <= Number(editSafe)}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
