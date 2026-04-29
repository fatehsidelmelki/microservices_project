const USE_MOCK_DATA = true;  // يجب أن تكون true

import axios from 'axios';
import toast from 'react-hot-toast';

// Mock Data (بيانات وهمية)
let mockTickets = [
  {
    id: 1,
    title: 'انقطاع خدمة الإنترنت',
    description: 'الإنترنت مقطوع تماماً منذ صباح اليوم في منطقة الحميز',
    status: 'pending',
    priority: 'high',
    created_at: new Date().toISOString(),
    user: 1
  },
  {
    id: 2,
    title: 'بطء شديد في التحميل',
    description: 'سرعة الإنترنت بطيئة جداً مقارنة بالباقة المشترك فيها',
    status: 'in_progress',
    priority: 'medium',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    user: 1
  },
  {
    id: 3,
    title: 'طلب تركيب جديد',
    description: 'أحتاج تركيب الألياف البصرية في المنزل الجديد',
    status: 'done',
    priority: 'low',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    user: 1
  },
];

let currentUser = null;
let nextTicketId = 4;

// Mock API Handler
const mockApiHandler = async (method, url, data = null) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  console.log(`📦 Mock ${method}:`, url, data);

  // Auth endpoints
  if (url.includes('/token/') && method === 'POST') {
    if (data.username === 'client' && data.password === 'client') {
      currentUser = { id: 1, username: 'client', email: 'client@test.com', user_type: 'client' };
      return { data: { access: 'mock-token', refresh: 'mock-refresh' } };
    }
    if (data.username === 'technician' && data.password === 'technician') {
      currentUser = { id: 2, username: 'technician', email: 'tech@test.com', user_type: 'technician' };
      return { data: { access: 'mock-token', refresh: 'mock-refresh' } };
    }
    throw { response: { status: 401, data: { detail: 'Invalid credentials' } } };
  }

  if (url.includes('/register/') && method === 'POST') {
    currentUser = { id: Date.now(), ...data };
    toast.success('Account created successfully!');
    return { data: currentUser };
  }

  if (url.includes('/me/') && method === 'GET') {
    if (!currentUser) throw { response: { status: 401 } };
    return { data: currentUser };
  }

  // Tickets endpoints
  if (url.includes('/tickets/')) {
    if (method === 'GET') {
      let tickets = [...mockTickets];
      if (currentUser?.user_type === 'client') {
        tickets = tickets.filter(t => t.user === currentUser.id);
      }
      return { data: tickets };
    }
    
    if (method === 'POST') {
      const newTicket = {
        id: nextTicketId++,
        ...data,
        status: 'pending',
        created_at: new Date().toISOString(),
        user: currentUser?.id
      };
      mockTickets.unshift(newTicket);
      toast.success('Ticket created successfully!');
      return { data: newTicket };
    }
    
    if (method === 'PUT' || method === 'PATCH') {
      const id = parseInt(url.split('/').pop());
      const index = mockTickets.findIndex(t => t.id === id);
      if (index !== -1) {
        mockTickets[index] = { ...mockTickets[index], ...data };
        toast.success('Ticket updated successfully!');
        return { data: mockTickets[index] };
      }
    }
    
    if (method === 'DELETE') {
      const id = parseInt(url.split('/').pop());
      mockTickets = mockTickets.filter(t => t.id !== id);
      toast.success('Ticket deleted successfully!');
      return { data: {} };
    }
  }

  return { data: {} };
};

// Real API (غير مستعمل حالياً)
const realApi = axios.create({
  baseURL: 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
});

realApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// API Wrapper
const api = {
  get: async (url) => {
    if (USE_MOCK_DATA) return mockApiHandler('GET', url);
    return realApi.get(url);
  },
  post: async (url, data) => {
    if (USE_MOCK_DATA) return mockApiHandler('POST', url, data);
    return realApi.post(url, data);
  },
  put: async (url, data) => {
    if (USE_MOCK_DATA) return mockApiHandler('PUT', url, data);
    return realApi.put(url, data);
  },
  patch: async (url, data) => {
    if (USE_MOCK_DATA) return mockApiHandler('PATCH', url, data);
    return realApi.patch(url, data);
  },
  delete: async (url) => {
    if (USE_MOCK_DATA) return mockApiHandler('DELETE', url);
    return realApi.delete(url);
  }
};

export default api;