import { useAuth } from '../../hooks/useAuth';
import { useState } from 'react';
import { toast } from 'react-toastify';
import LoginModal from '../../features/login/components/LoginModal';
import { useFavoritePlace } from '../../features/myPage/hooks/useFavoritePlace';

interface FavoriteButtonProps {
  placeId: number;
  className?: string;
}

const FavoriteButton = ({ placeId, className }: FavoriteButtonProps) => {
  const { isLoggedIn } = useAuth();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { isFavorite, isPending, toggleFavorite } = useFavoritePlace(placeId);

  const handleFavoriteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoggedIn) {
      toggleFavorite();
    } else {
      toast.error('장소를 저장하려면 로그인해주세요');
      e.currentTarget.focus();
      setIsLoginOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="장소 저장"
        aria-pressed={isFavorite}
        aria-busy={isPending}
        disabled={isPending}
        onClick={handleFavoriteClick}
        className={`rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:cursor-wait disabled:opacity-60 ${className ?? ''}`}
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

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
};

export default FavoriteButton;
