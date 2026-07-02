import { SensorData, SensorValue, ChartDataPoint, TimeRange } from "./types";
import { API_CONFIG } from "./config";
import { format } from "date-fns";

export class SensorDataService {
  private static instance: SensorDataService;
  private mockDataStore: SensorData[] = [];
  private lastDataPointTime: number = 0;
  private baselineValues = {
    co: 25, // baseline CO value
    vibration: 0.3, // baseline vibration probability
  };

  static getInstance(): SensorDataService {
    if (!SensorDataService.instance) {
      SensorDataService.instance = new SensorDataService();
    }
    return SensorDataService.instance;
  }

  async fetchSensorData(timeRange: TimeRange = "5m"): Promise<SensorData[]> {
    try {
      const minutes = this.getMinutesFromTimeRange(timeRange);
      const endTime = Date.now();
      const startTime = minutes > 0 ? endTime - minutes * 60 * 1000 : null;

      const url = `${API_CONFIG.BASE_URL}${API_CONFIG.DATA_ENDPOINT}?start=${startTime}&end=${endTime}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: SensorData[] = await response.json();
      return data;
    } catch (error) {
      console.error("Failed to fetch sensor data:", error);
      // Return mock data for development
      return this.generateMockData(timeRange);
    }
  }

  async fetchCuratedData(dataset: string): Promise<SensorData[]> {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.CURATED_ENDPOINT}?dataset=${encodeURIComponent(dataset)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  private getMinutesFromTimeRange(timeRange: TimeRange): number {
    const timeRangeMap: Record<TimeRange, number> = {
      "1m": 1,
      "3m": 3,
      "5m": 5,
      "10m": 10,
      "15m": 15,
      "30m": 30,
      "1h": 60,
      "2h": 120,
      "6h": 360,
      "12h": 720,
      "24h": 1440,
      all: 0,
    };
    return timeRangeMap[timeRange];
  }

  // Mock data generator for development/testing with sliding window
  private generateMockData(timeRange: TimeRange): SensorData[] {
    const minutes = this.getMinutesFromTimeRange(timeRange);
    const requiredDataPoints = minutes * 60; // 1 data point per second
    const now = Date.now();

    // Initialize mock data store if empty
    if (this.mockDataStore.length === 0) {
      this.initializeMockDataStore(requiredDataPoints, now);
      this.lastDataPointTime = now;
      return this.mockDataStore;
    }

    // Add new data points for the time elapsed since last fetch
    const timeSinceLastUpdate = now - this.lastDataPointTime;
    const newDataPointsNeeded = Math.floor(timeSinceLastUpdate / 1000); // 1 data point per second

    if (newDataPointsNeeded > 0) {
      // Add new data points
      for (let i = 1; i <= newDataPointsNeeded; i++) {
        const timestamp = this.lastDataPointTime + i * 1000;
        const newDataPoint = this.generateSingleDataPoint(timestamp);
        this.mockDataStore.push(newDataPoint);
      }

      // Remove old data points to maintain the required window size
      while (this.mockDataStore.length > requiredDataPoints) {
        this.mockDataStore.shift();
      }

      this.lastDataPointTime = now;
    }

    // Return data points within the requested time range
    const startTime = now - minutes * 60 * 1000;
    return this.mockDataStore.filter((point) => point.timestamp >= startTime);
  }

  // Initialize the mock data store with historical data
  private initializeMockDataStore(dataPoints: number, endTime: number): void {
    this.mockDataStore = [];

    for (let i = 0; i < dataPoints; i++) {
      const timestamp = endTime - (dataPoints - i) * 1000;
      const dataPoint = this.generateSingleDataPoint(timestamp);
      this.mockDataStore.push(dataPoint);
    }
  }

  // Generate a single data point for real-time simulation
  private generateSingleDataPoint(timestamp: number): SensorData {
    const coDataType = Math.random();
    const vibrationDataType = Math.random();

    // Use trending values with some continuity from baseline
    const time = timestamp / 1000;
    const actualCO =
      this.baselineValues.co + Math.sin(time / 100) * 10 + Math.random() * 5;
    const actualVibration =
      Math.random() < this.baselineValues.vibration ? 1 : 0;

    let coData: SensorValue;
    let vibrationData: SensorValue;

    // CO data type distribution
    if (coDataType < 0.05) {
      // 5% - Simulation: both actual and imputed present
      coData = {
        actual: actualCO,
        imputed: actualCO + Math.random() * 2 - 1,
      };
    } else if (coDataType < 0.08) {
      // 3% - No simulation: only imputed present
      coData = {
        actual: null,
        imputed: actualCO + Math.random() * 2 - 1,
      };
    } else if (coDataType < 0.1) {
      // 2% - Complete data absence: both null
      coData = {
        actual: null,
        imputed: null,
      };
    } else {
      // 90% - Normal: only actual present
      coData = {
        actual: actualCO,
        imputed: null,
      };
    }

    // Vibration data type distribution
    if (vibrationDataType < 0.03) {
      // 3% - Simulation: both actual and imputed present
      vibrationData = {
        actual: actualVibration,
        imputed: Math.random() < 0.5 ? 1 : 0,
      };
    } else if (vibrationDataType < 0.05) {
      // 2% - No simulation: only imputed present
      vibrationData = {
        actual: null,
        imputed: Math.random() < 0.5 ? 1 : 0,
      };
    } else if (vibrationDataType < 0.07) {
      // 2% - Complete data absence: both null
      vibrationData = {
        actual: null,
        imputed: null,
      };
    } else {
      // 93% - Normal: only actual present
      vibrationData = {
        actual: actualVibration,
        imputed: null,
      };
    }

    return {
      id: `sensor-${timestamp}-${Date.now()}`,
      timestamp,
      co: coData,
      vibration: vibrationData,
    };
  }

  transformToChartData(sensorData: SensorData[]): ChartDataPoint[] {
    return sensorData.map((data) => {
      // Apply business logic:
      // - If only actual is present: no visual indicator needed
      // - If both actual and imputed are present: simulation (show visual indicator)
      // - If only imputed is present: no simulation but still show visual indicator
      // - If both are null: complete data absence (show gap indicator)

      const coHasImputed = data.co.imputed !== null;
      const vibrationHasImputed = data.vibration.imputed !== null;
      const coIsSimulation =
        data.co.actual !== null && data.co.imputed !== null;
      const vibrationIsSimulation =
        data.vibration.actual !== null && data.vibration.imputed !== null;
      const coIsCompletelyMissing =
        data.co.actual === null && data.co.imputed === null;
      const vibrationIsCompletelyMissing =
        data.vibration.actual === null && data.vibration.imputed === null;

      return {
        timestamp: data.timestamp,
        time: format(new Date(data.timestamp), "HH:mm:ss"),
        co_actual: data.co.actual,
        co_imputed: data.co.imputed,
        co_missing: coHasImputed || coIsCompletelyMissing, // Show indicator when imputed data exists OR completely missing
        co_simulation: coIsSimulation, // Track if it's simulation or not
        co_completely_missing: coIsCompletelyMissing, // Track complete data absence
        vibration_actual: data.vibration.actual,
        vibration_imputed: data.vibration.imputed,
        vibration_missing: vibrationHasImputed || vibrationIsCompletelyMissing, // Show indicator when imputed data exists OR completely missing
        vibration_simulation: vibrationIsSimulation, // Track if it's simulation or not
        vibration_completely_missing: vibrationIsCompletelyMissing, // Track complete data absence
      };
    });
  }
}
