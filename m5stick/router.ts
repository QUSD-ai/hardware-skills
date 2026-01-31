/**
 * M5Stick Command Router
 *
 * Parses natural language commands and routes them to appropriate
 * M5Stick client methods.
 */

import { M5StickClient } from './client';

/**
 * Routes natural language commands to M5Stick device endpoints
 */
export class M5StickRouter {
  private client: M5StickClient;

  constructor(client: M5StickClient) {
    this.client = client;
  }

  /**
   * Handle a natural language command and return formatted response
   */
  async handleCommand(text: string): Promise<string> {
    const lowerText = text.toLowerCase().trim();

    try {
      // Sensors: accelerometer, gyroscope, temperature
      if (this.matchesAny(lowerText, ['sensor', 'accelerometer', 'accel', 'gyro', 'temperature', 'temp', 'imu'])) {
        return await this.handleSensors();
      }

      // Battery status
      if (this.matchesAny(lowerText, ['battery', 'power', 'charge', 'charging', 'voltage'])) {
        return await this.handleBattery();
      }

      // Button status
      if (this.matchesAny(lowerText, ['button', 'buttons', 'btn'])) {
        return await this.handleButtons();
      }

      // WiFi scan
      if (this.matchesAny(lowerText, ['wifi', 'network', 'scan', 'ssid'])) {
        return await this.handleWifiScan();
      }

      // Display text
      if (this.matchesAny(lowerText, ['display', 'show', 'screen', 'lcd'])) {
        return await this.handleDisplay(text);
      }

      // Buzzer/tone
      if (this.matchesAny(lowerText, ['beep', 'tone', 'buzzer', 'sound', 'buzz'])) {
        return await this.handleBuzzer(text);
      }

      // General status
      if (this.matchesAny(lowerText, ['status', 'info', 'hello', 'hi', 'health'])) {
        return await this.handleStatus();
      }

      // Default: show help
      return this.getHelpMessage();

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return `Error communicating with M5Stick at ${this.client.getUrl()}: ${errorMessage}`;
    }
  }

  /**
   * Check if text contains any of the keywords
   */
  private matchesAny(text: string, keywords: string[]): boolean {
    return keywords.some(keyword => text.includes(keyword));
  }

  /**
   * Handle sensor reading command
   */
  private async handleSensors(): Promise<string> {
    const data = await this.client.getSensors();
    return `Sensors:
- Accelerometer: X=${data.accelerometer.x.toFixed(2)}, Y=${data.accelerometer.y.toFixed(2)}, Z=${data.accelerometer.z.toFixed(2)} g
- Gyroscope: X=${data.gyroscope.x.toFixed(1)}, Y=${data.gyroscope.y.toFixed(1)}, Z=${data.gyroscope.z.toFixed(1)} dps
- Temperature: ${data.temperature.toFixed(1)}C`;
  }

  /**
   * Handle battery status command
   */
  private async handleBattery(): Promise<string> {
    const data = await this.client.getBattery();
    const charging = data.isCharging ? 'Yes' : 'No';
    return `Battery: ${data.percent}% (${data.voltage.toFixed(2)}V) - Charging: ${charging}`;
  }

  /**
   * Handle button status command
   */
  private async handleButtons(): Promise<string> {
    const data = await this.client.getButtons();
    return `Buttons: A=${data.btnA ? 'pressed' : 'released'}, B=${data.btnB ? 'pressed' : 'released'}, PWR=${data.btnPwr ? 'pressed' : 'released'}`;
  }

  /**
   * Handle WiFi scan command
   */
  private async handleWifiScan(): Promise<string> {
    const data = await this.client.scanWifi();
    const networks = data.networks
      .slice(0, 5)
      .map(n => `  - ${n.ssid} (${n.rssi} dBm, ch${n.channel})`)
      .join('\n');
    return `WiFi Networks (${data.count} found):\n${networks}`;
  }

  /**
   * Handle display command - extract text to display
   */
  private async handleDisplay(originalText: string): Promise<string> {
    // Try to extract text after "display" or "show"
    const match = originalText.match(/(?:display|show|screen)\s+["']?(.+?)["']?\s*$/i);
    const textToDisplay = match ? match[1] : 'Hello!';

    const result = await this.client.displayText(textToDisplay);
    return `Displayed: "${result.displayed}"`;
  }

  /**
   * Handle buzzer command - parse frequency and duration
   */
  private async handleBuzzer(text: string): Promise<string> {
    // Parse frequency (e.g., "1000hz", "1000 hertz", "1000")
    const freqMatch = text.match(/(\d+)\s*(?:hz|hertz)?/i);
    const frequency = freqMatch ? parseInt(freqMatch[1]) : 1000;

    // Parse duration (e.g., "200ms", "200 milliseconds", "0.2s")
    const durMatch = text.match(/(\d+)\s*(?:ms|millisecond)/i);
    const duration = durMatch ? parseInt(durMatch[1]) : 200;

    const result = await this.client.playTone(frequency, duration);
    return `Played tone: ${result.frequency}Hz for ${result.duration}ms`;
  }

  /**
   * Handle general status command
   */
  private async handleStatus(): Promise<string> {
    const { sensors, battery } = await this.client.getStatus();
    const charging = battery.isCharging ? 'charging' : 'not charging';
    return `M5Stick Status:
- Temperature: ${sensors.temperature.toFixed(1)}C
- Battery: ${battery.percent}% (${battery.voltage.toFixed(2)}V, ${charging})
- Device online and responding at ${this.client.getUrl()}`;
  }

  /**
   * Return help message with available commands
   */
  private getHelpMessage(): string {
    return `M5StickC Plus 2 NANDA Agent

Available commands:
- "read sensors" - Get accelerometer, gyro, temperature
- "battery status" - Get battery level and charging status
- "button status" - Get button states
- "wifi scan" - Scan nearby networks
- "display [text]" - Show text on screen
- "beep" or "tone 1000hz 200ms" - Play buzzer tone
- "status" - Get device overview

Device: ${this.client.getUrl()}`;
  }
}
