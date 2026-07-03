import { 
  User, 
  Category, 
  VendorProfile, 
  Course, 
  Review, 
  PaginatedResponse 
} from './types';

// Resolve the Base API URL. Defaults to the same-origin Express server /api routes.
export const API_BASE_URL = (import.meta as any).env.VITE_API_URL || '/api';

// Simple helper to get token from localStorage
export function getAuthToken(): string | null {
  return localStorage.getItem('skillplus_token');
}

export function setAuthToken(token: string): void {
  localStorage.setItem('skillplus_token', token);
}

export function removeAuthToken(): void {
  localStorage.removeItem('skillplus_token');
  localStorage.removeItem('skillplus_user');
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem('skillplus_user');
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setCurrentUser(user: User): void {
  localStorage.setItem('skillplus_user', JSON.stringify(user));
}

// Global fetch wrapper with automatic bearer token injection
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  } as HeadersInit;

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(url, config);

  if (response.status === 204) {
    return {} as T;
  }

  const json = await response.json();

  if (!response.ok) {
    const errorMsg = json.message || json.errors ? JSON.stringify(json.errors) : `HTTP error! status: ${response.status}`;
    throw new Error(errorMsg);
  }

  return json as T;
}

// -------------------------------------------------------------------------
// PUBLIC ENDPOINTS
// -------------------------------------------------------------------------
export const api = {
  // Authentication
  signUp: (data: any) => apiFetch<{ message: string; user: User; token: string }>('/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  login: (data: any) => apiFetch<{ token: string; user: User }>('/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  adminLogin: (data: any) => apiFetch<{ token: string; user: User }>('/admin/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  adminSignUp: (data: any) => apiFetch<{ message: string; user: User; token: string }>('/admin/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  logout: () => apiFetch<{ message: string }>('/logout', {
    method: 'POST',
  }).then(res => {
    removeAuthToken();
    return res;
  }),

  // Categories
  getCategories: () => apiFetch<Category[]>('/categories'),
  getCategory: (id: number) => apiFetch<Category>(`/categories/${id}`),

  // Vendors / Institutes
  getVendors: () => apiFetch<VendorProfile[]>('/vendors'),

  // Courses
  getCourses: () => apiFetch<PaginatedResponse<Course>>('/courses'),
  getCourse: (slugOrId: string) => apiFetch<{ data: Course }>(`/courses/${slugOrId}`),
  getCourseReviews: (slugOrId: string) => apiFetch<PaginatedResponse<Review>>(`/courses/${slugOrId}/reviews`),

  // -------------------------------------------------------------------------
  // AUTHENTICATED ENDPOINTS
  // -------------------------------------------------------------------------

  // Users
  getUserProfile: (id: number) => apiFetch<User>(`/users/${id}`),
  updateUserProfile: (id: number, data: any) => apiFetch<{ message: string; user: User }>(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Reviews
  addReview: (courseSlugOrId: string, data: { rating: number; comment?: string }) => 
    apiFetch<Review>(`/courses/${courseSlugOrId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getReviewDetails: (id: number) => apiFetch<Review>(`/reviews/${id}`),
  updateReview: (id: number, data: { rating?: number; comment?: string }) => 
    apiFetch<Review>(`/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteReview: (id: number) => apiFetch<void>(`/reviews/${id}`, {
    method: 'DELETE',
  }),

  // Vendor Application Workflow
  setupVendorProfile: (data: any) => apiFetch<{ message: string; vendor: VendorProfile }>('/vendor/setup', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getVendorProfile: () => apiFetch<VendorProfile>('/vendor/profile'),
  updateVendorProfile: (data: any) => apiFetch<{ message: string; vendor: VendorProfile }>('/vendor/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // -------------------------------------------------------------------------
  // VENDOR / CREATOR CHANNELS (v1 Prefix)
  // -------------------------------------------------------------------------
  createCourse: (data: any) => apiFetch<{ message: string; data: Course }>('/v1/courses', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateCourse: (slugOrId: string, data: any) => apiFetch<{ message: string; data: Course }>(`/v1/courses/${slugOrId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteCourse: (slugOrId: string) => apiFetch<{ message: string }>(`/v1/courses/${slugOrId}`, {
    method: 'DELETE',
  }),
  updateBatch: (batchId: number, data: any) => apiFetch<{ message: string; data: any }>(`/v1/batches/${batchId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteBatch: (batchId: number) => apiFetch<{ message: string }>(`/v1/batches/${batchId}`, {
    method: 'DELETE',
  }),

  // -------------------------------------------------------------------------
  // ADMIN CONTROL MANAGEMENT (admin Prefix)
  // -------------------------------------------------------------------------
  adminGetUsers: () => apiFetch<PaginatedResponse<User>>('/admin/users'),
  adminGetUserRole: (userId: number) => apiFetch<{ user_id: number; role: string }>(`/admin/users/${userId}/role`),
  adminUpdateUserRole: (userId: number, roleId: string) => 
    apiFetch<{ message: string; user_id: number; role: string }>(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role_id: roleId }),
    }),
  
  adminCreateCategory: (data: { name: string; icon?: string }) => 
    apiFetch<Category>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  adminUpdateCategory: (id: number, data: any) => 
    apiFetch<Category>(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  adminDeleteCategory: (id: number) => 
    apiFetch<{ message: string }>(`/admin/categories/${id}`, {
      method: 'DELETE',
    }),
  
  adminCreateSubcategory: (catId: number, data: { name: string }) => 
    apiFetch<any>(`/admin/categories/${catId}/subcategories`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  adminUpdateSubcategory: (subId: number, data: any) => 
    apiFetch<any>(`/admin/subcategories/${subId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  adminDeleteSubcategory: (subId: number) => 
    apiFetch<{ message: string }>(`/admin/subcategories/${subId}`, {
      method: 'DELETE',
    }),

  adminApproveVendor: (vendorId: number) => 
    apiFetch<{ message: string }>(`/admin/vendors/${vendorId}/approve`, {
      method: 'PATCH',
    }),
  adminRejectVendor: (vendorId: number) => 
    apiFetch<{ message: string }>(`/admin/vendors/${vendorId}/reject`, {
      method: 'PATCH',
    }),
  
  adminGetReviews: () => apiFetch<PaginatedResponse<Review>>('/admin/reviews'),
  adminSetCourseFeatured: (courseSlugOrId: string, isFeatured: boolean) => 
    apiFetch<{ message: string; data: Course }>(`/admin/setFeatured/${courseSlugOrId}`, {
      method: 'PUT',
      body: JSON.stringify({ is_featured: isFeatured }),
    }),
  adminSetReviewFeatured: (reviewId: number, isFeatured: boolean) => 
    apiFetch<{ message: string; data: Review }>(`/admin/reviews/${reviewId}/setFeatured`, {
      method: 'PUT',
      body: JSON.stringify({ is_featured: isFeatured }),
    }),
  
  // Aliases for component consistency
  createVendorProfile: (data: any) => 
    apiFetch<VendorProfile>('/vendor/setup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  approveVendorProfile: (vendorId: number) => 
    apiFetch<{ message: string }>(`/admin/vendors/${vendorId}/approve`, {
      method: 'PATCH',
    }),
};

// -------------------------------------------------------------------------
// AUTH STATE HELPER WRAPPERS
// -------------------------------------------------------------------------
export async function loginUser(email: string, password: string) {
  const res = await api.login({ email, password });
  setAuthToken(res.token);
  setCurrentUser(res.user);
  return res;
}

export async function registerUser(name: string, email: string, password: string, role: string) {
  const res = await api.signUp({ name, email, password, role_id: role });
  setAuthToken(res.token);
  setCurrentUser(res.user);
  return res;
}

export async function logoutUser() {
  removeAuthToken();
}

