export interface WorkspaceSettings {
  id: number
  workspaceName: string
  currency: string
  timeZone: string
  updatedAt: string
}

export interface WorkspaceSettingsRequest {
  workspaceName: string
  timeZone: string
}
