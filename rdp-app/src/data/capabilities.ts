import type { IconName } from "@/components/icons/icon-defs";

/** Layout of the commitments grid, in the order of messages › capabilities.items. */
export const principleLayout: Array<{ icon: IconName; wide?: boolean }> = [
  { icon: "stackSimple", wide: true },
  { icon: "sliders", wide: true },
  { icon: "lockKey" },
  { icon: "cubeFocus" },
  { icon: "chat" },
];
