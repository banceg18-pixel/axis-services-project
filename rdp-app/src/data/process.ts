export type ProcessStepLayout = {
  number: string;
  /** Padding around the step video, per breakpoint (phone / tablet / desktop). */
  imagePadding: { base: string; md: string; lg: string };
};

const padding = { base: "24px", md: "40px", lg: "48px" };

/** In the order of messages › process.steps; video public/videos/process-<n>. */
export const processSteps: ProcessStepLayout[] = [
  { number: "01", imagePadding: padding },
  { number: "02", imagePadding: padding },
  { number: "03", imagePadding: padding },
  { number: "04", imagePadding: padding },
];
