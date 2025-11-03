import React from 'react';
import { formatDistanceToNow } from '../../../utils/dateUtils';

const TicketComment = ({ comment, onDelete, isAuthor }) => {
  return (
    <div className="ticket-comment">
      <div className="ticket-comment-header">
        <div>
          <span className="ticket-comment-author">{comment.author}</span>
          <span className="text-sm text-gray-500 ml-2">
            {formatDistanceToNow(new Date(comment.createdAt))}
          </span>
        </div>
        {isAuthor && (
          <button
            onClick={() => onDelete(comment.id)}
            className="text-red-600 hover:text-red-800 text-sm"
            title="Delete comment"
          >
            Delete
          </button>
        )}
      </div>
      <div className="ticket-comment-content whitespace-pre-wrap">
        {comment.content}
      </div>
    </div>
  );
};

const TicketComments = ({ comments, onDelete, currentUserId }) => {
  if (!comments || comments.length === 0) {
    return <p className="text-gray-500 italic">No comments yet</p>;
  }

  return (
    <div className="ticket-comments">
      {comments.map(comment => (
        <TicketComment
          key={comment.id}
          comment={comment}
          onDelete={onDelete}
          isAuthor={comment.userId === currentUserId}
        />
      ))}
    </div>
  );
};

export default TicketComments;