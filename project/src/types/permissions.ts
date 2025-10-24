export type Permission = string

export interface PermissionCheck {
  anyOf?: Permission[]
  allOf?: Permission[]
}
