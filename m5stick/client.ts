/**
 * M5StickC Plus 2 HTTP Client
 *
 * HTTP client for communicating with M5Stick REST API endpoints.
 */

import type {
  M5StickClientConfig,
  SensorData,
  BatteryData,
  ButtonData,
  WifiScanResult,
  DisplayResult,
  ToneResult,
} from './types';

/**
 * HTTP client for M5Stick device
 */
export class M5StickClient {
  private baseUrl: string;
  private timeout: number;

  constructor(config: M5StickClientConfig) {
    // Remove trailing slash if present
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.timeout = config.timeout ?? 5000;
  }

  /**
   * Make an HTTP request to the device
   */
  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Get sensor readings (accelerometer, gyroscope, temperature)
   */
  async getSensors(): Promise<SensorData> {
    return this.request<SensorData>('/api/sensors');
  }

  /**
   * Get battery status
   */
  async getBattery(): Promise<BatteryData> {
    return this.request<BatteryData>('/api/battery');
  }

  /**
   * Get button states
   */
  async getButtons(): Promise<ButtonData> {
    return this.request<ButtonData>('/api/buttons');
  }

  /**
   * Scan for WiFi networks
   */
  async scanWifi(): Promise<WifiScanResult> {
    // WiFi scan takes longer
    const originalTimeout = this.timeout;
    this.timeout = 15000;
    try {
      return await this.request<WifiScanResult>('/api/wifi/scan');
    } finally {
      this.timeout = originalTimeout;
    }
  }

  /**
   * Display text on the LCD screen
   */
  async displayText(text: string): Promise<DisplayResult> {
    const encodedText = encodeURIComponent(text);
    return this.request<DisplayResult>(`/api/display?text=${encodedText}`);
  }

  /**
   * Play a tone on the buzzer
   */
  async playTone(frequency: number = 1000, duration: number = 200): Promise<ToneResult> {
    return this.request<ToneResult>(`/api/buzzer?freq=${frequency}&duration=${duration}`);
  }

  /**
   * Get combined status (sensors + battery)
   */
  async getStatus(): Promise<{ sensors: SensorData; battery: BatteryData }> {
    const [sensors, battery] = await Promise.all([
      this.getSensors(),
      this.getBattery(),
    ]);
    return { sensors, battery };
  }

  /**
   * Check if the device is reachable
   */
  async ping(): Promise<boolean> {
    try {
      await this.getBattery();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get the device URL
   */
  getUrl(): string {
    return this.baseUrl;
  }
}
