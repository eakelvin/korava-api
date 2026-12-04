export type Admin = {
  id: number;
  email: string;
  password_hash: string;
  created_at: string;
};

export type AdminPublic = {
  id: number;
  email: string;
};

export type JwtPayload = {
  adminId: number;
  email: string;
};
