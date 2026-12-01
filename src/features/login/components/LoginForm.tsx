import { useState } from 'react';
import { requestLogin } from '../api/loginApi';
import { toast } from 'react-toastify';
import { useAuth } from '../../../hooks/useAuth';

interface LoginFormProps {
  setIsNewUser: React.Dispatch<React.SetStateAction<boolean>>;
  onClose: () => void;
}

const LoginForm = ({ setIsNewUser, onClose }: LoginFormProps) => {
  const { startSession } = useAuth();
  const [loginForm, setLoginForm] = useState({
    sejongPortalId: '',
    sejongPortalPw: '',
  });
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [hasLoginError, setHasLoginError] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setHasLoginError(false);

    try {
      const data = await requestLogin(loginForm);
      if (data.data.newUser) {
        localStorage.setItem('signUpToken', data.data.signUpToken);
        localStorage.setItem('name', data.data.userInfo.name);
        localStorage.setItem('studentId', data.data.userInfo.studentId);
        setIsNewUser(true);
        return;
      }
      startSession(data.data.accessToken);

      toast.success('로그인 성공');
      onClose();
    } catch (error) {
      console.error('로그인 실패: ', error);
      setHasLoginError(true);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <form className="flex flex-col" onSubmit={handleSubmit}>
      <span className="] text-[12px]">
        로그인 시 대양휴머니티칼리지를 통해 학번만 받아옵니다.
      </span>
      <span className="mb-4 text-[12px]">
        사용자의 세종대학교 포털 비밀번호는 절대 저장되지않습니다.
      </span>
      <label htmlFor="sejongPortalId" className="mb-2 font-semibold">
        학번
      </label>
      <input
        type="text"
        id="sejongPortalId"
        name="sejongPortalId"
        value={loginForm.sejongPortalId}
        onChange={handleChange}
        placeholder="학번 (ex. 12345678)"
        className="mb-4 rounded-lg border-2 border-black p-2 text-sm transition-all duration-100 focus:border-[#8BE34A] focus:ring-2 focus:ring-[#8BE34A] focus:outline-none"
      />
      <label htmlFor="sejongPortalPw" className="mb-2 font-semibold">
        비밀번호
      </label>
      <input
        type="password"
        id="sejongPortalPw"
        name="sejongPortalPw"
        value={loginForm.sejongPortalPw}
        onChange={handleChange}
        placeholder="비밀번호"
        className="mb-0.5 rounded-lg border-2 border-black p-2 text-sm transition-all duration-100 focus:border-[#8BE34A] focus:ring-2 focus:ring-[#8BE34A] focus:outline-none"
      />
      <span className="mb-4 indent-2 text-[10px] text-[#73bd3e]">
        학사정보시스템 비밀번호를 사용해주세요.
      </span>
      {hasLoginError && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          로그인에 실패했습니다.
        </p>
      )}
      <button
        type="submit"
        disabled={isLoggingIn}
        className="cursor-pointer rounded-md bg-[#8BE34A] p-2 font-semibold text-white hover:bg-[#77db30]"
      >
        로그인
      </button>
    </form>
  );
};

export default LoginForm;
