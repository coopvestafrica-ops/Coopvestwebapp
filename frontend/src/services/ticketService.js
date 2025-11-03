import { Ticket } from '../models/Ticket';
import { http } from '../utils/http';

class TicketService {
  static instance;

  static getInstance() {
    if (!TicketService.instance) {
      TicketService.instance = new TicketService();
    }
    return TicketService.instance;
  }

  async createTicket(ticketData) {
    try {
      const response = await http.post('/api/tickets', ticketData);
      return Ticket.fromJson(response);
    } catch (error) {
      console.error('Error creating ticket:', error);
      throw error;
    }
  }

  async getTickets(params = {}) {
    try {
      const response = await http.get('/api/tickets', { params });
      return {
        tickets: response.tickets.map(ticket => Ticket.fromJson(ticket)),
        total: response.total,
        page: response.page,
        limit: response.limit
      };
    } catch (error) {
      console.error('Error fetching tickets:', error);
      throw error;
    }
  }

  async getTicketById(ticketId) {
    try {
      const response = await http.get(`/api/tickets/${ticketId}`);
      return Ticket.fromJson(response);
    } catch (error) {
      console.error('Error fetching ticket:', error);
      throw error;
    }
  }

  async updateTicket(ticketId, updates) {
    try {
      const response = await http.put(`/api/tickets/${ticketId}`, updates);
      return Ticket.fromJson(response);
    } catch (error) {
      console.error('Error updating ticket:', error);
      throw error;
    }
  }

  async deleteTicket(ticketId) {
    try {
      await http.delete(`/api/tickets/${ticketId}`);
    } catch (error) {
      console.error('Error deleting ticket:', error);
      throw error;
    }
  }

  async addComment(ticketId, comment) {
    try {
      const response = await http.post(`/api/tickets/${ticketId}/comments`, { comment });
      return response;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }

  async uploadAttachment(ticketId, file) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await http.post(`/api/tickets/${ticketId}/attachments`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response;
    } catch (error) {
      console.error('Error uploading attachment:', error);
      throw error;
    }
  }

  async getTicketStats() {
    try {
      const response = await http.get('/api/tickets/stats');
      return response;
    } catch (error) {
      console.error('Error fetching ticket stats:', error);
      throw error;
    }
  }

  async getComments(ticketId) {
    try {
      const response = await http.get(`/api/tickets/${ticketId}/comments`);
      return response;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  }

  async deleteComment(ticketId, commentId) {
    try {
      await http.delete(`/api/tickets/${ticketId}/comments/${commentId}`);
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  }

  async getTicketHistory(ticketId) {
    try {
      const response = await http.get(`/api/tickets/${ticketId}/history`);
      return response;
    } catch (error) {
      console.error('Error fetching ticket history:', error);
      throw error;
    }
  }
}