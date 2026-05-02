const USE_MOCK_DATA = true  // ← Mettre à false pour utiliser le vrai backend

import axios from 'axios';
import toast from 'react-hot-toast';

// Données mockées (utilisées uniquement si USE_MOCK_DATA = true)
let mockUsers = [
  { id: 1, username: 'client', email: 'client@test.com', password: 'client123', user_type: 'client', first_name: 'Jean', last_name: 'Dupont' },
  { id: 2, username: 'admin', email: 'admin@test.com', password: 'admin123', user_type: 'admin', first_name: 'Admin', last_name: 'System' },
  { id: 3, username: 'technicien', email: 'tech@test.com', password: 'tech123', user_type: 'technician', first_name: 'Pierre', last_name: 'Martin' }
];

let mockTickets = [
  { id: 1, title: 'انقطاع خدمة الإنترنت', description: 'Internet coupé depuis ce matin', status: 'pending', priority: 'high', created_at: new Date().toISOString(), user: 1 },
  { id: 2, title: 'بطء شديد', description: 'Lenteur excessive', status: 'in_progress', priority: 'medium', created_at: new Date(Date.now() - 86400000).toISOString(), user: 1 },
  { id: 3, title: 'Demande installation', description: 'Nouvelle installation fibre', status: 'done', priority: 'low', created_at: new Date(Date.now() - 172800000).toISOString(), user: 1 }
];

let currentUser = null;
let currentTokens = null;
let nextTicketId = 4;
let nextUserId = 4;

