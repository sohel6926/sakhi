import { Alert, Platform, type AlertButton } from "react-native";

/**
 * Cross-platform alert helper.
 * On native (iOS/Android), delegates to Alert.alert.
 * On web, Alert.alert is a no-op, so we fall back to window.confirm / window.alert.
 */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== "web") {
    Alert.alert(title, message, buttons);
    return;
  }

  const text = message ? `${title}\n\n${message}` : title;
  const action = buttons?.find((b) => b.style !== "cancel" && b.onPress);

  if (action && buttons && buttons.length > 1) {
    if (globalThis.confirm?.(text)) {
      action.onPress?.();
    } else {
      buttons.find((b) => b.style === "cancel")?.onPress?.();
    }
    return;
  }

  globalThis.alert?.(text);
  action?.onPress?.();
}
