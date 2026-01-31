/**
 * M5StickC Plus 2 Data Types
 *
 * TypeScript interfaces for data returned by M5Stick REST API endpoints.
 */

/**
 * Accelerometer and gyroscope sensor data
 */
export interface SensorData {
  accelerometer: {
    x: number;
    y: number;
    z: number;
  };
  gyroscope: {
    x: number;
    y: number;
    z: number;
  };
  temperature: number;
  timestamp: number;
}

/**
 * Battery status data
 */
export interface BatteryData {
  voltage: number;
  percent: number;
  isCharging: boolean;
}

/**
 * Button states
 */
export interface ButtonData {
  btnA: boolean;
  btnB: boolean;
  btnPwr: boolean;
}

/**
 * WiFi network info
 */
export interface WifiNetwork {
  ssid: string;
  rssi: number;
  channel: number;
}

/**
 * WiFi scan result
 */
export interface WifiScanResult {
  count: number;
  networks: WifiNetwork[];
}

/**
 * Display command result
 */
export interface DisplayResult {
  success: boolean;
  displayed: string;
}

/**
 * Buzzer/tone command result
 */
export interface ToneResult {
  success: boolean;
  frequency: number;
  duration: number;
}

/**
 * M5Stick client configuration
 */
export interface M5StickClientConfig {
  baseUrl: string;
  timeout?: number;
}

/**
 * M5Stick agent configuration
 */
export interface M5StickAgentConfig {
  /** URL of the M5Stick device (e.g., http://192.168.0.146) */
  m5stickUrl: string;
  /** Port to run the agent server on */
  port?: number;
  /** Custom agent name */
  name?: string;
  /** Registry URL for auto-registration */
  registryUrl?: string;
  /** Display incoming messages on LCD (default: true) */
  showMessages?: boolean;
}