// Gestionnaire pour les données mockées
const mockApiHandler = async (method, url, data = null) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  console.log(`📦 Mock ${method}:`, url, data);

  // ==================== AUTHENTIFICATION ====================
  
  // LOGIN (connexion)
  if (url === '/api/token/' && method === 'POST') {
    const { username, password } = data;
    const user = mockUsers.find(u => (u.username === username || u.email === username) && u.password === password);
    
    if (user) {
      currentUser = { ...user };
      delete currentUser.password; // Ne pas envoyer le mot de passe
      
      currentTokens = {
        access: `mock-access-token-${Date.now()}`,
        refresh: `mock-refresh-token-${Date.now()}`
      };
      
      toast.success(`Bienvenue ${user.first_name} ${user.last_name}!`);
      return { 
        data: { 
          access: currentTokens.access, 
          refresh: currentTokens.refresh,
          user: currentUser
        } 
      };
    }
    
    toast.error('Nom d\'utilisateur ou mot de passe incorrect');
    throw { response: { status: 401, data: { detail: 'Invalid credentials' } } };
  }

  // REFRESH TOKEN
  if (url === '/api/token/refresh/' && method === 'POST') {
    if (currentTokens) {
      currentTokens.access = `mock-access-token-${Date.now()}`;
      return { data: { access: currentTokens.access } };
    }
    throw { response: { status: 401, data: { detail: 'Invalid refresh token' } } };
  }

  // REGISTER (inscription)
  if (url === '/api/register/' && method === 'POST') {
    const { username, email, password, password2, first_name, last_name, user_type } = data;
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = mockUsers.find(u => u.username === username || u.email === email);
    if (existingUser) {
      toast.error('Nom d\'utilisateur ou email déjà utilisé');
      throw { response: { status: 400, data: { detail: 'User already exists' } } };
    }
    
    // Vérifier que les mots de passe correspondent
    if (password !== password2) {
      toast.error('Les mots de passe ne correspondent pas');
      throw { response: { status: 400, data: { detail: 'Passwords do not match' } } };
    }
    
    // Créer le nouvel utilisateur
    const newUser = {
      id: nextUserId++,
      username,
      email,
      password, // Dans un vrai système, il faudrait hasher le mot de passe
      first_name: first_name || '',
      last_name: last_name || '',
      user_type: user_type || 'client',
      is_active: true,
      date_joined: new Date().toISOString()
    };
    
    mockUsers.push(newUser);
    
    // Connecter automatiquement l'utilisateur après inscription
    currentUser = { ...newUser };
    delete currentUser.password;
    
    currentTokens = {
      access: `mock-access-token-${Date.now()}`,
      refresh: `mock-refresh-token-${Date.now()}`
    };
    
    toast.success('Compte créé avec succès!');
    return { 
      data: { 
        access: currentTokens.access, 
        refresh: currentTokens.refresh,
        user: currentUser
      } 
    };
  }

  // LOGOUT (déconnexion)
  if (url === '/api/logout/' && method === 'POST') {
    currentUser = null;
    currentTokens = null;
    toast.success('Déconnecté avec succès');
    return { data: { message: 'Logged out successfully' } };
  }

  // GET CURRENT USER (récupérer l'utilisateur actuel)
  if (url === '/api/me/' && method === 'GET') {
    if (!currentUser) {
      throw { response: { status: 401, data: { detail: 'Not authenticated' } } };
    }
    return { data: currentUser };
  }

  // UPDATE USER PROFILE
  if (url.match(/\/api\/users\/\d+\/$/) && method === 'PATCH') {
    if (!currentUser) throw { response: { status: 401 } };
    
    const userId = parseInt(url.split('/')[3]);
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    
    if (userIndex !== -1) {
      mockUsers[userIndex] = { ...mockUsers[userIndex], ...data };
      currentUser = { ...mockUsers[userIndex] };
      delete currentUser.password;
      toast.success('Profil mis à jour');
      return { data: currentUser };
    }
    throw { response: { status: 404, data: { detail: 'User not found' } } };
  }

  // ==================== TICKETS ====================

  // GET ALL TICKETS
  if (url === '/api/tickets/' && method === 'GET') {
    let tickets = [...mockTickets];
    if (currentUser?.user_type === 'client') {
      tickets = tickets.filter(t => t.user === currentUser.id);
    }
    return { data: tickets };
  }

  // GET SINGLE TICKET
  if (url.match(/\/api\/tickets\/\d+\/$/) && method === 'GET') {
    const ticketId = parseInt(url.split('/')[3]);
    const ticket = mockTickets.find(t => t.id === ticketId);
    
    if (!ticket) {
      throw { response: { status: 404, data: { detail: 'Ticket not found' } } };
    }
    
    // Vérifier les permissions
    if (currentUser?.user_type === 'client' && ticket.user !== currentUser.id) {
      throw { response: { status: 403, data: { detail: 'Forbidden' } } };
    }
    
    return { data: ticket };
  }

  // CREATE TICKET
  if (url === '/api/tickets/' && method === 'POST') {
    if (!currentUser) throw { response: { status: 401 } };
    
    const newTicket = { 
      id: nextTicketId++, 
      ...data, 
      status: 'pending', 
      created_at: new Date().toISOString(), 
      user: currentUser.id 
    };
    mockTickets.unshift(newTicket);
    toast.success('Ticket créé avec succès!');
    return { data: newTicket };
  }

  // UPDATE TICKET
  if (url.match(/\/api\/tickets\/\d+\/$/) && method === 'PUT') {
    const ticketId = parseInt(url.split('/')[3]);
    const ticketIndex = mockTickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex === -1) {
      throw { response: { status: 404, data: { detail: 'Ticket not found' } } };
    }
    
    mockTickets[ticketIndex] = { ...mockTickets[ticketIndex], ...data, updated_at: new Date().toISOString() };
    toast.success('Ticket mis à jour');
    return { data: mockTickets[ticketIndex] };
  }

  // DELETE TICKET
  if (url.match(/\/api\/tickets\/\d+\/$/) && method === 'DELETE') {
    const ticketId = parseInt(url.split('/')[3]);
    const ticketIndex = mockTickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex === -1) {
      throw { response: { status: 404, data: { detail: 'Ticket not found' } } };
    }
    
    mockTickets.splice(ticketIndex, 1);
    toast.success('Ticket supprimé');
    return { data: { message: 'Ticket deleted successfully' } };
  }

  return { data: {} };
};

// Configuration de l'API réelle
const realApi = axios.create({ 
  baseURL: 'http://localhost:8001',  // ← Port du auth_service
  headers: { 'Content-Type': 'application/json' } 
});

// Intercepteur pour ajouter le token aux requêtes
realApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer le refresh token
realApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post('http://localhost:8001/api/token/refresh/', {
          refresh: refreshToken
        });
        
        localStorage.setItem('access_token', response.data.access);
        originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
        return realApi(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// API wrapper
const api = {
  get: async (url) => USE_MOCK_DATA ? mockApiHandler('GET', url) : realApi.get(url),
  post: async (url, data) => USE_MOCK_DATA ? mockApiHandler('POST', url, data) : realApi.post(url, data),
  put: async (url, data) => USE_MOCK_DATA ? mockApiHandler('PUT', url, data) : realApi.put(url, data),
  patch: async (url, data) => USE_MOCK_DATA ? mockApiHandler('PATCH', url, data) : realApi.patch(url, data),
  delete: async (url) => USE_MOCK_DATA ? mockApiHandler('DELETE', url) : realApi.delete(url)
};

// Export aussi les constantes utiles
export const API_URL = 'http://localhost:8001';
export default api;