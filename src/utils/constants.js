// Battery status thresholds
export const BATTERY_LEVELS = {
  CRITICAL: 10,
  LOW: 20,
  MEDIUM: 50,
  HIGH: 80,
};

// Battery status colors
export const BATTERY_COLORS = {
  CRITICAL: 'text-red-600',
  LOW: 'text-yellow-600',
  MEDIUM: 'text-blue-600',
  HIGH: 'text-green-600',
};

// Geofence types
export const GEOFENCE_TYPES = {
  PERMANENT: 0,
  TEMPORARY: 1,
};

// Notification types
export const NOTIFICATION_TYPES = {
  GEOFENCE: 'geofence',
  MEDICATION: 'medication',
  EVENT: 'event',
  EMERGENCY: 'emergency',
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  WARD_DETAIL: '/ward/:wardNumber',
  MEDICATIONS: '/medications',
  CALENDAR: '/calendar',
  GEOFENCES: '/geofences',
  STATISTICS: '/statistics',
  NOTIFICATIONS: '/notifications',
  USERS: '/users',
};

// Date formats
export const DATE_FORMATS = {
  DISPLAY: 'yyyy년 MM월 dd일',
  API: 'yyyy-MM-dd',
  DATETIME: 'yyyy-MM-dd HH:mm',
  TIME: 'HH:mm',
};
