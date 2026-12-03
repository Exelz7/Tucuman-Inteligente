import React from "react";
import { CircleAlert, Construction, Lightbulb, TreeDeciduous, Trash2 } from "lucide-react-native";
import { colors } from "@/constants/theme";
import type { ReportCategory } from "@/types/report";

const icons = {
  pothole: CircleAlert,
  trash: Trash2,
  lighting: Lightbulb,
  traffic_signal: Construction,
  fallen_tree: TreeDeciduous,
};

const iconColors = {
  pothole: colors.orange,
  trash: colors.green,
  lighting: colors.blue,
  traffic_signal: colors.red,
  fallen_tree: colors.green,
};

export function ReportCategoryIcon({
  category,
  size = 20,
}: {
  category: ReportCategory;
  size?: number;
}) {
  const Icon = icons[category];
  return <Icon size={size} color={iconColors[category]} strokeWidth={2.2} />;
}
