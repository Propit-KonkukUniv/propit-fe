import { userSignupApi } from '@shared/apis/user/userApi';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { FormEvent } from 'react';

import { getApiErrorMessage } from '@shared/utils/getApiErrorMessage';
import logo from '@assets/logoWhite.png';

// 서버의 비밀번호 규칙과 같다
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)[!-~]{8,64}$/;
const NICKNAME_MAX_LENGTH = 20;

export default function Signup() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!nickname.trim()) {
      setErrorMessage('닉네임을 입력해 주세요.');
      return;
    }

    if (!PASSWORD_PATTERN.test(password)) {
      setErrorMessage('비밀번호는 영문과 숫자를 포함해 8~64자로 입력해 주세요.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await userSignupApi({ email, nickname: nickname.trim(), password });
      alert('회원가입 완료!');
      navigate('/login');
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, '가입하지 못했어요. 잠시 후 다시 시도해 주세요.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-gradient-to-br from-[#764BA2] via-[#667EEA] to-[#667EEA] px-6 py-16 text-white">
      <div className="flex w-full flex-1 items-center justify-center">
        <div className="mx-auto w-full max-w-[380px]">
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <div className="flex justify-center">
                <img src={logo} alt="Propit 로고" className="h-10 w-auto" />
              </div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.5, ease: 'easeOut' }}
                className="mt-3 text-center text-sm text-white/90"
              >
                현명한 투자의 시작
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.6, ease: 'easeOut' }}
                className="mt-10"
              >
                <form onSubmit={handleSignup} className="space-y-4">
                  <input
                    type="email"
                    placeholder="이메일"
                    className="mx-auto block w-full max-w-[320px] rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/70 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-white/60"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />

                  <input
                    type="text"
                    placeholder="닉네임"
                    className="mx-auto block w-full max-w-[320px] rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/70 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-white/60"
                    value={nickname}
                    maxLength={NICKNAME_MAX_LENGTH}
                    onChange={(e) => setNickname(e.target.value)}
                    required
                  />

                  <input
                    type="password"
                    placeholder="비밀번호 (영문+숫자 8자 이상)"
                    autoComplete="new-password"
                    className="mx-auto block w-full max-w-[320px] rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/70 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-white/60"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  {errorMessage && (
                    <p
                      role="alert"
                      className="mx-auto max-w-[320px] rounded-lg bg-black/20 px-4 py-3 text-center text-sm"
                    >
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mx-auto block w-full max-w-[320px] rounded-2xl border border-white/30 bg-white/10 py-3 text-lg font-bold backdrop-blur-md transition hover:bg-white/20 disabled:opacity-60"
                  >
                    {isSubmitting ? '가입 중...' : '회원가입'}
                  </button>
                </form>

                <p className="mt-5 text-center text-sm">
                  이미 계정이 있으신가요?{' '}
                  <Link to="/login" className="font-bold text-white">
                    로그인
                  </Link>
                </p>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
