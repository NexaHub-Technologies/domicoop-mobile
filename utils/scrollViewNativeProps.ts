import type { ScrollViewInstance } from "react-native";

/**
 * Pushes props straight to the native ScrollView, skipping a React re-render.
 * Used to lock scrolling the instant a signature stroke begins.
 *
 * Fabric host elements still implement `setNativeProps` at runtime, but since
 * React Native 0.88 it is no longer part of the public `ScrollViewInstance`
 * type — hence the narrow cast. Callers also set the `scrollEnabled` prop via
 * state, so this stays a best-effort fast path.
 */
export function setScrollViewNativeProps(
  instance: ScrollViewInstance | null,
  props: { scrollEnabled?: boolean },
): void {
  (
    instance as unknown as {
      setNativeProps?: (props: Record<string, unknown>) => void;
    } | null
  )?.setNativeProps?.(props);
}
