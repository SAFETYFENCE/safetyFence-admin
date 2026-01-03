import api from './api';

/**
 * 관리자 전용 API 서비스
 * 모든 사용자 및 시스템 데이터 조회/관리
 */

// ==================== 사용자 관리 ====================

/**
 * 전체 사용자 목록 조회
 */
export const getAllUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

/**
 * 사용자 삭제
 */
export const deleteUser = async (userNumber) => {
  const response = await api.delete(`/admin/users/${userNumber}`);
  return response.data;
};

/**
 * 비밀번호 초기화
 */
export const resetPassword = async (userNumber) => {
  const response = await api.post(`/admin/users/${userNumber}/reset-password`);
  return response.data;
};

// ==================== 연결 관리 ====================

/**
 * 전체 링크 목록 조회
 */
export const getAllLinks = async () => {
  const response = await api.get('/admin/links');
  return response.data;
};

/**
 * 링크 삭제
 */
export const deleteLink = async (linkId) => {
  const response = await api.delete(`/admin/links/${linkId}`);
  return response.data;
};

// ==================== 통계 ====================

/**
 * 시스템 통계 조회
 */
export const getStatistics = async () => {
  const response = await api.get('/admin/statistics');
  return response.data;
};

/**
 * 최근 활동 로그 조회
 */
export const getRecentActivities = async (limit = 10) => {
  const response = await api.get(`/admin/activities?limit=${limit}`);
  return response.data;
};

// ==================== 데이터 관리 ====================

/**
 * 만료된 지오펜스 삭제
 */
export const deleteExpiredGeofences = async () => {
  const response = await api.post('/admin/cleanup/expired-geofences');
  return response.data;
};

/**
 * 오래된 로그 정리
 */
export const deleteOldLogs = async (monthsOld = 3) => {
  const response = await api.post(`/admin/cleanup/old-logs?monthsOld=${monthsOld}`);
  return response.data;
};

/**
 * 테스트 데이터 삭제
 */
export const deleteTestData = async () => {
  const response = await api.post('/admin/cleanup/test-data');
  return response.data;
};

/**
 * 전체 사용자 데이터 CSV 내보내기
 */
export const exportUsersCSV = async () => {
  const response = await api.get('/admin/export/users', {
    responseType: 'blob',
  });

  // 파일 다운로드
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `users_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();

  return response.data;
};

/**
 * 통계 리포트 PDF 생성
 */
export const generateStatisticsReport = async () => {
  const response = await api.get('/admin/export/statistics-report', {
    responseType: 'blob',
  });

  // 파일 다운로드
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `statistics_report_${new Date().toISOString().split('T')[0]}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();

  return response.data;
};