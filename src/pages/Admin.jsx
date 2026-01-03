import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import * as adminService from '../services/admin';

const Admin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('all');

  const handleLogout = () => {
    if (window.confirm('로그아웃 하시겠습니까?')) {
      logout();
      navigate('/login');
    }
  };

  // Tab configuration
  const tabs = [
    { id: 'users', label: '사용자 관리', icon: '👥' },
    { id: 'links', label: '연결 관리', icon: '🔗' },
    { id: 'statistics', label: '통계', icon: '📊' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-gray-900">🔧 시스템 관리자</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">{user?.name} ({user?.number})</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors"
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'users' && <UserManagement searchTerm={searchTerm} setSearchTerm={setSearchTerm} userTypeFilter={userTypeFilter} setUserTypeFilter={setUserTypeFilter} />}
        {activeTab === 'links' && <LinkManagement />}
        {activeTab === 'statistics' && <Statistics />}
      </div>
    </div>
  );
};

// User Management Component
const UserManagement = ({ searchTerm, setSearchTerm, userTypeFilter, setUserTypeFilter }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const queryClient = useQueryClient();

  // Fetch users from API
  const { data: users = [], isLoading, error } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: adminService.getAllUsers,
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: adminService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      setSelectedUser(null);
      alert('사용자가 삭제되었습니다');
    },
    onError: (error) => {
      alert('사용자 삭제 실패: ' + error.message);
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: adminService.resetPassword,
    onSuccess: (newPassword) => {
      alert(`새 비밀번호: ${newPassword}`);
    },
    onError: (error) => {
      alert('비밀번호 초기화 실패: ' + error.message);
    },
  });

  // Determine user type based on data
  const getUserType = (user) => {
    // 피보호자: geofenceCount, medicationCount 등이 있음
    // 보호자: linkedWardsCount가 있음
    if (user.linkedWardsCount > 0) return 'guardian';
    return 'elder';
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.includes(searchTerm) || user.number.includes(searchTerm);
    const type = getUserType(user);
    const matchesType = userTypeFilter === 'all' || type === userTypeFilter;
    return matchesSearch && matchesType;
  });

  if (isLoading) {
    return <div className="text-center py-8">로딩 중...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">데이터 로드 실패: {error.message}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <input
              type="text"
              placeholder="이름 또는 전화번호로 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={userTypeFilter}
            onChange={(e) => setUserTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">전체</option>
            <option value="elder">어르신</option>
            <option value="guardian">보호자</option>
          </select>
        </div>
      </div>

      {/* User List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이름</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">전화번호</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">유형</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">생년월일</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">정보</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">작업</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredUsers.map((user) => {
              const userType = getUserType(user);
              return (
                <tr key={user.number} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{user.number}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      userType === 'elder' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {userType === 'elder' ? '어르신' : '보호자'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.birth ? new Date(user.birth).toLocaleDateString('ko-KR') : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {userType === 'elder' ? (
                      <span>지오펜스: {user.geofenceCount}, 약: {user.medicationCount}</span>
                    ) : (
                      <span>피보호자: {user.linkedWardsCount}명</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => setSelectedUser(user)}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      상세
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`${user.name} 사용자를 삭제하시겠습니까?`)) {
                          deleteUserMutation.mutate(user.number);
                        }
                      }}
                      className="text-red-600 hover:text-red-900"
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">사용자 상세 정보</h2>
                <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">이름</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedUser.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">전화번호</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedUser.number}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">유형</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedUser.type === 'elder' ? '어르신' : '보호자'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">가입일</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedUser.createdAt}</p>
                  </div>
                </div>
                <div className="border-t pt-4 mt-4">
                  <button
                    onClick={() => resetPasswordMutation.mutate(selectedUser.number)}
                    disabled={resetPasswordMutation.isPending}
                    className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 mb-2 disabled:opacity-50"
                  >
                    {resetPasswordMutation.isPending ? '처리 중...' : '비밀번호 초기화'}
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`${selectedUser.name} 사용자를 삭제하시겠습니까?`)) {
                        deleteUserMutation.mutate(selectedUser.number);
                      }
                    }}
                    disabled={deleteUserMutation.isPending}
                    className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
                  >
                    {deleteUserMutation.isPending ? '삭제 중...' : '계정 삭제'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Link Management Component
const LinkManagement = () => {
  const queryClient = useQueryClient();

  // Fetch links from API
  const { data: links = [], isLoading, error } = useQuery({
    queryKey: ['admin', 'links'],
    queryFn: adminService.getAllLinks,
  });

  // Delete link mutation
  const deleteLinkMutation = useMutation({
    mutationFn: adminService.deleteLink,
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'links']);
      alert('연결이 해제되었습니다');
    },
    onError: (error) => {
      alert('연결 해제 실패: ' + error.message);
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        <p>연결 목록을 불러오는데 실패했습니다: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">보호자-피보호자 연결 현황</h2>
          <p className="text-sm text-gray-600 mt-1">총 {links.length}개의 연결</p>
        </div>

        {links.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-500">등록된 연결이 없습니다</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">보호자</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">피보호자</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">대표 보호자</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">연결일</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">작업</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {links.map((link) => (
                <tr key={link.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{link.guardianName}</div>
                    <div className="text-sm text-gray-500">{link.guardianNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{link.wardName}</div>
                    <div className="text-sm text-gray-500">{link.wardNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {link.isPrimary && (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                        대표
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {link.createdAt}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => {
                        if (window.confirm(`${link.guardianName}과 ${link.wardName}의 연결을 해제하시겠습니까?`)) {
                          deleteLinkMutation.mutate(link.id);
                        }
                      }}
                      disabled={deleteLinkMutation.isPending}
                      className="text-red-600 hover:text-red-900 disabled:opacity-50"
                    >
                      {deleteLinkMutation.isPending ? '처리 중...' : '연결 해제'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Statistics Component
const Statistics = () => {
  // Fetch statistics from API
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['admin', 'statistics'],
    queryFn: adminService.getStatistics,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">통계 데이터 로딩 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        <p>통계 데이터를 불러오는데 실패했습니다: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">전체 사용자</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
              <p className="text-sm text-gray-500 mt-1">시스템 등록 사용자 수</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <span className="text-3xl">👥</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">보호자-피보호자 연결</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalLinks}</p>
              <p className="text-sm text-gray-500 mt-1">활성 연결 수</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <span className="text-3xl">🔗</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">등록된 지오펜스</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalGeofences}</p>
              <p className="text-sm text-gray-500 mt-1">활성: {stats.activeGeofences}개</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <span className="text-3xl">📍</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">등록된 약 정보</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalMedications}</p>
              <p className="text-sm text-gray-500 mt-1">전체 복약 일정</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <span className="text-3xl">💊</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">일정/이벤트</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalEvents}</p>
              <p className="text-sm text-gray-500 mt-1">등록된 캘린더 이벤트</p>
            </div>
            <div className="bg-pink-100 p-3 rounded-full">
              <span className="text-3xl">📅</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">위치 로그</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalLogs}</p>
              <p className="text-sm text-gray-500 mt-1">총 기록된 위치 데이터</p>
            </div>
            <div className="bg-indigo-100 p-3 rounded-full">
              <span className="text-3xl">📊</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Overview */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">시스템 현황</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600">평균 연결 수</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {stats.totalUsers > 0 ? (stats.totalLinks / stats.totalUsers).toFixed(1) : 0}
            </p>
            <p className="text-xs text-gray-500 mt-1">연결/사용자</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-gray-600">지오펜스 활성률</p>
            <p className="text-2xl font-bold text-purple-600 mt-1">
              {stats.totalGeofences > 0 ? Math.round((stats.activeGeofences / stats.totalGeofences) * 100) : 0}%
            </p>
            <p className="text-xs text-gray-500 mt-1">활성/전체</p>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-600">평균 복약 일정</p>
            <p className="text-2xl font-bold text-yellow-600 mt-1">
              {stats.totalUsers > 0 ? (stats.totalMedications / stats.totalUsers).toFixed(1) : 0}
            </p>
            <p className="text-xs text-gray-500 mt-1">약/사용자</p>
          </div>
          <div className="text-center p-4 bg-indigo-50 rounded-lg">
            <p className="text-sm text-gray-600">평균 로그 수</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">
              {stats.totalUsers > 0 ? Math.round(stats.totalLogs / stats.totalUsers) : 0}
            </p>
            <p className="text-xs text-gray-500 mt-1">로그/사용자</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
