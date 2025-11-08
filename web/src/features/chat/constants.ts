export const WORKSPACES = [
  { id: "work", label: "工作" },
  { id: "learning", label: "学习" },
  { id: "personal", label: "个人" }
] as const;

export type WorkspaceId = (typeof WORKSPACES)[number]["id"];

const WORKSPACE_LABEL_MAP = new Map(WORKSPACES.map((workspace) => [workspace.id, workspace.label]));

export function getWorkspaceLabel(id: WorkspaceId): string {
  return WORKSPACE_LABEL_MAP.get(id) ?? "工作区";
}
