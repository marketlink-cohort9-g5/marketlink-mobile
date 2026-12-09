export interface AppAlertButton {
  text?: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
}

export interface AppAlertRequest {
  title: string;
  message?: string;
  buttons?: AppAlertButton[];
}

type AlertListener = (request: AppAlertRequest) => void;

let listener: AlertListener | null = null;
const pendingQueue: AppAlertRequest[] = [];

/**
 * Registers the root AppAlertHost listener and flushes any queued alerts.
 */
export function registerAlertListener(nextListener: AlertListener | null): void {
  listener = nextListener;
  if (listener && pendingQueue.length > 0) {
    const queued = pendingQueue.splice(0, pendingQueue.length);
    queued.forEach((item) => listener?.(item));
  }
}

/**
 * Displays a branded MarketLink card popup instead of native OS or browser Alert dialogs.
 */
export const AppAlert = {
  alert(title: string, message?: string, buttons?: AppAlertButton[]): void {
    const request: AppAlertRequest = { title, message, buttons };
    if (listener) {
      listener(request);
    } else {
      pendingQueue.push(request);
    }
  },
};
