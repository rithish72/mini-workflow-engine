
export const TASK_STATUSES = [
  "Todo",
  "In Progress",
  "Done",
] as const;

export const TASK_PRIORITIES = [
  "Low",
  "Medium",
  "High",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const WORKFLOW_TRANSITIONS: Record<
  TaskStatus,
  readonly TaskStatus[]
> = {
  Todo: ["In Progress"],
  "In Progress": ["Done"],
  Done: [],
};

export const isValidTransition = (
  currentStatus: TaskStatus,
  nextStatus: TaskStatus
): boolean => {
  return WORKFLOW_TRANSITIONS[currentStatus].includes(nextStatus);
};
