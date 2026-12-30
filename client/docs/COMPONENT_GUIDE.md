# 🧩 Component Documentation

This document explains each component in detail with examples and best practices.

## 📁 File Organization

```
src/
├── features/              # Feature-based components
│   ├── auth/             # Authentication components
│   ├── branch/           # Branch/Restaurant components  
│   ├── cart/             # Shopping cart components
│   ├── home/             # Home page components
│   └── order/            # Order management components
└── routes/               # Page-level components
```

## 🔐 Authentication Components

### AuthContext.tsx
**Purpose**: Manages global authentication state

```typescript
// What it provides:
interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

// How to use it:
const { user, isAuthenticated, login, logout } = useAuth();
```

**Key Features**:
- Persists login state in localStorage
- Provides authentication methods to all components
- Automatically redirects on login/logout

### GoogleLoginButton.tsx
**Purpose**: Handles Google OAuth authentication

```tsx
// Usage example:
<GoogleLoginButton 
    onSuccess={(response) => handleGoogleLogin(response)}
    onError={(error) => console.error(error)}
/>
```

### ProtectedRoute.tsx
**Purpose**: Wraps components that require authentication

```tsx
// Usage:
<ProtectedRoute>
    <Dashboard />
</ProtectedRoute>

// If user not logged in → redirects to /login
// If user logged in → shows the component
```

## 🏪 Branch Components

### IBranch.ts
**Purpose**: TypeScript interface for branch data

```typescript
interface IBranch {
    branchId: string;        // Unique identifier
    latitude: number;        // GPS coordinates
    longitude: number;       
    branchAddress: string;   // Physical address
    branchPhoneNumber: string;
    restaurantName: string;  // Display name
    logoUrl: string;         // Logo image URL
    isOpen: boolean;         // Operating status
}
```

**Usage in Components**:
```typescript
const [branches, setBranches] = useState<IBranch[]>([]);
```

## 🛒 Cart Components

### CartContext.tsx
**Purpose**: Manages shopping cart state across the app

```typescript
// Cart structure (organized by branch):
{
  "branch-123": {
    branchId: "branch-123",
    branchName: "Pizza Palace",
    cartItems: [
      {
        id: "item-1",
        name: "Margherita Pizza",
        price: 15.99,
        quantity: 2,
        image: "pizza.jpg",
        description: "Fresh tomatoes and mozzarella"
      }
    ]
  }
}
```

**Available Methods**:
```typescript
const {
    carts,                    // All branch carts
    addToCart,               // Add item to specific branch
    removeFromCart,          // Remove item
    updateQuantity,          // Change item quantity
    clearBranchCart,         // Clear entire branch cart
    getTotalItems,           // Count all items
    getBranchTotal           // Get branch subtotal
} = useCart();
```

**Adding Items Example**:
```typescript
const addPizza = () => {
    addToCart("branch-123", {
        id: "pizza-margherita",
        name: "Margherita Pizza",
        price: 15.99,
        quantity: 1,
        image: "/images/margherita.jpg",
        description: "Classic pizza with fresh ingredients"
    });
};
```

### ICartItem.ts
**Purpose**: Defines structure of cart items

```typescript
interface ICartItem {
    id: string;              // Unique item ID
    name: string;            // Display name
    price: number;           // Item price
    quantity: number;        // How many ordered
    image?: string;          // Optional image URL
    description?: string;    // Optional description
    customizations?: any;    // Optional extras/modifications
}
```

## 🏠 Home Components

### Home.tsx (Main Route)
**Purpose**: Main dashboard page that switches between welcome and dashboard

```mermaid
graph TD
    A[Home.tsx] --> B{User Authenticated?}
    B -->|No| C[WelcomeScreen]
    B -->|Yes| D[CustomerDashboard]
    D --> E[Tab Navigation]
    E --> F[Orders Tab]
    E --> G[Restaurants Tab]
    E --> H[Profile Tab]
```

**Key Features**:
- Authentication check
- Tab navigation system
- Cart integration
- Real-time order updates

### WelcomeScreen.tsx
**Purpose**: Landing page for non-authenticated users

