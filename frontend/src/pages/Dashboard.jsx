import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiGrid, FiCheckCircle, FiClock, FiActivity } from 'react-icons/fi';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, done: 0 });
  const [recentTickets, setRecentTickets] = useState([]);
  const { user } = useAuth();

  useEffect(() => { fetchTickets(); }, []);

  const fetchTickets = async () => {
    try {
      const response = await api.get('/api/tickets/');
      const tickets = response.data;
      setStats({ total: tickets.length, pending: tickets.filter(t => t.status === 'pending').length, inProgress: tickets.filter(t => t.status === 'in_progress').length, done: tickets.filter(t => t.status === 'done').length });
      setRecentTickets(tickets.slice(0, 5));
    } catch (error) { toast.error('Failed to load'); }
  };

  const chartData = [
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { name: 'In Progress', value: stats.inProgress, color: '#3b82f6' },
    { name: 'Completed', value: stats.done, color: '#10b981' },
  ];

  const statCards = [
    { title: 'Total Tickets', value: stats.total, icon: FiGrid, color: 'from-blue-500 to-cyan-500' },
    { title: 'Pending', value: stats.pending, icon: FiClock, color: 'from-yellow-500 to-orange-500' },
    { title: 'In Progress', value: stats.inProgress, icon: FiActivity, color: 'from-blue-500 to-indigo-500' },
    { title: 'Completed', value: stats.done, icon: FiCheckCircle, color: 'from-green-500 to-emerald-500' },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h1 className="text-3xl font-bold gradient-text">Welcome back, {user?.username || 'User'}! 👋</h1>
        <p className="text-white/60 mt-2">Here's what's happening with your fiber network today</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="glass-card p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-white/60 text-sm">{stat.title}</p><p className="text-3xl font-bold text-white mt-2">{stat.value}</p></div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}><stat.icon size={24} className="text-white" /></div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div className="glass-card p-6"><h3 className="text-white font-semibold mb-4">Ticket Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={[{ day: 'Mon', tickets: 4 }, { day: 'Tue', tickets: 7 }, { day: 'Wed', tickets: 5 }, { day: 'Thu', tickets: 9 }, { day: 'Fri', tickets: 6 }, { day: 'Sat', tickets: 3 }, { day: 'Sun', tickets: 2 }]}>
              <defs><linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" /><XAxis dataKey="day" stroke="#ffffff60" /><YAxis stroke="#ffffff60" />
              <Tooltip contentStyle={{ backgroundColor: '#1e1e2f', border: '1px solid #ffffff20', borderRadius: '8px', color: 'white' }} />
              <Area type="monotone" dataKey="tickets" stroke="#6366f1" fillOpacity={1} fill="url(#colorTickets)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div className="glass-card p-6"><h3 className="text-white font-semibold mb-4">Ticket Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart><Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}>
              {chartData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
            </Pie></PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;