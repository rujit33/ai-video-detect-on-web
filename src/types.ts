export type UserRole = 'user' | 'vendor' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  icon?: string;
  is_active: boolean;
  subcategories?: Subcategory[];
}

export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  is_active: boolean;
}

export interface VendorProfile {
  id: number;
  user_id: number;
  institute_name: string;
  description: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  map_url?: string;
  logo?: string;
  status: 'pending' | 'approved' | 'rejected';
  verified_at?: string | null;
  user?: User;
}

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Course {
  id: number;
  subcategory_id: number;
  vendor_profile_id: number;
  level: CourseLevel;
  icon: string;
  title: string;
  slug: string;
  duration: string;
  description: string;
  thumbnail: string;
  price: number;
  is_active: boolean;
  is_featured: boolean;
  subcategory?: Subcategory;
  vendorProfile?: VendorProfile;
  batches?: CourseBatch[];
}

export interface CourseBatch {
  id: number;
  course_id: number;
  start_date: string;
  end_date?: string | null;
  available_seats?: number | null;
  batch_time?: string | null;
}

export interface Review {
  id: number;
  course_id: number;
  user_id: number;
  rating: number; // 1 to 5
  comment?: string | null;
  is_featured: boolean;
  created_at?: string;
  user?: {
    id: number;
    name: string;
  };
  course?: {
    id: number;
    title: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
