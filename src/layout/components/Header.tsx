import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoginModal from '../../features/login/components/LoginModal';
import { useAuth } from '../../hooks/useAuth';

const Header = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="flex h-20 w-full items-center justify-between px-8 py-2 md:px-20">
      <Link to="/" className="w-fit">
        <img
          src="/asset/header/newLogo.svg"
          alt="로고 이미지"
          className="h-13"
        />
      </Link>
      {!isLoggedIn ? (
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.focus();
            setIsLoginOpen(true);
          }}
          className="flex cursor-pointer items-center gap-1 rounded-md bg-[#8BE34A] px-3 py-1.5 text-sm font-semibold text-[#2C3037] transition-colors duration-100 hover:bg-[#77db30]"
        >
          <img
            src="/asset/header/loginIcon.svg"
            alt="로그인 이미지"
            width={21}
            height={21}
            className="h-8"
          />
          로그인
        </button>
      ) : (
        <button
          //   onClick={handleLogout}
          onClick={() => navigate('/mypage')}
          className="flex cursor-pointer items-center gap-1 rounded-md bg-[#8BE34A] px-3 py-1.5 text-sm font-semibold text-[#2C3037] transition-colors duration-100 hover:bg-[#77db30]"
        >
          <img
            src="/asset/mypage/user.svg"
            alt="마이페이지 이미지"
            width={21}
            height={21}
            className="h-8"
          />
          마이페이지
        </button>
      )}

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </header>
  );
};

export default Header;
