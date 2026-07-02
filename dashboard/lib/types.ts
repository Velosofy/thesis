export interface SensorValue {
  actual: number | null;
  imputed: number | null;
}

export interface SensorData {
  id: string;
  timestamp: number;
  co: SensorValue;
  vibration: SensorValue;
}

export interface ChartDataPoint {
  timestamp: number;
  time: string; // formatted time for display
  co_actual: number | null;
  co_imputed: number | null;
  co_missing: boolean;
  co_simulation?: boolean; // true if both actual and imputed present
  co_completely_missing?: boolean; // true if both actual and imputed are null
  vibration_actual: number | null;
  vibration_imputed: number | null;
  vibration_missing: boolean;
  vibration_simulation?: boolean; // true if both actual and imputed present
  vibration_completely_missing?: boolean; // true if both actual and imputed are null
  // Additional properties for chart display
  co_display?: number;
  vibration_display?: number;
  co_imputed_display?: number | null;
  vibration_imputed_display?: number | null;
  // New properties for continuous chart with imputed indicators
  co_main?: number;
  vibration_main?: number;
  co_imputed_indicator?: number | null;
  vibration_imputed_indicator?: number | null;
}

export type TimeRange =
  | "1m"
  | "3m"
  | "5m"
  | "10m"
  | "15m"
  | "30m"
  | "1h"
  | "2h"
  | "6h"
  | "12h"
  | "24h"
  | "all";

export interface TimeRangeOption {
  value: TimeRange;
  label: string;
  minutes: number | null;
}

export interface CuratedDataset {
  value: string;
  label: string;
}

export const CURATED_DATASETS: CuratedDataset[] = [
  // Training Datasets
  {
    value: "esp_data_30_training",
    label: "Training - 30 Meter",
  },
  {
    value: "esp_data_50_training",
    label: "Training - 50 Meter",
  },
  {
    value: "esp_data_100_training",
    label: "Training - 100 Meter",
  },

  // Testing Datasets (General)
  {
    value: "esp_data_30_testing",
    label: "Testing - 30 Meter (General)",
  },
  {
    value: "esp_data_50_testing",
    label: "Testing - 50 Meter (General)",
  },
  {
    value: "esp_data_100_testing",
    label: "Testing - 100 Meter (General)",
  },

  // 30 Meter - Testing with Missing Data Scenarios
  {
    value: "esp_data_30_testing_10_start",
    label: "Testing - 30m, 10% Missing (Start)",
  },
  {
    value: "esp_data_30_testing_10_middle",
    label: "Testing - 30m, 10% Missing (Middle)",
  },
  {
    value: "esp_data_30_testing_10_end",
    label: "Testing - 30m, 10% Missing (End)",
  },
  {
    value: "esp_data_30_testing_30_start",
    label: "Testing - 30m, 30% Missing (Start)",
  },
  {
    value: "esp_data_30_testing_30_middle",
    label: "Testing - 30m, 30% Missing (Middle)",
  },
  {
    value: "esp_data_30_testing_30_end",
    label: "Testing - 30m, 30% Missing (End)",
  },
  {
    value: "esp_data_30_testing_50_start",
    label: "Testing - 30m, 50% Missing (Start)",
  },
  {
    value: "esp_data_30_testing_50_middle",
    label: "Testing - 30m, 50% Missing (Middle)",
  },
  {
    value: "esp_data_30_testing_50_end",
    label: "Testing - 30m, 50% Missing (End)",
  },

  // 50 Meter - Testing with Missing Data Scenarios
  {
    value: "esp_data_50_testing_10_start",
    label: "Testing - 50m, 10% Missing (Start)",
  },
  {
    value: "esp_data_50_testing_10_middle",
    label: "Testing - 50m, 10% Missing (Middle)",
  },
  {
    value: "esp_data_50_testing_10_end",
    label: "Testing - 50m, 10% Missing (End)",
  },
  {
    value: "esp_data_50_testing_30_start",
    label: "Testing - 50m, 30% Missing (Start)",
  },
  {
    value: "esp_data_50_testing_30_middle",
    label: "Testing - 50m, 30% Missing (Middle)",
  },
  {
    value: "esp_data_50_testing_30_end",
    label: "Testing - 50m, 30% Missing (End)",
  },
  {
    value: "esp_data_50_testing_50_start",
    label: "Testing - 50m, 50% Missing (Start)",
  },
  {
    value: "esp_data_50_testing_50_middle",
    label: "Testing - 50m, 50% Missing (Middle)",
  },
  {
    value: "esp_data_50_testing_50_end",
    label: "Testing - 50m, 50% Missing (End)",
  },

  // 100 Meter - Testing with Missing Data Scenarios
  {
    value: "esp_data_100_testing_10_start",
    label: "Testing - 100m, 10% Missing (Start)",
  },
  {
    value: "esp_data_100_testing_10_middle",
    label: "Testing - 100m, 10% Missing (Middle)",
  },
  {
    value: "esp_data_100_testing_10_end",
    label: "Testing - 100m, 10% Missing (End)",
  },
  {
    value: "esp_data_100_testing_30_start",
    label: "Testing - 100m, 30% Missing (Start)",
  },
  {
    value: "esp_data_100_testing_30_middle",
    label: "Testing - 100m, 30% Missing (Middle)",
  },
  {
    value: "esp_data_100_testing_30_end",
    label: "Testing - 100m, 30% Missing (End)",
  },
  {
    value: "esp_data_100_testing_50_start",
    label: "Testing - 100m, 50% Missing (Start)",
  },
  {
    value: "esp_data_100_testing_50_middle",
    label: "Testing - 100m, 50% Missing (Middle)",
  },
  {
    value: "esp_data_100_testing_50_end",
    label: "Testing - 100m, 50% Missing (End)",
  },
];
