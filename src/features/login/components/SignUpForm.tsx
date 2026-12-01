import { useState } from 'react';
import { requestSignUp } from '../api/loginApi';
import { toast } from 'react-toastify';
import { useAuth } from '../../../hooks/useAuth';

interface SignUpFormData {
  studentId: string;
  name: string;
  nickname: string;
}

interface SignUpFormProps {
  onClose: () => void;
}

const SignUpForm = ({ onClose }: SignUpFormProps) => {
  const { startSession } = useAuth();
  const [errorMessage, setErrorMessage] = useState('');
  const [signUpForm, setSignUpForm] = useState<SignUpFormData>(() => {
    const savedStudentId = localStorage.getItem('studentId') || '';
    const savedName = localStorage.getItem('name') || '';

    return {
      studentId: savedStudentId,
      name: savedName,
      nickname: '',
    };
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSignUpForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpForm.nickname) {
      setErrorMessage('닉네임을 입력해주세요.');
      return;
    }

    setErrorMessage('');
    try {
      const data = await requestSignUp(signUpForm);
      startSession(data.data);
      localStorage.removeItem('signUpToken');
      localStorage.removeItem('name');
      localStorage.removeItem('studentId');

      toast.success('회원가입에 성공하였습니다.');
      onClose();
    } catch (error) {
      console.error('회원가입 실패: ', error);
      setErrorMessage('회원가입에 실패했습니다.');
    }
  };

  return (
    <form className="flex flex-col" onSubmit={handleSubmit}>
      <label htmlFor="studentId" className="mb-1 font-semibold">
        학번
      </label>
      <input
        type="text"
        id="studentId"
        name="studentId"
        value={signUpForm.studentId}
        readOnly
        className="mb-3 rounded-lg border-2 border-gray-300 bg-gray-200 p-2 text-sm text-gray-700 focus:ring-0 focus:outline-none"
      />
      <label htmlFor="name" className="mb-1 font-semibold">
        이름
      </label>
      <input
        type="text"
        id="name"
        name="name"
        value={signUpForm.name}
        readOnly
        className="mb-3 rounded-lg border-2 border-gray-300 bg-gray-200 p-2 text-sm text-gray-700 focus:ring-0 focus:outline-none"
      />
      <label htmlFor="nickname" className="mb-1 font-semibold">
        닉네임
      </label>

      <input
        type="text"
        id="nickname"
        name="nickname"
        value={signUpForm.nickname}
        onChange={handleChange}
        autoFocus
        placeholder="닉네임"
        className="mb-1 rounded-lg border-2 border-black p-2 text-sm transition-all duration-100 focus:border-[#8BE34A] focus:ring-2 focus:ring-[#8BE34A] focus:outline-none"
      />
      <span className="mb-4 indent-2 text-[10px] text-[#73bd3e]">
        한글로 된 닉네임을 적어주세요.
      </span>
      {errorMessage && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
      <button
        type="submit"
        className="cursor-pointer rounded-md bg-[#8BE34A] p-2 font-semibold text-white hover:bg-[#77db30]"
      >
        회원가입
      </button>
    </form>
  );
};

export default SignUpForm;
