import React from 'react';
import { motion } from 'framer-motion';
import { FiBell, FiUser, FiSearch } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Topbar = () => {
  const { user } = useAuth();

  return (
    <motion.div
      initial={{ y: -50 }}
      animate={{ y: 0 }}
      className="glass-card mx-4 mt-4 p-4 flex justify-between items-center"
    >
      <div className="flex items-center gap-4 flex-1">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60" />
          <input
            type="text"
            placeholder="Search tickets..."
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-white/10 rounded-xl transition-all">
          <FiBell size={20} className="text-white" />
        </button>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-white font-semibold">{user?.username}</p>
            <p className="text-white/60 text-sm capitalize">{user?.user_type}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
            <FiUser size={20} className="text-white" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Topbar;