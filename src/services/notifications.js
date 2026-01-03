import api from './api';

/**
 * 약 추가 알림 전송
 * 보호자가 피보호자의 약을 추가했을 때 피보호자에게 알림 전송
 *
 * @param {string} targetUserNumber - 피보호자 전화번호
 * @param {string} medicationName - 추가된 약 이름
 */
export const sendMedicationNotification = async (targetUserNumber, medicationName) => {
  try {
    await api.post('/notification/medication-added', {
      targetUserNumber,
      medicationName
    });
    console.log(`✅ 약 추가 알림 전송 성공: ${medicationName} → ${targetUserNumber}`);
  } catch (error) {
    console.error('❌ 약 추가 알림 전송 실패:', error);
    // 알림 실패는 주요 작업(약 추가)을 중단시키지 않음
  }
};

/**
 * 일정 추가 알림 전송
 * 보호자가 피보호자의 일정을 추가했을 때 피보호자에게 알림 전송
 *
 * @param {string} targetUserNumber - 피보호자 전화번호
 * @param {string} eventTitle - 일정 제목
 * @param {string} eventDate - 일정 날짜 (yyyy-MM-dd)
 * @param {string} eventTime - 일정 시간 (HH:mm)
 */
export const sendEventNotification = async (targetUserNumber, eventTitle, eventDate, eventTime) => {
  try {
    await api.post('/notification/event-added', {
      targetUserNumber,
      eventTitle,
      eventDate,
      eventTime
    });
    console.log(`✅ 일정 추가 알림 전송 성공: ${eventTitle} → ${targetUserNumber}`);
  } catch (error) {
    console.error('❌ 일정 추가 알림 전송 실패:', error);
    // 알림 실패는 주요 작업(일정 추가)을 중단시키지 않음
  }
};
