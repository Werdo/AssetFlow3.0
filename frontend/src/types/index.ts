// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'user';
  phone?: string;
  avatar?: string;
  active: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'manager' | 'user';
  phone?: string;
}

// Article types
export interface Article {
  _id: string;
  code: string;
  name: string;
  description?: string;
  family?: Family | string;
  barcode?: string;
  sku?: string;
  unitOfMeasure: string;
  unitPrice: number;
  costPrice: number;
  taxRate: number;
  minStock: number;
  maxStock: number;
  reorderPoint: number;
  images?: string[];
  specifications?: Record<string, any>;
  tags?: string[];
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Family types
export interface Family {
  _id: string;
  code: string;
  name: string;
  description?: string;
  parentFamily?: Family | string | null;
  level: number;
  path: string[];
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
  children?: Family[];
  articles?: Article[];
}

// Client types
export interface Client {
  _id: string;
  code: string;
  name: string;
  type: 'company' | 'individual';
  taxId?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  contactPerson?: string;
  creditLimit?: number;
  paymentTerms?: number;
  notes?: string;
  tags?: string[];
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Warehouse types
export interface Warehouse {
  _id: string;
  code: string;
  name: string;
  description?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  manager?: User | string;
  phone?: string;
  email?: string;
  capacity?: number;
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Location types
export interface Location {
  _id: string;
  warehouse: Warehouse | string;
  code: string;
  name: string;
  type: 'shelf' | 'rack' | 'bin' | 'zone' | 'other';
  aisle?: string;
  row?: string;
  level?: string;
  capacity?: number;
  description?: string;
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Stock types
export interface StockMovement {
  type: 'in' | 'out' | 'adjustment' | 'transfer' | 'delivery_in' | 'delivery_out';
  quantity: number;
  reason?: string;
  notes?: string;
  performedBy?: User | string;
  date: Date;
}

export interface Stock {
  _id: string;
  article: Article | string;
  warehouse: Warehouse | string;
  location?: Location | string | null;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  movements: StockMovement[];
  lastCountDate?: Date;
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Lot types
export interface Lot {
  _id: string;
  lotNumber: string;
  article: Article | string;
  warehouse: Warehouse | string;
  location?: Location | string;
  initialQuantity: number;
  currentQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  manufacturingDate?: Date;
  expirationDate?: Date;
  receivedDate: Date;
  supplier?: string;
  batchInfo?: Record<string, any>;
  status: 'active' | 'depleted' | 'expired' | 'recalled';
  blocked: boolean;
  blockReason?: string;
  notes?: string;
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// DeliveryNote types
export interface DeliveryNoteItem {
  article: Article | string;
  quantity: number;
  unitPrice?: number;
  discount?: number;
  taxRate?: number;
  notes?: string;
}

export interface DeliveryNote {
  _id: string;
  deliveryNoteNumber: string;
  type: 'inbound' | 'outbound';
  warehouse: Warehouse | string;
  client?: Client | string;
  supplier?: string;
  date: Date;
  dueDate?: Date;
  items: DeliveryNoteItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  status: 'pending' | 'approved' | 'processed' | 'cancelled';
  approvedBy?: User | string;
  approvedDate?: Date;
  processedDate?: Date;
  notes?: string;
  attachments?: string[];
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Deposit types
export interface Deposit {
  _id: string;
  depositNumber: string;
  client: Client | string;
  amount: number;
  date: Date;
  paymentMethod: 'cash' | 'transfer' | 'check' | 'card' | 'other';
  reference?: string;
  verified: boolean;
  verifiedBy?: User | string;
  verifiedDate?: Date;
  notes?: string;
  attachments?: string[];
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Invoice types
export interface InvoiceItem {
  article: Article | string;
  description?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  subtotal: number;
  taxAmount: number;
  total: number;
}

export interface InvoicePayment {
  amount: number;
  date: Date;
  method: 'cash' | 'transfer' | 'check' | 'card' | 'other';
  reference?: string;
  deposit?: Deposit | string;
  notes?: string;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  client: Client | string;
  deliveryNote?: DeliveryNote | string;
  date: Date;
  dueDate: Date;
  items: InvoiceItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  payments: InvoicePayment[];
  paidAmount: number;
  balanceDue: number;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';
  notes?: string;
  terms?: string;
  attachments?: string[];
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// Settings types
export interface Settings {
  _id: string;
  category: string;
  key: string;
  value: any;
  description?: string;
  dataType: 'string' | 'number' | 'boolean' | 'object' | 'array';
  isPublic: boolean;
  active: boolean;
  createdBy?: User | string;
  updatedBy?: User | string;
  createdAt: Date;
  updatedAt: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiListResponse<T> {
  success: boolean;
  data?: PaginatedResponse<T>;
  message?: string;
  error?: string;
}

// Query params
export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  active?: boolean | string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: any;
}

// Auth types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}
