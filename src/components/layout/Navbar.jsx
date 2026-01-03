import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../common';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo / Title */}
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold text-blue-600">SafetyFence</h1>
            {/* 관리자 전용 네비게이션 버튼 */}
            {user?.isAdmin && (
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  대시보드
                </button>
                <button
                  onClick={() => navigate('/admin')}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  ⚙️ 시스템 관리
                </button>
              </div>
            )}
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center space-x-4">
            {user && (
              <>
                <div className="text-sm">
                  <p className="text-gray-700 font-medium">{user.name}</p>
                  <p className="text-gray-500 text-xs">{user.number}</p>
                </div>
                <Button variant="outline" size="small" onClick={handleLogout}>
                  로그아웃
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
