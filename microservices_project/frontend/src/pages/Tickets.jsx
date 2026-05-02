import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiCheckCircle, 
  FiClock, 
  FiLoader,
  FiAlertCircle
} from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await api.get('/tickets/');
      setTickets(response.data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
      toast.error('Failed to fetch tickets');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTicket) {
        await api.put(`/tickets/${editingTicket.id}/`, formData);
        toast.success('Ticket updated successfully');
      } else {
        await api.post('/tickets/', formData);
        toast.success('Ticket created successfully');
      }
      fetchTickets();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Operation failed:', error);
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await api.delete(`/tickets/${id}/`);
        toast.success('Ticket deleted');
        fetchTickets();
      } catch (error) {
        console.error('Delete failed:', error);
        toast.error('Delete failed');
      }
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.patch(`/tickets/${id}/`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      fetchTickets();
    } catch (error) {
      console.error('Status update failed:', error);
      toast.error('Status update failed');
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', priority: 'medium' });
    setEditingTicket(null);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FiClock className="text-yellow-400" />;
      case 'in_progress': return <FiLoader className="text-blue-400 animate-spin" />;
      case 'done': return <FiCheckCircle className="text-green-400" />;
      default: return <FiAlertCircle className="text-gray-400" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 text-red-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'low': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold gradient-text">Tickets Management</h1>
          <p className="text-white/60 mt-2">Manage and track all support tickets</p>
        </div>
        {user?.user_type === 'client' && (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <FiPlus size={20} />
            Create Ticket
          </button>
        )}
      </motion.div>

      {/* Tickets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {tickets.length > 0 ? (
            tickets.map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card p-6 hover:scale-105 transition-transform duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(ticket.status)}
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  {user?.user_type === 'client' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingTicket(ticket);
                          setFormData(ticket);
                          setShowModal(true);
                        }}
                        className="p-1 hover:bg-white/10 rounded transition-all"
                      >
                        <FiEdit2 size={16} className="text-white/60 hover:text-white" />
                      </button>
                      <button
                        onClick={() => handleDelete(ticket.id)}
                        className="p-1 hover:bg-red-500/20 rounded transition-all"
                      >
                        <FiTrash2 size={16} className="text-red-400" />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-semibold text-white mb-2">{ticket.title}</h3>
                <p className="text-white/60 text-sm mb-4 line-clamp-2">{ticket.description}</p>

                <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/20">
                  <div className="text-xs text-white/60">
                    Created: {new Date(ticket.created_at).toLocaleDateString()}
                  </div>
                  {user?.user_type === 'technician' && ticket.status !== 'done' && (
                    <select
                      value={ticket.status}
                      onChange={(e) => handleStatusUpdate(ticket.id, e.target.value)}
                      className="text-xs bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  )}
                  {ticket.status === 'done' && (
                    <span className="text-xs text-green-400 font-semibold">Completed ✓</span>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-white/60">No tickets found. Create your first ticket!</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card max-w-md w-full p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold gradient-text mb-6">
                {editingTicket ? 'Edit Ticket' : 'Create New Ticket'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-white text-sm font-semibold mb-2 block">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="text-white text-sm font-semibold mb-2 block">Description</label>
                  <textarea
                    rows="4"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="text-white text-sm font-semibold mb-2 block">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="input-field"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    {editingTicket ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tickets;  // 👈 هذا السطر مهم جداً