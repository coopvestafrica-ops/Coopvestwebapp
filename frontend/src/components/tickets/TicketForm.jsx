import React, { useState } from 'react';
import { Ticket } from '../../models/Ticket';

const TicketForm = ({ ticket, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: ticket?.title || '',
    description: ticket?.description || '',
    category: ticket?.category || Ticket.CATEGORY.GENERAL,
    priority: ticket?.priority || Ticket.PRIORITY.MEDIUM,
    attachments: ticket?.attachments || []
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when field is modified
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      await onSubmit({ ...formData, files });
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        submit: error.message
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errors.submit && (
        <div className="text-danger p-4 mb-4">
          {errors.submit}
        </div>
      )}

      <div>
        <label className="block mb-2">Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="form-input"
          disabled={loading}
        />
        {errors.title && (
          <p className="text-danger text-sm mt-1">{errors.title}</p>
        )}
      </div>

      <div>
        <label className="block mb-2">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="form-input"
          rows={4}
          disabled={loading}
        />
        {errors.description && (
          <p className="text-danger text-sm mt-1">{errors.description}</p>
        )}
      </div>

      <div>
        <label className="block mb-2">Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="form-input"
          disabled={loading}
        >
          {Object.entries(Ticket.CATEGORY).map(([key, value]) => (
            <option key={value} value={value}>
              {key.charAt(0) + key.slice(1).toLowerCase().replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block mb-2">Priority</label>
        <select
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          className="form-input"
          disabled={loading}
        >
          {Object.entries(Ticket.PRIORITY).map(([key, value]) => (
            <option key={value} value={value}>
              {key.charAt(0) + key.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block mb-2">Attachments</label>
        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="form-input"
          disabled={loading}
        />
      </div>

      {formData.attachments.length > 0 && (
        <div>
          <label className="block mb-2">Current Attachments</label>
          <ul className="list-disc pl-4">
            {formData.attachments.map((attachment, index) => (
              <li key={index}>{attachment.name || attachment}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-end space-x-4 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="btn"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : ticket ? 'Update Ticket' : 'Create Ticket'}
        </button>
      </div>
    </form>
  );
};

export default TicketForm;