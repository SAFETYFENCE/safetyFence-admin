import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/common';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    number: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(formData.number, formData.password);

      if (result.success) {
        // Login successful, redirect based on role
        if (result.isAdmin) {
          console.log('🔑 관리자 로그인 - Admin 페이지로 이동');
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        // Login failed - show modal
        setError(result.error || '로그인에 실패했습니다.');
        setShowErrorModal(true);
      }
    } catch (err) {
      setError('로그인 중 오류가 발생했습니다.');
      setShowErrorModal(true);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="w-full max-w-md px-4">
        <Card className="shadow-xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">SafetyFence</h1>
            <p className="text-gray-600">Admin Dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="전화번호"
              type="text"
              name="number"
              value={formData.number}
              onChange={handleChange}
              placeholder="01012345678"
              required
              disabled={loading}
              autoComplete="username"
              inputMode="numeric"
            />

            <Input
              label="비밀번호"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="비밀번호를 입력하세요"
              required
              disabled={loading}
              autoComplete="current-password"
              inputMode="text"
              lang="en"
            />

            <Button
              type="submit"
              fullWidth
              disabled={loading}
              className="mt-6"
            >
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>보호자 계정으로 로그인하세요</p>
          </div>

          <div className="mt-4 text-center flex justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/privacy-policy')}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              개인정보처리방침
            </button>
            <span className="text-gray-300">|</span>
            <button
              type="button"
              onClick={() => navigate('/account-deletion')}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              계정삭제
            </button>
          </div>
        </Card>
      </div>

      {/* Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">로그인 실패</h3>
              <p className="text-sm text-gray-600 mb-6">{error}</p>
              <button
                onClick={() => {
                  setShowErrorModal(false);
                  setError('');
                }}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
