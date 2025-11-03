import React from 'react';
import { formatDistanceToNow } from '../../../utils/dateUtils';

const TicketHistory = ({ history }) => {
  if (!history || history.length === 0) {
    return <p className="text-gray-500 italic">No history available</p>;
  }

  return (
    <div className="ticket-history">
      <div className="border-l-2 border-gray-200 ml-4">
        {history.map((event, index) => (
          <div key={index} className="relative mb-8 ml-6">
            <div className="absolute -left-[1.625rem] mt-1.5">
              <div className="w-4 h-4 rounded-full bg-blue-500"></div>
            </div>
            <div>
              <div className="flex items-center">
                <span className="font-medium">{event.user}</span>
                <span className="text-sm text-gray-500 ml-2">
                  {formatDistanceToNow(new Date(event.timestamp))}
                </span>
              </div>
              <p className="text-gray-600 mt-1">
                {getEventDescription(event)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const getEventDescription = (event) => {
  switch (event.type) {
    case 'created':
      return 'Created the ticket';
    case 'status_updated':
      return `Changed status from ${event.oldValue} to ${event.newValue}`;
    case 'priority_updated':
      return `Changed priority from ${event.oldValue} to ${event.newValue}`;
    case 'comment_added':
      return 'Added a comment';
    case 'attachment_added':
      return `Added attachment: ${event.attachment}`;
    case 'assigned':
      return `Assigned to ${event.newValue}`;
    case 'reassigned':
      return `Reassigned from ${event.oldValue} to ${event.newValue}`;
    default:
      return event.description || 'Updated the ticket';
  }
};

export default TicketHistory;