/** Minimal shapes for Apollo `useQuery` / `useMutation` until codegen is added. */

export type GqlUser = {
  id: string;
  full_name: string;
  email: string | null;
  gender?: "MALE" | "FEMALE" | null;
  phone: string;
  role: string;
  is_verified: boolean;
};

export type MeQuery = { me: GqlUser | null };

export type LoginMutation = {
  login: {
    success: boolean;
    message: string;
    token: string | null;
    user: GqlUser | null;
  };
};

export type RegisterMutation = {
  register: {
    success: boolean;
    message: string;
    dev_code?: string | null;
    user: GqlUser | null;
  };
};

export type RequestVerificationOtpMutation = {
  requestVerificationOtp: {
    success: boolean;
    message: string;
    dev_code: string | null;
  };
};

export type VerifyOtpMutation = {
  verifyOtp: {
    success: boolean;
    message: string;
    user: GqlUser | null;
  };
};
