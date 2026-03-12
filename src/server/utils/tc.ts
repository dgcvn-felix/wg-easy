import { exec } from './cmd';
import type { ClientType } from '#db/repositories/client/types';

export class TrafficControl {
  private static interfaceName = 'wg0';

  static async setupInterface() {
    try {
      await exec(`tc qdisc add dev ${this.interfaceName} root handle 1: htb default 999`);
      await exec(`tc class add dev ${this.interfaceName} parent 1: classid 1:999 htb rate 1000mbit`);
    } catch (error) {
      console.warn('Failed to setup TC interface (might already exist):', error);
    }
  }

  static async applyClientLimit(client: ClientType) {
    if (!client.downloadLimit && !client.uploadLimit) return;

    const classId = `1:${client.id}`;

    try {
      if (client.downloadLimit) {
        await exec(`tc class add dev ${this.interfaceName} parent 1: classid ${classId} htb rate ${client.downloadLimit}kbit`);
        await exec(`tc filter add dev ${this.interfaceName} parent 1: protocol ip u32 match ip dst ${client.ipv4Address}/32 flowid ${classId}`);
      }

      if (client.uploadLimit) {
        const uploadClassId = `1:${client.id + 1000}`;
        await exec(`tc class add dev ${this.interfaceName} parent 1: classid ${uploadClassId} htb rate ${client.uploadLimit}kbit`);
        await exec(`tc filter add dev ${this.interfaceName} parent 1: protocol ip u32 match ip src ${client.ipv4Address}/32 flowid ${uploadClassId}`);
      }
    } catch (error) {
      console.error('Failed to apply TC limits for client:', client.id, error);
    }
  }

  static async removeClientLimit(clientId: number) {
    try {
      await exec(`tc class del dev ${this.interfaceName} classid 1:${clientId} 2>/dev/null || true`);
      await exec(`tc class del dev ${this.interfaceName} classid 1:${clientId + 1000} 2>/dev/null || true`);
      await exec(`tc filter del dev ${this.interfaceName} parent 1: 2>/dev/null || true`);
    } catch (error) {
      console.warn('Failed to remove TC limits for client:', clientId, error);
    }
  }

  static async clearInterface() {
    try {
      await exec(`tc qdisc del dev ${this.interfaceName} root 2>/dev/null || true`);
    } catch (error) {
      console.warn('Failed to clear TC interface:', error);
    }
  }

  static async applyAllClientLimits(clients: ClientType[]) {
    await this.clearInterface();
    await this.setupInterface();

    for (const client of clients) {
      if (client.enabled) {
        await this.applyClientLimit(client);
      }
    }
  }
}