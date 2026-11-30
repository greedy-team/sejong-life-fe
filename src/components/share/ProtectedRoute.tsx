import { Fragment, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const navigate = useNavigate();
  const { session } = useAuth();

  useEffect(() => {
    if (!session) {
      toast.error('로그인이 필요한 서비스입니다.', {
        toastId: 'auth-required',
      });
      navigate('/', { replace: true });
    }
  }, [session, navigate]);

  return session ? <Fragment key={session.cacheId}>{children}</Fragment> : null;
};

export default ProtectedRoute;
