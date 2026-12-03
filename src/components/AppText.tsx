import React from "react";
import { Text, type TextProps } from "react-native";
import { colors } from "@/constants/theme";

type AppTextProps = TextProps & {
  variant?: "body" | "title" | "heading" | "caption";
  muted?: boolean;
};

export function AppText({ style, variant = "body", muted = false, ...props }: AppTextProps) {
  const variantStyle = {
    body: { fontSize: 14, lineHeight: 21, fontWeight: "500" as const },
    title: { fontSize: 29, lineHeight: 35, fontWeight: "800" as const },
    heading: { fontSize: 19, lineHeight: 25, fontWeight: "700" as const },
    caption: { fontSize: 12, lineHeight: 17, fontWeight: "500" as const },
  }[variant];

  return (
    <Text
      {...props}
      style={[
        { color: muted ? colors.muted : colors.ink, ...variantStyle },
        style,
      ]}
    />
  );
}
