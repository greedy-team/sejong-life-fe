import { useAuth } from '../../hooks/useAuth';
import { useState } from 'react';
import { toast } from 'react-toastify';
import LoginModal from '../../features/login/components/LoginModal';
import LoginWidget from '../../features/login/components/LoginWidget';

interface FavoriteButtonProps {
  className?: string;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const FavoriteButton = ({
  className,
  isFavorite,
  onToggleFavorite,
}: FavoriteButtonProps) => {
  const { isLoggedIn } = useAuth();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const handleFavoriteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoggedIn) {
      onToggleFavorite(e);
    } else {
      toast.error('장소를 저장하려면 로그인해주세요');
      setIsLoginOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="장소 저장"
        aria-pressed={isFavorite}
        onClick={handleFavoriteClick}
        className={`rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 ${className ?? ''}`}
      >
        {!isFavorite && (
          <img
            src="/asset/place-item-card/bookmark.svg"
            alt=""
            className="h-7"
          />
        )}
        {isFavorite && (
          <img
            src="/asset/place-item-card/fillBookmark.svg"
            alt=""
            className="h-7"
          />
        )}
      </button>

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)}>
        <LoginWidget onClose={() => setIsLoginOpen(false)} />
      </LoginModal>
    </>
  );
};

export default FavoriteButton;
