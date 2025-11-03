import React, { useState, useEffect } from 'react';
import { TicketService } from '../../services/ticketService';

const TicketList = ({ limit = 5, showViewAll = true, onTicketClick }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const response = await TicketService.getInstance().getTickets({ limit });
      setTickets(response.tickets);
    } catch (err) {
      setError('Failed to load tickets');
      console.error('Error loading tickets:', err);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div>Loading tickets...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-danger p-4">
        {error}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="text-center p-4">
        No tickets found
      </div>
    );
  }

  return (
    <div className="card">
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Support Tickets</h3>
          {showViewAll && (
            <button 
              className="btn btn-primary"
              onClick={() => window.location.href = '/tickets'}
            >
              View All
            </button>
          )}
        </div>

        <div className="grid gap-4">
          {tickets.map(ticket => (
            <div 
              key={ticket.id}
              className="p-4 border rounded cursor-pointer hover:bg-light"
              onClick={() => onTicketClick && onTicketClick(ticket)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold">{ticket.title}</h4>
                  <p className="text-secondary text-sm">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded text-sm ${getStatusColor(ticket.status)}`}>
                  {ticket.status.replace('_', ' ')}
                </span>
              </div>
              <p className="mt-2 text-sm">
                {ticket.description.length > 100
                  ? `${ticket.description.substring(0, 100)}...`
                  : ticket.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TicketList;