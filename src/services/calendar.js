import api from './api';
import { sendEventNotification } from './notifications';

// Get calendar data for a specific user
export const getCalendarData = async (userNumber) => {
  const response = await api.post('/calendar/userData', { number: userNumber });
  return response.data;
};

// Add new event
export const addEvent = async (eventData) => {
  const response = await api.post('/calendar/addEvent', eventData);

  // 일정 추가 성공 후 피보호자에게 알림 전송
  // eventData에는 { event, eventDate, startTime, number }가 포함되어 있음
  if (eventData.number && eventData.event && eventData.eventDate && eventData.startTime) {
    try {
      await sendEventNotification(
        eventData.number,      // targetUserNumber
        eventData.event,       // eventTitle
        eventData.eventDate,   // eventDate (yyyy-MM-dd)
        eventData.startTime    // eventTime (HH:mm)
      );
    } catch (error) {
      console.error('알림 전송 실패 (일정 추가는 성공):', error);
    }
  }

  return response.data;
};

// Delete event
export const deleteEvent = async (userNumber, eventId) => {
  const response = await api.delete(`/calendar/deleteEvent?eventId=${eventId}&number=${userNumber}`);
  return response.data;
};
