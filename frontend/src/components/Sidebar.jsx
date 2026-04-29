import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FiHome, 
  FiTruck,  // بدلاً من FiTicket
  FiUsers, 
  FiLogOut,
  FiActivity 
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/tickets', icon: FiTruck, label: 'Tickets' },  // تم التصحيح
  ];

  if (user?.user_type === 'technician') {
    menuItems.push({ path: '/clients', icon: FiUsers, label: 'Clients' });
  }

  return (
    <motion.div 
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      className="w-72 glass-card m-4 rounded-2xl flex flex-col"
    >
      <div className="p-6 border-b border-white/20">
        <h1 className="text-2xl font-bold gradient-text">Connect Fibre</h1>
        <p className="text-white/60 text-sm mt-1">Fiber Management System</p>
      </div>

      <nav className="flex-1 p-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all duration-300 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-white/20'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/20">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-red-500/20 hover:text-red-400 transition-all duration-300 w-full"
        >
          <FiLogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;