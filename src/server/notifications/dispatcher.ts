import { NotificationChannel } from "@/lib/types";
import { NotificationProvider, NotificationDispatchParams, NotificationDispatchResult } from "./provider";
import { whatsappNotificationProvider } from "./whatsapp-provider";

export class NotificationDispatcher {
  private providers: Map<NotificationChannel, NotificationProvider> = new Map();

  constructor() {
    this.providers.set("whatsapp", whatsappNotificationProvider);
  }

  registerProvider(channel: NotificationChannel, provider: NotificationProvider) {
    this.providers.set(channel, provider);
  }

  async dispatch(
    channel: NotificationChannel,
    params: NotificationDispatchParams
  ): Promise<NotificationDispatchResult> {
    const provider = this.providers.get(channel);
    if (!provider) {
      return {
        ok: false,
        error: `Unsupported notification channel: ${channel}`,
      };
    }
    return await provider.send(params);
  }
}

export const notificationDispatcher = new NotificationDispatcher();
