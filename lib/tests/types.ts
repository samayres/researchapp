import type { ComponentType } from "react";

export type TestSummary = {
  score: string;
  band?: string;
  lines: string[];
};

export type TestComponentProps<C = Record<string, unknown>, R = unknown> = {
  config: C;
  client: { id: string; name: string } | null;
  onComplete: (result: R) => void;
  onCancel: () => void;
};

export type TestModule<C = any, R = any> = {
  id: string;
  title: string;
  icon: string;
  shortDesc: string;
  tags?: string[];
  estMinutes?: number;
  defaultConfig: C;
  Component: ComponentType<TestComponentProps<C, R>>;
  summarize: (result: R, config: C) => TestSummary;
};
