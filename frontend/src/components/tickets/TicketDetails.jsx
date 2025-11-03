import React, { useState } from 'react';
import { Ticket } from '../../models/Ticket';

const TicketDetails = ({ ticket, onUpdate, onClose }) => {
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus) => {
    try {
      setLoading(true);
      await onUpdate(ticket.id, { status: newStatus });
    } catch (error) {
      console.error('Error updating ticket status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      setLoading(true);
      await onUpdate(ticket.id, { comment });
      setComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-warning';
      case 'in_progress':
        return 'bg-primary';
      case 'resolved':
        return 'bg-success';
      case 'closed':
        return 'text-secondary';
      default:
        return 'bg-light';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'text-danger';
      case 'high':
        return 'text-warning';
      case 'medium':
        return 'text-primary';
      default:
        return 'text-secondary';
    }
  };

  return (
    <div className="card p-4">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-bold mb-2">{ticket.title}</h2>
          <p className="text-sm text-secondary">
            Created on {new Date(ticket.createdAt).toLocaleDateString()}
          </p>
        </div>
        <button onClick={onClose} className="btn">
          Close
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <span className="text-sm text-secondary">Status:</span>
          <span className={`ml-2 px-2 py-1 rounded text-sm ${getStatusColor(ticket.status)}`}>
            {ticket.status.replace('_', ' ')}
          </span>
        </div>
        <div>
          <span className="text-sm text-secondary">Priority:</span>
          <span className={`ml-2 ${getPriorityColor(ticket.priority)}`}>
            {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
          </span>
        </div>
        <div>
          <span className="text-sm text-secondary">Category:</span>
          <span className="ml-2">
            {ticket.category.charAt(0).toUpperCase() + ticket.category.slice(1).replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="font-bold mb-2">Description</h3>
        <p className="whitespace-pre-wrap">{ticket.description}</p>
      </div>

      {ticket.attachments.length > 0 && (
        <div className="mb-4">
          <h3 className="font-bold mb-2">Attachments</h3>
          <ul className="list-disc pl-4">
            {ticket.attachments.map((attachment, index) => (
              <li key={index}>
                <a 
                  href={attachment.url || attachment} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {attachment.name || `Attachment ${index + 1}`}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-4">
        <h3 className="font-bold mb-2">Update Status</h3>
        <div className="flex gap-2">
          {Object.values(Ticket.STATUS).map(status => (
            <button
              key={status}
              onClick={() => handleStatusChange(status)}
              className={`btn ${ticket.status === status ? 'btn-primary' : ''}`}
              disabled={loading || ticket.status === status}
            >
              {status.replace('_', ' ').charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-bold mb-2">Add Comment</h3>
        <form onSubmit={handleCommentSubmit}>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="form-input mb-2"
            rows={3}
            placeholder="Type your comment here..."
            disabled={loading}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !comment.trim()}
          >
            {loading ? 'Sending...' : 'Send Comment'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TicketDetails;