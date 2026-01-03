import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import DaumPostcode from 'react-daum-postcode';
import Layout from '../components/layout/Layout';
import { Loading } from '../components/common';
import { getLinkedWards } from '../services/wards';
import { getGeofences, createGeofence } from '../services/geofence';
import { getCalendarData, addEvent } from '../services/calendar';
import { getMedicationsByUserNumber, addMedicationToUser } from '../services/medications';

const Dashboard = () => {
  const [selectedWard, setSelectedWard] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [displayMonth, setDisplayMonth] = useState(new Date()); // 캘린더에 표시할 월
  const [selectedWards, setSelectedWards] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showGeofenceModal, setShowGeofenceModal] = useState(false);
  const [showMedicationModal, setShowMedicationModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const queryClient = useQueryClient();

  // Fetch wards
  const { data: wards, isLoading: wardsLoading} = useQuery({
    queryKey: ['wards'],
    queryFn: getLinkedWards,
  });

  // Fetch selected ward's data
  const { data: geofences } = useQuery({
    queryKey: ['geofences', selectedWard?.userNumber],
    queryFn: () => getGeofences(selectedWard.userNumber),
    enabled: !!selectedWard,
  });

  const { data: calendarData } = useQuery({
    queryKey: ['calendar', selectedWard?.userNumber],
    queryFn: () => getCalendarData(selectedWard.userNumber),
    enabled: !!selectedWard,
  });

  const { data: allMedications } = useQuery({
    queryKey: ['medications', selectedWard?.userNumber],
    queryFn: () => getMedicationsByUserNumber(selectedWard.userNumber),
    enabled: !!selectedWard,
  });

  // Auto-select first ward
  if (wards && wards.length > 0 && !selectedWard) {
    setSelectedWard(wards[0]);
  }

  // Bulk action handlers
  const handleBulkGeofence = async (geofenceData) => {
    setIsProcessing(true);
    let successCount = 0;
    let failCount = 0;

    for (const ward of selectedWards) {
      try {
        await createGeofence({ ...geofenceData, number: ward.userNumber });
        successCount++;
      } catch (error) {
        console.error(`Failed to add geofence for ${ward.name}:`, error);
        failCount++;
      }
    }

    setIsProcessing(false);
    setShowGeofenceModal(false);

    // Refresh data
    queryClient.invalidateQueries(['geofences']);

    alert(`완료! 성공: ${successCount}명, 실패: ${failCount}명`);

    // Reset selection
    setSelectedWards([]);
    setShowBulkActions(false);
  };

  const handleBulkMedication = async (medicationData) => {
    setIsProcessing(true);
    let successCount = 0;
    let failCount = 0;

    for (const ward of selectedWards) {
      try {
        await addMedicationToUser(ward.userNumber, medicationData);
        successCount++;
      } catch (error) {
        console.error(`Failed to add medication for ${ward.name}:`, error);
        failCount++;
      }
    }

    setIsProcessing(false);
    setShowMedicationModal(false);

    // Refresh data
    queryClient.invalidateQueries(['medications']);

    alert(`완료! 성공: ${successCount}명, 실패: ${failCount}명`);

    // Reset selection
    setSelectedWards([]);
    setShowBulkActions(false);
  };

  const handleBulkEvent = async (eventData) => {
    setIsProcessing(true);
    let successCount = 0;
    let failCount = 0;

    for (const ward of selectedWards) {
      try {
        await addEvent({ ...eventData, number: ward.userNumber });
        successCount++;
      } catch (error) {
        console.error(`Failed to add event for ${ward.name}:`, error);
        failCount++;
      }
    }

    setIsProcessing(false);
    setShowEventModal(false);

    // Refresh data
    queryClient.invalidateQueries(['calendar']);

    alert(`완료! 성공: ${successCount}명, 실패: ${failCount}명`);

    // Reset selection
    setSelectedWards([]);
    setShowBulkActions(false);
  };

  // 월 변경 함수
  const handlePreviousMonth = () => {
    setDisplayMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setDisplayMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  // Get data based on selected date
  const getFilteredData = () => {
    if (selectedDate) {
      // Show only selected date's data
      if (!calendarData) return { medications: [], events: [], logs: [], dateGeofences: [] };

      const dayData = calendarData.find(day => day.date === selectedDate);
      return {
        medications: (dayData?.medications || []).sort((a, b) => b.id - a.id),
        events: (dayData?.userEvents || []).sort((a, b) => b.userEventId - a.userEventId),
        logs: (dayData?.logs || []).sort((a, b) => {
          // Sort by arriveTime (most recent first)
          if (a.arriveTime && b.arriveTime) {
            return b.arriveTime.localeCompare(a.arriveTime);
          }
          return 0;
        }),
        dateGeofences: (dayData?.geofences || []).sort((a, b) => b.id - a.id),
      };
    } else {
      // Show all data with dates, sorted by most recent
      const allEvents = calendarData?.flatMap(day =>
        (day.userEvents || []).map(event => ({ ...event, date: day.date }))
      ) || [];

      const allLogs = calendarData?.flatMap(day =>
        (day.logs || []).map(log => ({ ...log, date: day.date }))
      ) || [];

      const allDateGeofences = calendarData?.flatMap(day =>
        (day.geofences || []).map(geo => ({ ...geo, date: day.date }))
      ) || [];

      // Use all medications from the dedicated API (not from calendar data)
      const medicationsFromApi = allMedications?.medications || [];

      return {
        medications: medicationsFromApi.sort((a, b) => b.id - a.id),
        events: allEvents.sort((a, b) => b.date.localeCompare(a.date)),
        logs: allLogs.sort((a, b) => {
          // Sort by date first, then time
          const dateCompare = b.date.localeCompare(a.date);
          if (dateCompare !== 0) return dateCompare;
          if (a.arriveTime && b.arriveTime) {
            return b.arriveTime.localeCompare(a.arriveTime);
          }
          return 0;
        }),
        dateGeofences: allDateGeofences.sort((a, b) => b.date.localeCompare(a.date)),
      };
    }
  };

  const { medications, events, logs, dateGeofences } = getFilteredData();

  if (wardsLoading) {
    return (
      <Layout>
        <Loading text="데이터를 불러오는 중..." />
      </Layout>
    );
  }

  if (!wards || wards.length === 0) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">연결된 피보호자가 없습니다</h3>
            <p className="text-gray-600">링크 코드를 사용하여 피보호자를 추가하세요</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-full flex flex-col gap-6">
        {/* Main Content - 2 Column Layout */}
        <div className="flex-1 flex gap-6 min-h-0">
          {/* Left Sidebar - Ward List */}
          <div className="w-80 flex flex-col gap-4">
            {/* Ward List */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex-1 flex flex-col">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">피보호자 목록</h2>
                    <p className="text-sm text-gray-600 mt-1">
                      총 {wards.length}명
                      {selectedWards.length > 0 && ` (${selectedWards.length}명 선택)`}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowBulkActions(!showBulkActions);
                      setSelectedWards([]);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                      showBulkActions
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {showBulkActions ? '선택 모드 종료' : '다중 선택'}
                  </button>
                </div>

                {/* Bulk Actions Buttons */}
                {showBulkActions && selectedWards.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => setShowGeofenceModal(true)}
                      disabled={isProcessing}
                      className="px-3 py-1.5 text-xs font-medium bg-green-100 text-green-700 rounded hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      지오펜스 추가
                    </button>
                    <button
                      onClick={() => setShowMedicationModal(true)}
                      disabled={isProcessing}
                      className="px-3 py-1.5 text-xs font-medium bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      복약 추가
                    </button>
                    <button
                      onClick={() => setShowEventModal(true)}
                      disabled={isProcessing}
                      className="px-3 py-1.5 text-xs font-medium bg-purple-100 text-purple-700 rounded hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      일정 추가
                    </button>
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-2">
                {wards.map((ward) => {
                  const isSelected = selectedWards.some(w => w.userNumber === ward.userNumber);

                  return (
                    <button
                      key={ward.userNumber}
                      onClick={() => {
                        if (showBulkActions) {
                          // Multi-select mode: toggle selection
                          if (isSelected) {
                            setSelectedWards(selectedWards.filter(w => w.userNumber !== ward.userNumber));
                          } else {
                            setSelectedWards([...selectedWards, ward]);
                          }
                        } else {
                          // Normal mode: single selection for detail view
                          setSelectedWard(ward);
                          setSelectedDate(null);
                        }
                      }}
                      className={`w-full text-left p-4 rounded-lg mb-2 transition-colors ${
                        showBulkActions
                          ? isSelected
                            ? 'bg-blue-50 border-2 border-blue-500'
                            : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                          : selectedWard?.userNumber === ward.userNumber
                            ? 'bg-blue-50 border-2 border-blue-500'
                            : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {showBulkActions && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // onClick on button handles this
                            className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                        )}
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{ward.name}</h3>
                          <p className="text-sm text-gray-600">{ward.userNumber}</p>
                          {ward.relation && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                              {ward.relation}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Calendar */}
            {selectedWard && calendarData && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePreviousMonth}
                      className="p-1 hover:bg-gray-100 rounded"
                      title="이전 달"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <h3 className="font-semibold text-gray-900 text-sm min-w-[100px] text-center">
                      {displayMonth.getFullYear()}년 {displayMonth.getMonth() + 1}월
                    </h3>
                    <button
                      onClick={handleNextMonth}
                      className="p-1 hover:bg-gray-100 rounded"
                      title="다음 달"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                  {selectedDate && (
                    <button
                      onClick={() => setSelectedDate(null)}
                      className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded hover:bg-blue-200"
                    >
                      전체보기
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {['일', '월', '화', '수', '목', '금', '토'].map((day, idx) => (
                    <div key={day} className={`text-center text-xs font-semibold py-1 ${
                      idx === 0 ? 'text-red-600' : idx === 6 ? 'text-blue-600' : 'text-gray-700'
                    }`}>
                      {day}
                    </div>
                  ))}
                  {Array.from({ length: 35 }, (_, i) => {
                    const day = i + 1;
                    if (day > 31) return <div key={i} />;

                    const currentYear = displayMonth.getFullYear();
                    const currentMonth = String(displayMonth.getMonth() + 1).padStart(2, '0');
                    const dayStr = String(day).padStart(2, '0');
                    const dateStr = `${currentYear}-${currentMonth}-${dayStr}`;

                    const dayData = calendarData.find(d => d.date === dateStr);

                    const hasData = dayData && (
                      (dayData.logs && dayData.logs.length > 0) ||
                      (dayData.userEvents && dayData.userEvents.length > 0) ||
                      (dayData.medications && dayData.medications.length > 0) ||
                      (dayData.geofences && dayData.geofences.length > 0)
                    );

                    return (
                      <button
                        key={i}
                        onClick={() => hasData && setSelectedDate(dateStr)}
                        className={`aspect-square border rounded text-xs transition-colors ${
                          selectedDate === dateStr
                            ? 'border-blue-500 bg-blue-50 font-bold'
                            : hasData
                            ? 'border-gray-300 hover:border-blue-300 hover:bg-blue-50 cursor-pointer font-medium'
                            : 'border-gray-200 cursor-default text-gray-400'
                        }`}
                      >
                        {day}
                        {hasData && selectedDate !== dateStr && (
                          <div className="w-1 h-1 bg-blue-500 rounded-full mx-auto mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {selectedDate && (
                  <div className="mt-2 text-xs text-center text-blue-600 font-medium">
                    {selectedDate} 데이터 표시 중
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Side - Ward Details */}
          <div className="flex-1 flex flex-col min-w-0">
            {selectedWard ? (
              <div className="flex-1 flex flex-col gap-4 min-h-0">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {selectedWard.name}
                    {selectedWard.relation && `(${selectedWard.relation})`}님의 정보
                  </h1>
                  <p className="text-gray-600 mt-1">{selectedWard.userNumber}</p>
                </div>

                {/* Details Grid - Fixed Height with Scroll */}
                <div className="flex-1 grid grid-cols-2 gap-4 min-h-0">
                  {/* Geofences */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-80">
                    <div className="p-4 border-b border-gray-200 flex-shrink-0">
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        영역
                      </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                      {/* Permanent Geofences */}
                      {geofences && geofences.filter(fence => fence.type === 0).length > 0 && (
                        <>
                          <div className="text-xs font-semibold text-gray-500 mb-2">등록된 영역</div>
                          <div className="space-y-2 mb-4">
                            {geofences.filter(fence => fence.type === 0).map((fence) => (
                              <div key={fence.id} className="p-3 bg-gray-50 rounded-lg">
                                <div className="font-medium text-gray-900">{fence.name}</div>
                                <div className="text-sm text-gray-600 mt-1">{fence.address}</div>
                                <div className="text-xs text-gray-500 mt-1">
                                  타입: {fence.type === 0 ? '집' : fence.type === 1 ? '학교/직장' : '기타'}
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                      {/* Date-based Geofences */}
                      {dateGeofences && dateGeofences.length > 0 && (
                        <>
                          <div className="text-xs font-semibold text-gray-500 mb-2">일시적 영역</div>
                          <div className="space-y-2">
                            {dateGeofences.map((fence, idx) => (
                              <div key={idx} className="p-3 bg-green-50 rounded-lg border border-green-200">
                                <div className="flex items-center justify-between">
                                  <div className="font-medium text-gray-900">{fence.name}</div>
                                  {fence.date && !selectedDate && (
                                    <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded">
                                      {fence.date}
                                    </span>
                                  )}
                                </div>
                                <div className="text-sm text-gray-600 mt-1">{fence.address}</div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                      {(!geofences || geofences.length === 0) && (!dateGeofences || dateGeofences.length === 0) && (
                        <div className="text-center py-8 text-gray-500">등록된 영역이 없습니다</div>
                      )}
                    </div>
                  </div>

                  {/* Medications */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-80">
                    <div className="p-4 border-b border-gray-200 flex-shrink-0">
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                        복약 정보
                      </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                      {medications && medications.length > 0 ? (
                        <div className="space-y-2">
                          {medications.map((med, idx) => (
                            <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div className="font-medium text-gray-900">{med.name}</div>
                                <div className="flex items-center gap-2">
                                  {med.date && !selectedDate && (
                                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                                      {med.date}
                                    </span>
                                  )}
                                  {selectedDate && med.checkedToday && (
                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                                      복용완료
                                    </span>
                                  )}
                                </div>
                              </div>
                              {med.dosage && (
                                <div className="text-sm text-gray-600 mt-1">용량: {med.dosage}</div>
                              )}
                              {med.frequency && (
                                <div className="text-sm text-gray-600">복용 빈도: {med.frequency}</div>
                              )}
                              {med.purpose && (
                                <div className="text-xs text-gray-500 mt-1">목적: {med.purpose}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">등록된 복약 정보가 없습니다</div>
                      )}
                    </div>
                  </div>

                  {/* Calendar/Todo */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-80">
                    <div className="p-4 border-b border-gray-200 flex-shrink-0">
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        일정/할일
                      </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                      {events && events.length > 0 ? (
                        <div className="space-y-2">
                          {events.map((evt, idx) => (
                            <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div className="font-medium text-gray-900">{evt.event}</div>
                                {evt.date && !selectedDate && (
                                  <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                                    {evt.date}
                                  </span>
                                )}
                              </div>
                              {evt.eventStartTime && (
                                <div className="text-sm text-gray-600 mt-1">시작: {evt.eventStartTime}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">등록된 일정이 없습니다</div>
                      )}
                    </div>
                  </div>

                  {/* Logs */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-80">
                    <div className="p-4 border-b border-gray-200 flex-shrink-0">
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        활동 로그
                      </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                      {logs && logs.length > 0 ? (
                        <div className="space-y-2">
                          {logs.map((log, idx) => (
                            <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-start justify-between">
                                <div className="text-sm text-gray-900">{log.location}</div>
                                <div className="text-xs text-gray-500">{log.arriveTime}</div>
                              </div>
                              {log.locationAddress && (
                                <div className="text-xs text-gray-600 mt-1">{log.locationAddress}</div>
                              )}
                              {log.date && !selectedDate && (
                                <div className="text-xs text-blue-600 mt-1">{log.date}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          {selectedDate ? '해당 날짜의 로그가 없습니다' : '활동 로그가 없습니다'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="text-center text-gray-500">
                  <p>피보호자를 선택하세요</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bulk Geofence Modal */}
      {showGeofenceModal && (
        <BulkGeofenceModal
          selectedWards={selectedWards}
          onSubmit={handleBulkGeofence}
          onClose={() => setShowGeofenceModal(false)}
          isProcessing={isProcessing}
        />
      )}

      {/* Bulk Medication Modal */}
      {showMedicationModal && (
        <BulkMedicationModal
          selectedWards={selectedWards}
          onSubmit={handleBulkMedication}
          onClose={() => setShowMedicationModal(false)}
          isProcessing={isProcessing}
        />
      )}

      {/* Bulk Event Modal */}
      {showEventModal && (
        <BulkEventModal
          selectedWards={selectedWards}
          onSubmit={handleBulkEvent}
          onClose={() => setShowEventModal(false)}
          isProcessing={isProcessing}
        />
      )}
    </Layout>
  );
};

// Bulk Geofence Modal Component
const BulkGeofenceModal = ({ selectedWards, onSubmit, onClose, isProcessing }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    type: 0, // 0: 영구, 1: 일시적
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: ''
  });
  const [showPostcode, setShowPostcode] = useState(false);

  const handleAddressComplete = (data) => {
    setFormData({ ...formData, address: data.address });
    setShowPostcode(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // 일시적 영역인 경우 날짜+시간 필수 체크
    if (formData.type === 1) {
      if (!formData.startDate || !formData.startTime || !formData.endDate || !formData.endTime) {
        alert('일시적 영역의 경우 시작 날짜/시간과 종료 날짜/시간을 모두 설정해주세요.');
        return;
      }
    }

    // 영구 영역인 경우 날짜/시간 제거
    const submitData = formData.type === 0
      ? { ...formData, startDate: '', startTime: '', endDate: '', endTime: '' }
      : formData;

    onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            지오펜스 일괄 추가 ({selectedWards.length}명)
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">위치 이름</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="예: 병원, 경로당"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">주소</label>
              <button
                type="button"
                onClick={() => setShowPostcode(true)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-left hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {formData.address || '주소 검색하기'}
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">특성</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 0 })}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    formData.type === 0
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  영구
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 1 })}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    formData.type === 1
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  일시적
                </button>
              </div>
            </div>
            {formData.type === 1 && (
              <div className="space-y-3">
                <div className="text-sm font-medium text-gray-700">시작 날짜 및 시간 *</div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">날짜</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">시간</label>
                    <input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="text-sm font-medium text-gray-700 mt-3">종료 날짜 및 시간 *</div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">날짜</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">시간</label>
                    <input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}
            <div className="flex gap-2 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isProcessing ? '처리중...' : '추가'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 우편번호 검색 모달 */}
      {showPostcode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl w-11/12 max-w-lg">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h4 className="text-lg font-semibold">주소 검색</h4>
              <button
                onClick={() => setShowPostcode(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-4">
              <DaumPostcode
                onComplete={handleAddressComplete}
                autoClose={false}
                style={{ height: '400px' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Bulk Medication Modal Component
const BulkMedicationModal = ({ selectedWards, onSubmit, onClose, isProcessing }) => {
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    frequency: '',
    purpose: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            복약 정보 일괄 추가 ({selectedWards.length}명)
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">약 이름</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">용량</label>
              <input
                type="text"
                value={formData.dosage}
                onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="예: 1정"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">복용 빈도</label>
              <input
                type="text"
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="예: 하루 3회"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">목적</label>
              <input
                type="text"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="예: 고혈압 치료"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {isProcessing ? '처리중...' : '추가'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Bulk Event Modal Component
const BulkEventModal = ({ selectedWards, onSubmit, onClose, isProcessing }) => {
  const [formData, setFormData] = useState({
    event: '',
    eventDate: '',
    startTime: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            일정 일괄 추가 ({selectedWards.length}명)
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">일정 내용</label>
              <input
                type="text"
                value={formData.event}
                onChange={(e) => setFormData({ ...formData, event: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="예: 병원 방문"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">날짜</label>
              <input
                type="date"
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">시작 시간</label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div className="flex gap-2 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
              >
                {isProcessing ? '처리중...' : '추가'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
