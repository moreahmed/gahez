# 🌐 API Integration Guide

This guide explains how the frontend integrates with the backend API, including endpoints, data flow, and error handling.

## 📋 Table of Contents
- [API Client Setup](#-api-client-setup)
- [Authentication](#-authentication)
- [Available Endpoints](#-available-endpoints)
- [Data Flow Diagrams](#-data-flow-diagrams)
- [Error Handling](#-error-handling)
- [API Patterns](#-api-patterns)
- [Testing API Calls](#-testing-api-calls)

## ⚙️ API Client Setup

### Base Configuration
```typescript
// utils/api.ts
import axios from 'axios';

const api = axios.create({
    baseURL: '/api',        // Proxy to backend (configured in Vite)
    timeout: 10000,         // 10 second timeout
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;
```

### Request Interceptors
```typescript
// Add authentication token to all requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);
```

### Response Interceptors
```typescript
// Handle common response scenarios
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Unauthorized - redirect to login
            localStorage.removeItem('authToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
```

## 🔐 Authentication

### Setting Auth Token
```typescript
export const setAuthToken = (token: string) => {
    if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        localStorage.setItem('authToken', token);
    } else {
        delete api.defaults.headers.common['Authorization'];
        localStorage.removeItem('authToken');
    }
};
```

### Login Flow
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant S as Storage
    
    U->>F: Enter credentials
    F->>A: POST /auth/login
    A-->>F: Return {user, token}
    F->>S: Store token in localStorage
    F->>F: Set auth header
    F-->>U: Redirect to dashboard
```

## 📡 Available Endpoints

### Branch Endpoints

#### GET /api/Branch/all
**Purpose**: Fetch all restaurant branches

```typescript
// Request
const response = await api.get('/Branch/all');

// Response
interface BranchResponse {
    branchId: string;
    latitude: number;
    longitude: number;
    branchAddress: string;
    branchPhoneNumber: string;
    restaurantName: string;
    logoUrl: string;
    isOpen: boolean;
}[]
```

**Usage Example**:
```typescript
const fetchBranches = async () => {
    try {
        setBranchesLoading(true);
        const response = await api.get('/Branch/all');
        
        if (response.status === 200) {
            const branches = response.data as IBranch[];
            setBranches(branches);
        }
    } catch (error) {
        console.error('Error fetching branches:', error);
        setError('Failed to load restaurants');
    } finally {
        setBranchesLoading(false);
    }
};
```

#### GET /api/Branch/{branchId}
**Purpose**: Get specific branch details

```typescript
// Request
const response = await api.get(`/Branch/${branchId}`);

// Response: Single IBranch object with additional menu data
```

### Order Endpoints

#### GET /api/Order/customer
**Purpose**: Get current user's orders

```typescript
// Request (requires authentication)
const response = await api.get('/Order/customer');

// Response
interface OrderResponse {
    orderId: string;
    orderNumber?: number;
    orderDate: string;
    orderStatus: "Queued" | "Ready" | "Completed" | "Cancelled";
    orderType: "Dine In" | "Takeaway" | "Delivery";
    restaurantName: string;
    totalAmount: number;
    items: OrderItem[];
}[]
```

**Usage Example**:
```typescript
const fetchUserOrders = async () => {
    try {
        setAuthToken(token!); // Ensure token is set
        const response = await api.get('/Order/customer');
        
        if (response.status === 200) {
            const orders = response.data as IOrder[];
            
            // Separate active from completed orders
            const active = orders.filter(order => 
                order.orderStatus === "Ready" || order.orderStatus === "Queued"
            );
            const recent = orders.slice(0, 3);
            
            setActiveOrders(active);
            setRecentOrders(recent);
        }
    } catch (error) {
        console.error("Error fetching orders:", error);
    } finally {
        setLoading(false);
    }
};
```

#### POST /api/Order
**Purpose**: Place a new order

```typescript
// Request payload
interface CreateOrderRequest {
    branchId: string;
    orderType: "Dine In" | "Takeaway" | "Delivery";
    items: {
        menuItemId: string;
        quantity: number;
        customizations?: any;
    }[];
    deliveryAddress?: string;
    specialInstructions?: string;
}

// Usage
const placeOrder = async (orderData: CreateOrderRequest) => {
    try {
        const response = await api.post('/Order', orderData);
        return response.data;
    } catch (error) {
        throw new Error('Failed to place order');
    }
};
```

### Menu Endpoints

#### GET /api/Menu/branch/{branchId}
**Purpose**: Get menu items for a specific branch

```typescript
// Request
const response = await api.get(`/Menu/branch/${branchId}`);

// Response
interface MenuResponse {
    categories: {
        categoryId: string;
        categoryName: string;
        items: {
            itemId: string;
            name: string;
            description: string;
            price: number;
            imageUrl?: string;
            isAvailable: boolean;
            customizations?: any[];
        }[];
    }[];
}
```

### Authentication Endpoints

#### POST /api/auth/login
**Purpose**: User login

```typescript
// Request
interface LoginRequest {
    email: string;
    password: string;
}

// Response
interface LoginResponse {
    user: {
        id: string;
        email: string;
        name: string;
    };
    token: string;
    expiresIn: number;
}
```

#### POST /api/auth/google
**Purpose**: Google OAuth login

```typescript
// Request
interface GoogleLoginRequest {
    googleToken: string;
}

// Response: Same as regular login
```

## 📊 Data Flow Diagrams

### Order Lifecycle
```mermaid
graph TD
    A[User adds items to cart] --> B[User clicks 'Place Order']
    B --> C[POST /api/Order]
    C --> D[Order created with status 'Queued']
    D --> E[Kitchen receives order]
    E --> F[Status updates to 'Ready']
    F --> G[Customer notified]
    G --> H[Customer picks up order]
    H --> I[Status updates to 'Completed']
```

### Branch Data Flow
```mermaid
graph TD
    A[User clicks 'Restaurants' tab] --> B[Check if branches loaded]
    B -->|No| C[GET /api/Branch/all]
    B -->|Yes| D[Show cached branches]
    C --> E[Store branches in state]
    E --> F[Render BranchCard components]
    F --> G[User clicks on branch]
    G --> H[Navigate to /branch/:id]
    H --> I[GET /api/Menu/branch/:id]
    I --> J[Show menu items]
```

## ❌ Error Handling

### HTTP Status Codes

| Status | Meaning | Action |
|--------|---------|--------|
| 200 | Success | Process response data |
| 400 | Bad Request | Show validation errors |
| 401 | Unauthorized | Redirect to login |
| 403 | Forbidden | Show "Access denied" |
| 404 | Not Found | Show "Not found" message |
| 500 | Server Error | Show "Something went wrong" |

### Error Handling Pattern
```typescript
const apiCall = async () => {
    try {
        setLoading(true);
        setError(null);
        
        const response = await api.get('/endpoint');
        
        if (response.status === 200) {
            setData(response.data);
        }
    } catch (error: any) {
        // Log error for debugging
        console.error('API Error:', error);
        
        // Handle different error types
        if (error.response) {
            // Server responded with error status
            const status = error.response.status;
            const message = error.response.data?.message || 'An error occurred';
            
            switch (status) {
                case 400:
                    setError('Please check your input and try again');
                    break;
                case 401:
                    setError('Please log in to continue');
                    // Redirect to login
                    break;
                case 404:
                    setError('Requested data not found');
                    break;
                case 500:
                    setError('Server error. Please try again later');
                    break;
                default:
                    setError(message);
            }
        } else if (error.request) {
            // Network error
            setError('Network error. Check your connection');
        } else {
            // Other error
            setError('Something went wrong');
        }
    } finally {
        setLoading(false);
    }
};
```

### Global Error Component
```typescript
// components/ErrorBoundary.tsx
interface ErrorState {
    hasError: boolean;
    error?: Error;
}

class ErrorBoundary extends Component<{}, ErrorState> {
    constructor(props: {}) {
        super(props);
        this.state = { hasError: false };
    }
    
    static getDerivedStateFromError(error: Error): ErrorState {
        return { hasError: true, error };
    }
    
    render() {
        if (this.state.hasError) {
            return (
                <div className="text-center py-12">
                    <Icon icon="mdi:alert-circle" className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-text-primary mb-2">Something went wrong</h2>
                    <p className="text-text-secondary mb-4">Please refresh the page and try again</p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="bg-color-primary text-white px-6 py-3 rounded-lg hover:bg-primary-light transition-colors"
                    >
                        Refresh Page
                    </button>
                </div>
            );
        }
        
        return this.props.children;
    }
}
```

## 🔄 API Patterns

### 1. Loading State Pattern
```typescript
const useApiCall = <T>(apiFunction: () => Promise<T>) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const execute = async () => {
        try {
            setLoading(true);
            setError(null);
            const result = await apiFunction();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };
    
    return { data, loading, error, execute };
};
```

### 2. Caching Pattern
```typescript
// Simple cache for API responses
const cache = new Map();

const getCachedData = async (key: string, apiCall: () => Promise<any>) => {
    if (cache.has(key)) {
        return cache.get(key);
    }
    
    const data = await apiCall();
    cache.set(key, data);
    
    // Clear cache after 5 minutes
    setTimeout(() => cache.delete(key), 5 * 60 * 1000);
    
    return data;
};

// Usage
const branches = await getCachedData('branches', () => api.get('/Branch/all'));
```

### 3. Retry Pattern
```typescript
const apiCallWithRetry = async (apiCall: () => Promise<any>, maxRetries = 3) => {
    let lastError;
    
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await apiCall();
        } catch (error) {
            lastError = error;
            
            // Don't retry on client errors (4xx)
            if (error.response?.status >= 400 && error.response?.status < 500) {
                throw error;
            }
            
            // Wait before retrying (exponential backoff)
            if (i < maxRetries - 1) {
                await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
            }
        }
    }
    
    throw lastError;
};
```

## 🧪 Testing API Calls

### Mocking API Responses
```typescript
// __mocks__/api.ts
export default {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
};

// In tests
import api from '../utils/api';

jest.mock('../utils/api');
const mockedApi = api as jest.Mocked<typeof api>;

test('fetches branches successfully', async () => {
    const mockBranches = [
        { branchId: '1', restaurantName: 'Test Restaurant', isOpen: true }
    ];
    
    mockedApi.get.mockResolvedValue({ status: 200, data: mockBranches });
    
    const branches = await fetchBranches();
    
    expect(mockedApi.get).toHaveBeenCalledWith('/Branch/all');
    expect(branches).toEqual(mockBranches);
});
```

### Integration Testing
```typescript
// Use real API calls in integration tests
test('user can fetch their orders', async () => {
    // Setup: Login user and get token
    const loginResponse = await api.post('/auth/login', {
        email: 'test@example.com',
        password: 'password'
    });
    
    setAuthToken(loginResponse.data.token);
    
    // Test: Fetch orders
    const ordersResponse = await api.get('/Order/customer');
    
    expect(ordersResponse.status).toBe(200);
    expect(Array.isArray(ordersResponse.data)).toBe(true);
});
```

## 🎯 Best Practices

### 1. Type Safety
```typescript
// ✅ Good - Use TypeScript interfaces
interface BranchResponse {
    branchId: string;
    restaurantName: string;
    isOpen: boolean;
}

const response = await api.get<BranchResponse[]>('/Branch/all');

// ❌ Bad - Using any type
const response = await api.get('/Branch/all');
const branches: any = response.data;
```

### 2. Error Boundaries
```typescript
// ✅ Good - Wrap API calls in try-catch
try {
    const response = await api.get('/endpoint');
    return response.data;
} catch (error) {
    console.error('API Error:', error);
    throw new Error('Failed to fetch data');
}

// ❌ Bad - No error handling
const response = await api.get('/endpoint');
return response.data;
```

### 3. Loading States
```typescript
// ✅ Good - Show loading state to user
const [loading, setLoading] = useState(false);

const fetchData = async () => {
    setLoading(true);
    try {
        const data = await api.get('/endpoint');
        setData(data);
    } finally {
        setLoading(false);
    }
};

// ❌ Bad - No loading feedback
const fetchData = async () => {
    const data = await api.get('/endpoint');
    setData(data);
};
```

### 4. Request Cancellation
```typescript
// ✅ Good - Cancel requests when component unmounts
useEffect(() => {
    const abortController = new AbortController();
    
    const fetchData = async () => {
        try {
            const response = await api.get('/endpoint', {
                signal: abortController.signal
            });
            setData(response.data);
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error(error);
            }
        }
    };
    
    fetchData();
    
    return () => abortController.abort();
}, []);
```

This API guide provides junior developers with a comprehensive understanding of how the frontend communicates with the backend, including practical examples, error handling strategies, and best practices for robust API integration.
