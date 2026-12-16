export type UserRole = 'customer' | 'admin';

export type ProductType =
  | 'ebook'
  | 'video_course'
  | 'audio_course'
  | 'audiobook'
  | 'guide_doc'
  | 'bundle';

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded';

export type DeliveryStatus = 'pending' | 'processing' | 'delivered' | 'failed';

export type PaymentStatus =
  | 'initiated'
  | 'pending'
  | 'approved'
  | 'declined'
  | 'cancelled'
  | 'refunded';

export type ConversationStatus = 'open' | 'pending_admin' | 'answered' | 'resolved';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  preferred_language: 'fr' | 'en';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_name: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  short_description: string | null;
  description: string;
  benefits: string[];
  detailed_content: string | null;
  author_name: string;
  product_type: ProductType;
  price: number;
  compare_at_price: number | null;
  currency: string;
  cover_image_url: string | null;
  duration_label: string | null;
  is_published: boolean;
  is_featured: boolean;
  is_popular: boolean;
  is_new: boolean;
  sales_count: number;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  sort_order: number;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  media_type: 'video' | 'audio';
  video_provider: string | null;
  video_asset_id: string | null;
  audio_storage_bucket: string | null;
  audio_storage_path: string | null;
  duration_seconds: number;
  is_preview: boolean;
  sort_order: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  customer_email: string;
  customer_name: string;
  subtotal_amount: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
  status: OrderStatus;
  delivery_status: DeliveryStatus;
  paid_at: string | null;
  delivered_at: string | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  visitor_name: string;
  visitor_email: string;
  customer_id: string | null;
  product_id: string | null;
  subject: string | null;
  status: ConversationStatus;
  unread_for_admin: boolean;
  unread_for_visitor: boolean;
  last_message_at: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_type: 'visitor' | 'admin';
  sender_name: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  store_name: string;
  slogan: string;
  logo_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  whatsapp_number: string | null;
  address_text: string | null;
  default_currency: string;
  fedapay_mode: 'sandbox' | 'live';
  social_links: {
    tiktok?: string;
    youtube?: string;
    facebook?: string;
    whatsapp?: string;
    instagram?: string;
  };
  about_summary: string | null;
  google_analytics_id: string | null;
}
