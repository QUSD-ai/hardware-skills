/**
 * M5Stick NANDA Adaptor
 *
 * TypeScript adaptor for M5StickC Plus 2 devices.
 * Exposes the device as a NANDA-compliant A2A agent.
 *
 * @example
 * ```typescript
 * import { createM5StickAgent } from 'nanda-ts/adapters/m5stick';
 *
 * const agent = createM5StickAgent({
 *   m5stickUrl: 'http://192.168.0.146',
 *   port: 8000,
 * });
 *
 * await agent.start();
 * ```
 */

// Main factory function
export { createM5StickAgent, getM5StickSkills } from './agent';

// Client for direct device access
export { M5StickClient } from './client';

// Command router
export { M5StickRouter } from './router';

// Types
export type {
  M5StickAgentConfig,
  M5StickClientConfig,
  SensorData,
  BatteryData,
  ButtonData,
  WifiNetwork,
  WifiScanResult,
  DisplayResult,
  ToneResult,
} from './types';
