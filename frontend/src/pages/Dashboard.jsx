import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FiGrid, 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle,
  FiTrendingUp,
  FiActivity
} from 'react-icons/fi';
import { 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// تأكد من وجود export default
const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    done: 0,
  });
  const [recentTickets, setRecentTickets] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/tickets/');
      const tickets = response.data;
      
      setStats({
        total: tickets.length,
        pending: tickets.filter(t => t.status === 'pending').length,
        inProgress: tickets.filter(t => t.status === 'in_progress').length,
        done: tickets.filter(t => t.status === 'done').length,
      });
      
      setRecentTickets(tickets.slice(0, 5));
    } catch (error) {
      toast.error('Failed to load dashboard data');
      // بيانات تجريبية مؤقتة
      setStats({
        total: 0,
        pending: 0,
        inProgress: 0,
        done: 0,
      });
    }
  };

  const chartData = [
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { name: 'In Progress', value: stats.inProgress, color: '#3b82f6' },
    { name: 'Completed', value: stats.done, color: '#10b981' },
  ];

  const lineChartData = [
    { day: 'Mon', tickets: 4 },
    { day: 'Tue', tickets: 7 },
    { day: 'Wed', tickets: 5 },
    { day: 'Thu', tickets: 9 },
    { day: 'Fri', tickets: 6 },
    { day: 'Sat', tickets: 3 },
    { day: 'Sun', tickets: 2 },
  ];

  const statCards = [
    { title: 'Total Tickets', value: stats.total, icon: FiGrid, color: 'from-blue-500 to-cyan-500', delay: 0 },
    { title: 'Pending', value: stats.pending, icon: FiClock, color: 'from-yellow-500 to-orange-500', delay: 0.1 },
    { title: 'In Progress', value: stats.inProgress, icon: FiActivity, color: 'from-blue-500 to-indigo-500', delay: 0.2 },
    { title: 'Completed', value: stats.done, icon: FiCheckCircle, color: 'from-green-500 to-emerald-500', delay: 0.3 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <h1 className="text-3xl font-bold gradient-text">
          Welcome back, {user?.username || 'User'}! 👋
        </h1>
        <p className="text-white/60 mt-2">
          Here's what's happening with your fiber network today
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: stat.delay }}
            className="glass-card p-6 hover:scale-105 transition-transform duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">{stat.title}</p>
                <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
                <stat.icon size={24} className="text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h3 className="text-white font-semibold mb-4">Ticket Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={lineChartData}>
              <defs>
                <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="day" stroke="#ffffff60" />
              <YAxis stroke="#ffffff60" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e1e2f', 
                  border: '1px solid #ffffff20',
                  borderRadius: '8px',
                  color: 'white'
                }} 
              />
              <Area type="monotone" dataKey="tickets" stroke="#6366f1" fillOpacity={1} fill="url(#colorTickets)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h3 className="text-white font-semibold mb-4">Ticket Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e1e2f', 
                  border: '1px solid #ffffff20',
                  borderRadius: '8px',
                  color: 'white'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Tickets */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card p-6"
      >
        <h3 className="text-white font-semibold mb-4">Recent Tickets</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-left py-3 text-white/60 font-semibold">ID</th>
                <th className="text-left py-3 text-white/60 font-semibold">Title</th>
                <th className="text-left py-3 text-white/60 font-semibold">Status</th>
                <th className="text-left py-3 text-white/60 font-semibold">Created</th>
               </tr>
            </thead>
            <tbody>
              {recentTickets.length > 0 ? (
                recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                    <td className="py-3 text-white">#{ticket.id}</td>
                    <td className="py-3 text-white">{ticket.title}</td>
                    <td className="py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        ticket.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        ticket.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {ticket.status}
                      </span>
                    </td>
                    <td className="py-3 text-white/60">{new Date(ticket.created_at).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-white/60">
                    No tickets found. Create your first ticket!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

// تأكد من وجود هذا السطر
export default Dashboard;