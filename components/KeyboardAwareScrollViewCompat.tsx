import { Platform, ScrollView, type ScrollViewProps } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

type Props = ScrollViewProps & { bottomOffset?: number };

/** Native keyboard tracking, with the existing browser preview kept scrollable. */
export function KeyboardAwareScrollViewCompat({ bottomOffset = 24, ...props }: Props) {
  if (Platform.OS === "web") return <ScrollView {...props} />;
  return <KeyboardAwareScrollView {...props} bottomOffset={bottomOffset} />;
}
