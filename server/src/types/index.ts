export type Role = "user" | "admin";

export interface UserPayload {
  id: string | number;
  role: Role;
}
