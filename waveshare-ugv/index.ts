/**
 * Waveshare UGV NANDA Adapter
 * 
 * TypeScript adapter for Waveshare UGV robots:
 * - WAVE ROVER
 * - UGV Rover
 * - UGV Beast
 * - RaspRover
 * - UGV01 / UGV02
 * 
 * Exposes the robot as a NANDA-compliant A2A agent.
 * 
 * @example
 * ```typescript
 * import { createUGVAgent } from '@qusd/hardware-skills/waveshare';
 * 
 * const agent = createUGVAgent({
 *   ugvUrl: 'http://192.168.1.100:5000',
 *   port: 3010,
 * });
 * 
 * await agent.start();
 * ```
 */

export interface UGVConfig {
  ugvUrl: string;      // URL of the UGV Flask server
  port?: number;       // A2A server port (default: 3010)
  name?: string;       // Agent name
}

export interface MotorCommand {
  leftSpeed: number;   // -100 to 100
  rightSpeed: number;  // -100 to 100
}

export interface PanTiltCommand {
  pan: number;         // -90 to 90 degrees
  tilt: number;        // -90 to 90 degrees
}

export interface SensorData {
  battery: number;
  distance: number[];  // Ultrasonic distances
  imu: {
    accel: [number, number, number];
    gyro: [number, number, number];
  };
}

export class UGVClient {
  private baseUrl: string;

  constructor(config: UGVConfig) {
    this.baseUrl = config.ugvUrl.replace(/\/$/, '');
  }

  async move(cmd: MotorCommand): Promise<void> {
    await fetch(`${this.baseUrl}/api/motor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        left: cmd.leftSpeed,
        right: cmd.rightSpeed,
      }),
    });
  }

  async stop(): Promise<void> {
    await this.move({ leftSpeed: 0, rightSpeed: 0 });
  }

  async setPanTilt(cmd: PanTiltCommand): Promise<void> {
    await fetch(`${this.baseUrl}/api/pantilt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cmd),
    });
  }

  async getSensors(): Promise<SensorData> {
    const response = await fetch(`${this.baseUrl}/api/sensors`);
    return response.json();
  }

  async captureImage(): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/api/capture`);
    return response.blob();
  }

  async getVideoStream(): Promise<string> {
    return `${this.baseUrl}/video_feed`;
  }
}

export function getUGVSkills() {
  return [
    {
      name: 'move_robot',
      description: 'Move the UGV robot with motor speeds (-100 to 100)',
      inputSchema: {
        type: 'object',
        properties: {
          leftSpeed: { type: 'number', minimum: -100, maximum: 100 },
          rightSpeed: { type: 'number', minimum: -100, maximum: 100 },
        },
        required: ['leftSpeed', 'rightSpeed'],
      },
    },
    {
      name: 'stop_robot',
      description: 'Stop the robot immediately',
    },
    {
      name: 'set_camera',
      description: 'Set pan-tilt camera position',
      inputSchema: {
        type: 'object',
        properties: {
          pan: { type: 'number', minimum: -90, maximum: 90 },
          tilt: { type: 'number', minimum: -90, maximum: 90 },
        },
        required: ['pan', 'tilt'],
      },
    },
    {
      name: 'get_sensors',
      description: 'Get sensor data (battery, distance, IMU)',
    },
    {
      name: 'capture_image',
      description: 'Capture an image from the camera',
    },
  ];
}

export async function createUGVAgent(config: UGVConfig) {
  const client = new UGVClient(config);
  
  // This would integrate with the A2A server
  // For now, return the client
  console.log(`🤖 UGV Agent ready at ${config.ugvUrl}`);
  console.log(`   Skills: ${getUGVSkills().map(s => s.name).join(', ')}`);
  
  return {
    client,
    skills: getUGVSkills(),
  };
}
