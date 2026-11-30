export interface ShopItem {
  _id: string;
  name: string;
  description?: string;
status: "pending" | "active" | "rejected" | "blocked";
  email?: string;
  whatsAppNumber?: string;
  category?: { _id: string; name: string; image?: string } | null;
  subcategories?: { _id: string; name: string; image?: string }[];
  address?: { area?: string; city?: string; pincode?: string; state?: string };
  openingHours?: { open: string; close: string; days: string[] };
  owner?: { _id: string; name: string; email?: string; phone?: string };
  createdAt: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  mrp?: number;
  sellingPrice: number;
  isActive: boolean;
  images?: string[];
  image?: string;
  shop?: { _id: string; name: string } | string;
  category?: { _id: string; name: string } | string;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  image?: string | { url?: string; secure_url?: string };
  category?: string | { _id: string; name: string }; // parent, for subcategories
  createdAt?: string;
}

export interface Reel {
  _id: string;
  caption?: string;
  video?: string | { url?: string; secure_url?: string };
  videoUrl?: string;
  thumbnail?: string | { url?: string; secure_url?: string };
  shop?: { _id: string; name: string } | string;
  product?: { _id: string; name: string } | string;
  views?: number;
  likes?: number;
  createdAt?: string;
}

export interface Inquiry {
  _id: string;
  name?: string;
  phone?: string;
  message?: string;
  status: "new" | "contacted" | "converted";
  user?: { name?: string; phone?: string };
  product?: { _id: string; name: string } | string;
  shop?: { _id: string; name: string } | string;
  createdAt: string;
}