```tsx
// What it shows:
- App logo and branding
- Feature overview cards
- Sign-in call-to-action
- Benefits of using the app
```

**Visual Layout**:
```
┌─────────────────────────────────────┐
│              HEADER WITH LOGIN      │
├─────────────────────────────────────┤
│              APP LOGO               │
│           "Welcome to Gahez"        │
│        App description text         │
├─────────────────────────────────────┤
│   [Order Food] [Track Orders] [♥]   │
│   Feature cards explaining benefits │
├─────────────────────────────────────┤
│           [Get Started]             │
│         Call-to-action button       │
└─────────────────────────────────────┘
```

### CustomerDashboard.tsx
**Purpose**: Main dashboard for authenticated users

**Tab System**:
1. **Orders Tab**: Shows active and recent orders
2. **Restaurants Tab**: Browse available branches
3. **Profile Tab**: User account information

```tsx
// State management:
const [activeTab, setActiveTab] = useState<'orders' | 'branches' | 'profile'>('orders');
const [activeOrders, setActiveOrders] = useState<IOrder[]>([]);
const [recentOrders, setRecentOrders] = useState<IOrder[]>([]);
const [branches, setBranches] = useState<IBranch[]>([]);
```

### OrderCard.tsx
**Purpose**: Displays individual order information

```tsx
// Props interface:
interface OrderCardProps {
    order: IOrder;
    showStatus: boolean;  // Show order status badge or not
}

// Visual elements:
- Restaurant name and logo
- Order number (if available)  
- Order date
- Order type (Dine In/Takeaway/Delivery)
- Status badge (Ready/Being Prepared)
```

**Order Status Styling**:
```typescript
const getStatusConfig = () => {
    if (order.orderStatus === "Ready") {
        return {
            bgColor: "bg-green-100",
            textColor: "text-green-800", 
            icon: "mdi:check-circle"
        };
    } else {
        return {
            bgColor: "bg-yellow-100",
            textColor: "text-yellow-800",
            icon: "mdi:clock-outline"
        };
    }
};
```

## 📄 Route Components

### CartOverview.tsx
**Purpose**: Shows all branch carts and allows navigation to individual carts

```tsx
// What it displays:
- List of all branches with items in cart
- Total items and price per branch
- Quick actions (View Cart, Clear Cart)
- Branch status (Open/Closed)
- Navigation to individual branch carts
```

**Branch Cart Card Layout**:
```
┌─────────────────────────────────────┐
│ 🏪 Restaurant Name        [Open]    │
│ 📍 Address                          │
│ 📞 Phone Number                     │
├─────────────────────────────────────┤
│ Items: 3 • Total: $45.99           │
├─────────────────────────────────────┤
│ [View Cart]  [Clear Cart]          │
└─────────────────────────────────────┘
```

### Login.tsx
**Purpose**: User authentication page

```tsx
// Features:
- Email/password login form
- Google OAuth integration
- Form validation
- Loading states
- Error handling
- Auto-redirect after successful login
```

### Branch.tsx
**Purpose**: Individual restaurant page (route: `/branch/:branchId`)

```tsx
// URL structure:
/branch/branch-123

// What it should show:
- Restaurant details
- Menu categories
- Menu items
- Add to cart functionality
- Restaurant info (hours, location, etc.)
```

## 🎨 Component Patterns

### 1. Loading States Pattern

```tsx
// Standard loading pattern used across components:
{loading ? (
    <div className="text-center py-12">
        <div className="animate-spin w-16 h-16 border-4 border-color-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-text-secondary">Loading...</p>
    </div>
) : (
    <div>
        {/* Your content here */}
    </div>
)}
```

### 2. Empty States Pattern

```tsx
// When no data is available:
{items.length === 0 ? (
    <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-12 text-center">
        <Icon icon="mdi:food-off-outline" className="w-16 h-16 text-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-bold text-text-primary mb-2">No items found</h3>
        <p className="text-text-secondary mb-4">Try browsing our restaurants</p>
        <Link to="/branches" className="...">
            Browse Restaurants
        </Link>
    </div>
) : (
    <div>
        {/* Show items */}
    </div>
)}
```

