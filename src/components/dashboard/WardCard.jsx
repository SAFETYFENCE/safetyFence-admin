import { Card } from '../common';
import { calculateAge } from '../../utils/formatDate';
import { BATTERY_LEVELS, BATTERY_COLORS } from '../../utils/constants';

const WardCard = ({ ward, onClick }) => {
  const age = ward.birth ? calculateAge(ward.birth) : null;

  // Battery status
  const getBatteryStatus = (level) => {
    if (level <= BATTERY_LEVELS.CRITICAL) return { text: '매우 낮음', color: BATTERY_COLORS.CRITICAL };
    if (level <= BATTERY_LEVELS.LOW) return { text: '낮음', color: BATTERY_COLORS.LOW };
    if (level <= BATTERY_LEVELS.MEDIUM) return { text: '보통', color: BATTERY_COLORS.MEDIUM };
    return { text: '충분', color: BATTERY_COLORS.HIGH };
  };

  const batteryStatus = ward.battery !== undefined && ward.battery !== null
    ? getBatteryStatus(ward.battery)
    : null;

  return (
    <Card hover onClick={onClick} className="cursor-pointer">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Name & Relation */}
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">{ward.name}</h3>
            {ward.relation && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                {ward.relation}
              </span>
            )}
          </div>

          {/* Age */}
          {age !== null && (
            <p className="text-sm text-gray-600 mb-3">
              {age}세
            </p>
          )}

          {/* Battery Status */}
          {batteryStatus && (
            <div className="flex items-center space-x-2 mb-2">
              <div className="flex items-center space-x-1">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-1V7a1 1 0 00-1-1H5a1 1 0 00-1 1v3H3a1 1 0 000 2h1v3a1 1 0 001 1h14a1 1 0 001-1v-3h1a1 1 0 000-2z" />
                </svg>
                <span className={`text-sm font-medium ${batteryStatus.color}`}>
                  {ward.battery}%
                </span>
                <span className="text-xs text-gray-500">({batteryStatus.text})</span>
              </div>
            </div>
          )}

          {/* Medication Status (if available) */}
          {ward.medicationStatus && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                오늘 약 복용:
                <span className={`ml-2 font-semibold ${
                  ward.medicationStatus.taken === ward.medicationStatus.total
                    ? 'text-green-600'
                    : 'text-yellow-600'
                }`}>
                  {ward.medicationStatus.taken}/{ward.medicationStatus.total}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Arrow Icon */}
        <div className="ml-4">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Card>
  );
};

export default WardCard;
