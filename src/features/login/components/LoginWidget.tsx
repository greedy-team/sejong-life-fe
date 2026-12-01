import { useState } from 'react';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';

interface LoginWidgetProps {
  titleId: string;
  onClose: () => void;
}

const LoginWidget = ({ titleId, onClose }: LoginWidgetProps) => {
  const [isNewUser, setIsNewUser] = useState(false);

  return (
    <>
      <h2 id={titleId} className="mb-4 text-2xl font-bold text-[#8BE34A]">
        {isNewUser ? '회원가입' : '로그인'}
      </h2>
      {isNewUser ? (
        <SignUpForm onClose={onClose} />
      ) : (
        <LoginForm setIsNewUser={setIsNewUser} onClose={onClose} />
      )}
    </>
  );
};

export default LoginWidget;