### 3. Card Component Pattern

```tsx
// Standard card styling used throughout app:
<div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6 hover:shadow-shadow-lg transition-shadow duration-200">
    {/* Card header */}
    <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-text-primary">Title</h3>
        <div className="status-badge">Status</div>
    </div>
    
    {/* Card content */}
    <div className="space-y-2 text-sm">
        <div className="flex items-center text-text-secondary">
            <Icon icon="mdi:icon" className="w-4 h-4 mr-2" />
            Content
        </div>
    </div>
</div>
```

### 4. Button Patterns

```tsx
// Primary button:
<button className="bg-color-primary text-white px-6 py-3 rounded-lg hover:bg-primary-light transition-colors duration-200">
    Primary Action
</button>

// Secondary button:
<button className="bg-bg-card border-2 border-border-light text-text-primary rounded-lg hover:bg-primary hover:text-white hover:border-primary transition-all duration-200">
    Secondary Action
</button>

// Icon button:
<button className="flex items-center justify-center px-4 py-2 ...">
    <Icon icon="mdi:cart" className="w-5 h-5 mr-2" />
    Add to Cart
</button>
```

## 🔄 Data Flow Examples

### Adding Item to Cart Flow

```mermaid
sequenceDiagram
    participant U as User
    participant B as Branch Page
    participant C as CartContext
    participant S as localStorage
    
    U->>B: Click "Add to Cart"
    B->>C: addToCart(branchId, item)
    C->>C: Update cart state
    C->>S: Save to localStorage
    C-->>B: State updated
    B-->>U: Show success feedback
```

### Fetching Orders Flow

```mermaid
sequenceDiagram
    participant D as Dashboard
    participant A as API
    participant UI as User Interface
    
    D->>A: GET /Order/customer
    A-->>D: Return orders array
    D->>D: Filter active orders
    D->>D: Filter recent orders
    D->>UI: Update component state
    UI-->>User: Display orders
```

## 🎯 Best Practices for Components

### 1. Component Naming
```tsx
// ✅ Good - PascalCase, descriptive
const CustomerDashboard = () => { ... }
const OrderCard = () => { ... }

// ❌ Bad - unclear or wrong case
const dashboard = () => { ... }
const Card = () => { ... }
```

### 2. Props Interface
```tsx
// ✅ Good - clear interface
interface OrderCardProps {
    order: IOrder;
    showStatus: boolean;
}

const OrderCard = ({ order, showStatus }: OrderCardProps) => { ... }

// ❌ Bad - no interface
const OrderCard = (props: any) => { ... }
```

### 3. State Management
```tsx
// ✅ Good - specific state with proper typing
const [orders, setOrders] = useState<IOrder[]>([]);
const [loading, setLoading] = useState(false);

// ❌ Bad - generic or untyped state  
const [data, setData] = useState<any>(null);
const [state, setState] = useState({});
```

### 4. Error Handling
```tsx
// ✅ Good - proper error handling
const fetchData = async () => {
    try {
        setLoading(true);
        const response = await api.get('/endpoint');
        setData(response.data);
    } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load data');
    } finally {
        setLoading(false);
    }
};

// ❌ Bad - no error handling
const fetchData = async () => {
    const response = await api.get('/endpoint');
    setData(response.data);
};
```

## 🧪 Testing Components

### Basic Component Test
```typescript
import { render, screen } from '@testing-library/react';
import OrderCard from './OrderCard';

test('displays order information', () => {
    const mockOrder = {
        orderId: '123',
        restaurantName: 'Test Restaurant',
        orderStatus: 'Ready'
    };
    
    render(<OrderCard order={mockOrder} showStatus={true} />);
    
    expect(screen.getByText('Test Restaurant')).toBeInTheDocument();
    expect(screen.getByText('Ready')).toBeInTheDocument();
});
```

This documentation should help junior developers understand how each component works, how they interact with each other, and the patterns used throughout the application. Each section includes practical examples and visual representations to make the concepts easier to grasp.
