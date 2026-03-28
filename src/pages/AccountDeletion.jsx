import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AccountDeletion = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: 안내, 2: 입력, 3: 완료
  const [formData, setFormData] = useState({
    number: '',
    password: ''
  });
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleDeleteRequest = () => {
    if (!formData.number || !formData.password) {
      setError('전화번호와 비밀번호를 모두 입력해주세요');
      return;
    }
    if (!agreed) {
      setError('계정 삭제에 동의해주세요');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    setError('');

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

      // 1. 먼저 로그인해서 API Key 받기
      const loginResponse = await axios.post(`${API_URL}/user/signIn`, {
        number: formData.number,
        password: formData.password
      });

      if (!loginResponse.data.apiKey) {
        throw new Error('로그인에 실패했습니다');
      }

      const apiKey = loginResponse.data.apiKey;

      // 2. API Key와 비밀번호로 계정 삭제 (이중 검증)
      await axios.delete(`${API_URL}/api/user/delete-account`, {
        headers: {
          'X-API-KEY': apiKey
        },
        data: {
          password: formData.password
        }
      });

      setShowConfirmModal(false);
      setStep(3); // 완료 화면으로
    } catch (err) {
      console.error('계정 삭제 오류:', err);
      if (err.response?.status === 401) {
        setError('전화번호 또는 비밀번호가 올바르지 않습니다');
      } else {
        setError(err.response?.data?.message || '계정 삭제 중 오류가 발생했습니다');
      }
      setShowConfirmModal(false);
    } finally {
      setLoading(false);
    }
  };

  // 1단계: 안내 페이지
  if (step === 1) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
          <div className="mb-8">
            <button
              onClick={() => navigate(-1)}
              className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              뒤로가기
            </button>
            <h1 className="text-3xl font-bold text-gray-900 text-center">계정 삭제</h1>
            <p className="text-center text-gray-600 mt-2">SafetyFence</p>
          </div>

          <div className="space-y-6">
            {/* 경고 */}
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r">
              <div className="flex items-start">
                <svg className="w-6 h-6 text-red-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <h3 className="font-bold text-red-800 mb-2">⚠️ 계정 삭제 시 주의사항</h3>
                  <p className="text-red-700">
                    계정 삭제 시 모든 데이터가 <span className="font-bold">즉시 영구 삭제</span>되며 복구할 수 없습니다.
                  </p>
                </div>
              </div>
            </div>

            {/* 삭제되는 데이터 */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-bold text-gray-900 mb-4">삭제되는 데이터</h2>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700"><strong>계정 정보:</strong> 전화번호, 이름, 생년월일</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700"><strong>위치 정보:</strong> 실시간 위치, 모든 위치 이력</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700"><strong>지오펜스:</strong> 안전 구역, 일시 구역 설정</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700"><strong>일정 정보:</strong> 등록된 모든 일정</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700"><strong>복약 정보:</strong> 약 목록, 복용 기록</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700"><strong>보호자 연결:</strong> 보호자/피보호자 연결 정보</span>
                </li>
              </ul>
            </div>

            {/* 삭제 후 영향 */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <h2 className="text-xl font-bold text-gray-900 mb-4">삭제 후 영향</h2>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="text-gray-700">삭제된 계정으로는 다시 로그인할 수 없습니다</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="text-gray-700">같은 전화번호로 즉시 재가입이 가능합니다</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="text-gray-700">재가입 시 이전 데이터는 복구되지 않습니다</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="text-gray-700">모든 보호자/피보호자 연결이 해제됩니다</span>
                </li>
              </ul>
            </div>

            {/* 버튼 */}
            <div className="flex gap-4">
              <button
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                취소
              </button>
              <button
                onClick={() => setStep(2)}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                계정 삭제 진행
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2단계: 입력 및 삭제 실행
  if (step === 2) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
          <div className="mb-8">
            <button
              onClick={() => setStep(1)}
              className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              뒤로가기
            </button>
            <h1 className="text-2xl font-bold text-gray-900 text-center">본인 인증</h1>
            <p className="text-center text-gray-600 mt-2">계정 삭제를 위해 본인 인증이 필요합니다</p>
          </div>

          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleDeleteRequest(); }}>
            {/* 전화번호 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                전화번호
              </label>
              <input
                type="text"
                name="number"
                value={formData.number}
                onChange={handleChange}
                placeholder="01012345678"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
                autoComplete="username"
                inputMode="numeric"
              />
            </div>

            {/* 비밀번호 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="비밀번호를 입력하세요"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            {/* 동의 체크박스 */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <label className="flex items-start cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 mr-3 w-4 h-4"
                  disabled={loading}
                />
                <span className="text-sm text-gray-700">
                  위 내용을 모두 확인했으며, 모든 데이터가 영구 삭제되는 것에 동의합니다.
                </span>
              </label>
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* 버튼 */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? '처리 중...' : '계정 삭제'}
            </button>
          </form>

          <p className="mt-4 text-xs text-center text-gray-500">
            문의: <a href="mailto:chungjongin@gmail.com" className="text-blue-600 hover:underline">chungjongin@gmail.com</a>
          </p>
        </div>

        {/* 확인 모달 */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 p-6">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">정말 삭제하시겠습니까?</h3>
                <p className="text-sm text-gray-600 mb-6">
                  이 작업은 되돌릴 수 없습니다.<br/>
                  모든 데이터가 영구적으로 삭제됩니다.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:bg-gray-100"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleDeleteConfirm}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-red-400"
                  >
                    {loading ? '삭제 중...' : '삭제'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3단계: 완료
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
          <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">계정 삭제 완료</h2>
        <p className="text-gray-600 mb-8">
          계정이 성공적으로 삭제되었습니다.<br/>
          그동안 SafetyFence를 이용해 주셔서 감사합니다.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          로그인 페이지로
        </button>
      </div>
    </div>
  );
};

export default AccountDeletion;