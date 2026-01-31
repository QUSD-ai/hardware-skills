/**
 * M5Stick NANDA Agent Factory
 *
 * Creates an AgentServer configured for M5StickC Plus 2 devices.
 */

import { AgentServer } from '../../server/AgentServer';
import { extractText } from '../../types/protocol';
import type { Skill } from '../../types/agent';
import type { M5StickAgentConfig } from './types';
import { M5StickClient } from './client';
import { M5StickRouter } from './router';

/**
 * M5Stick skill definitions
 */
const M5_STICK_SKILLS: Skill[] = [
  {
    id: 'sensors/read',
    name: 'Read Sensors',
    description: 'Read accelerometer, gyroscope, and temperature from the device',
    tags: ['sensors', 'iot', 'hardware'],
    inputModes: ['text'],
    outputModes: ['text'],
  },
  {
    id: 'battery/status',
    name: 'Battery Status',
    description: 'Get battery voltage, percentage, and charging status',
    tags: ['battery', 'power', 'iot'],
    inputModes: ['text'],
    outputModes: ['text'],
  },
  {
    id: 'display/show',
    name: 'Show on Display',
    description: 'Display text on the LCD screen',
    tags: ['display', 'lcd', 'output'],
    inputModes: ['text'],
    outputModes: ['text'],
  },
  {
    id: 'buzzer/tone',
    name: 'Play Tone',
    description: 'Play a tone on the buzzer (frequency in Hz, duration in ms)',
    tags: ['buzzer', 'audio', 'output'],
    inputModes: ['text'],
    outputModes: ['text'],
  },
  {
    id: 'button/status',
    name: 'Button Status',
    description: 'Get current button states (A, B, Power)',
    tags: ['buttons', 'input', 'iot'],
    inputModes: ['text'],
    outputModes: ['text'],
  },
  {
    id: 'wifi/scan',
    name: 'WiFi Scan',
    description: 'Scan for nearby WiFi networks',
    tags: ['wifi', 'network', 'scan'],
    inputModes: ['text'],
    outputModes: ['text'],
  },
];

/**
 * Create an M5Stick NANDA agent
 *
 * @param config - Agent configuration
 * @returns Configured AgentServer ready to start
 *
 * @example
 * ```typescript
 * const agent = createM5StickAgent({
 *   m5stickUrl: 'http://192.168.0.146',
 *   port: 8000,
 * });
 * await agent.start();
 * ```
 */
export function createM5StickAgent(config: M5StickAgentConfig): AgentServer {
  // Create HTTP client for device
  const client = new M5StickClient({
    baseUrl: config.m5stickUrl,
    timeout: 5000,
  });

  // Create command router
  const router = new M5StickRouter(client);

  // Create agent server
  const server = new AgentServer({
    name: config.name ?? 'm5stick-nanda',
    description: 'M5StickC Plus 2 IoT device with sensors, display, IR, and controls. TypeScript NANDA adaptor.',
    version: '1.0.0',
    port: config.port ?? 8000,
    skills: M5_STICK_SKILLS,
    provider: {
      organization: 'NANDA M5Stick Adaptor',
    },
  });

  // Wire up message handler
  server.onMessage(async (params, ctx) => {
    // Extract text from incoming message
    const text = extractText(params.message);

    console.log(`[M5Stick] Received: "${text}"`);

    // Display incoming message on LCD (unless it's a display command itself)
    const lowerText = text.toLowerCase();
    const isDisplayCommand = ['display', 'show', 'screen', 'lcd'].some(kw => lowerText.includes(kw));

    if (config.showMessages !== false && !isDisplayCommand) {
      // Show message on device (fire and forget, don't block on errors)
      console.log(`[M5Stick] Displaying on LCD: "${text.substring(0, 50)}..."`);
      client.displayText(text.substring(0, 100))
        .then(() => console.log(`[M5Stick] LCD updated`))
        .catch(err => console.log(`[M5Stick] Display error: ${err.message}`));
    }

    // Route command to device
    const response = await router.handleCommand(text);

    console.log(`[M5Stick] Response: "${response.substring(0, 50)}..."`);

    // Create task with response
    const task = ctx.createTask(
      {
        role: 'agent',
        parts: [{ type: 'text', text: response }],
      },
      params.contextId
    );

    // Mark as completed
    ctx.updateTaskState(task.id, 'COMPLETED');

    return {
      ...task,
      state: 'COMPLETED' as const,
    };
  });

  return server;
}

/**
 * Get the M5Stick skill definitions
 */
export function getM5StickSkills(): Skill[] {
  return [...M5_STICK_SKILLS];
}
