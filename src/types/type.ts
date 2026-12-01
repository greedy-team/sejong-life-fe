export interface LoginPayload {
  sejongPortalId: string;
  sejongPortalPw: string;
}

export interface LoginResponseProps {
  accessToken: string;
  signUpToken: string;
  userInfo: {
    studentId: string;
    name: string;
  };
  newUser: boolean;
}

export interface LoginResponse {
  message: string;
  data: LoginResponseProps;
}

export interface UserProfileResponseProps {
  name: string;
  nickname: string;
  studentId: string;
  department: string;
  favoriteCount: number;
  reviewCount: number;
}

export interface UserProfileResponse {
  message: string;
  data: UserProfileResponseProps;
}
