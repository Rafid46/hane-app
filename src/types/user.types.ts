export interface UserData {
  data: {
    id: string;
    email_addresses: { email_address: string }[];
    first_name?: string;
    last_name?: string;
    image_url?: string;
  };
}

export interface AuthTokensResponse {
  accessToken?: string;
  refreshToken?: string;
  success?: boolean;
}

export interface RefreshTokenResponse {
  success: boolean;
  accessToken?: string;
}

export interface AppUser {
  id: string;
  imageUrl?: string;
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  primaryEmailAddress?: string;
}
