# 🍕 Gahez - Developer Guide for Developers

Welcome to the Gahez restaurant ordering system! This guide will help you understand the project structure, components, and how everything works together.

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Core Concepts](#-core-concepts)
- [Component Architecture](#-component-architecture)
- [State Management](#-state-management)
- [API Integration](#-api-integration)
- [Routing](#-routing)
- [Getting Started](#-getting-started)
- [Common Patterns](#-common-patterns)
- [Troubleshooting](#-troubleshooting)

## 🎯 Project Overview

Gahez is a modern restaurant ordering system built with React and TypeScript. It allows customers to:

- Browse restaurants and their menus
- Add items to cart (organized by branch)
- Place orders
- Track order status
- Manage their profile

```
User Journey Flow:
Login → Browse Restaurants → View Menu → Add to Cart → Place Order → Track Order
```

## 🛠 Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Iconify React
- **HTTP Client**: Axios
- **Routing**: React Router Dom
- **Build Tool**: Vite

## 📁 Project Structure

```
gahez/
├── public/                 # Static assets
│   ├── favicon.ico
│   └── logo.png
├── src/
│   ├── assets/            # Images, fonts, etc.
│   ├── features/          # Feature-based components
│   │   ├── auth/          # Authentication components
│   │   ├── branch/        # Branch-related components
│   │   ├── cart/          # Shopping cart components
│   │   ├── home/          # Home page components
│   │   └── order/         # Order-related components
│   ├── routes/            # Page components
│   ├── utils/             # Utility functions
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # App entry point
│   └── index.css          # Global styles
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
├── tailwind.config.js     # Tailwind config
└── vite.config.ts         # Vite config
```

### 🏗 Feature-Based Architecture

We organize code by features instead of file types:

```
❌ Bad (by file type):
├── components/
├── hooks/
├── types/
└── services/

✅ Good (by feature):
├── features/
│   ├── auth/
│   │   ├── AuthContext.tsx
│   │   ├── GoogleLoginButton.tsx
│   │   └── ProtectedRoute.tsx
│   ├── cart/
│   │   ├── CartContext.tsx
│   │   └── ICartItem.ts
│   └── branch/
│       └── IBranch.ts
```

## 🧠 Core Concepts

### 1. TypeScript Interfaces

We use TypeScript interfaces to define data structures:

```typescript
// IBranch.ts - Defines what a branch looks like
interface IBranch {
    branchId: string;
    latitude: number;
    longitude: number;
    branchAddress: string;
    branchPhoneNumber: string;
    restaurantName: string;
    logoUrl: string;
    isOpen: boolean;
}
```

### 2. React Context for State Management

We use React Context to share data across components:

```typescript
// AuthContext.tsx - Manages user authentication
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Usage in components:
const { user, isAuthenticated, login, logout } = useAuth();
```

### 3. Custom Hooks

We create custom hooks to encapsulate logic:

```typescript
// useAuth hook provides authentication methods
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
```

## 🏗 Component Architecture

### Component Hierarchy

```mermaid
graph TD
    A[App.tsx] --> B[AuthProvider]
    B --> C[CartProvider]
    C --> D[Routes]
    D --> E[Home]
    D --> F[Login]
    D --> G[Branch]
    D --> H[CartOverview]
  
    E --> I[WelcomeScreen]
    E --> J[CustomerDashboard]
    J --> K[OrderCard]
  
    H --> L[BranchCart]
```

### Component Types

1. **Page Components** (`routes/`): Full page components

   - `Home.tsx` - Main dashboard
   - `Login.tsx` - Authentication page
   - `Branch.tsx` - Restaurant page
2. **Feature Components** (`features/`): Reusable components

   - `WelcomeScreen.tsx` - Landing screen for non-authenticated users
   - `CustomerDashboard.tsx` - Main dashboard for authenticated users
   - `OrderCard.tsx` - Displays order information
3. **Context Providers**: Global state management

   - `AuthContext.tsx` - User authentication
   - `CartContext.tsx` - Shopping cart state

## 🗂 State Management

### Authentication State Flow

```mermaid
sequenceDiagram
    participant U as User
    participant L as Login Component
    participant A as AuthContext
    participant API as Backend API
  
    U->>L: Click "Sign In"
    L->>A: login(credentials)
    A->>API: POST /auth/login
    API-->>A: Return user + token
    A->>A: Store in localStorage
    A-->>L: Success
    L-->>U: Redirect to Home
```

### Cart State Management

The cart is organized by branches to handle multi-restaurant ordering:

```typescript
// Cart structure
{
  "branch-1": {
    branchId: "branch-1",
    branchName: "Restaurant A",
    cartItems: [
      { id: "item-1", name: "Pizza", quantity: 2, price: 15.99 }
    ]
  },
  "branch-2": {
    branchId: "branch-2", 
    branchName: "Restaurant B",
    cartItems: [
      { id: "item-2", name: "Burger", quantity: 1, price: 12.99 }
    ]
  }
}
```

## 🌐 API Integration

### API Client Setup

```typescript
// utils/api.ts
import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Proxy to backend
    timeout: 10000,
});

// Add auth token to requests
export const setAuthToken = (token: string) => {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};
```

### API Endpoints

| Endpoint            | Method | Purpose             |
| ------------------- | ------ | ------------------- |
| `/Branch/all`     | GET    | Get all restaurants |
| `/Order/customer` | GET    | Get user's orders   |
| `/auth/login`     | POST   | User authentication |

### Making API Calls

```typescript
// In component
const fetchBranches = async () => {
    try {
        setBranchesLoading(true);
        const response = await api.get('/Branch/all');
        if (response.status === 200) {
            setBranches(response.data as IBranch[]);
        }
    } catch (error) {
        console.error("Error fetching branches:", error);
    } finally {
        setBranchesLoading(false);
    }
};
```

## 🗺 Routing

### Route Structure

```typescript
// App.tsx
<Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/branches" element={<Branch />} />
    <Route path="/branch/:branchId" element={<BranchDetail />} />
    <Route path="/cart-overview" element={<CartOverview />} />
</Routes>
```

### Protected Routes

```typescript
// ProtectedRoute.tsx - Wrapper for authenticated pages
<ProtectedRoute>
    <Dashboard />
</ProtectedRoute>
```

## 🚀 Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd gahez
npm install
```

### 2. Environment Setup

Create `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

### 3. Start Development Server

```bash
npm run dev
```

### 4. Build for Production

```bash
npm run build
```

## 🎨 Styling with Tailwind CSS

### Design System

We use a consistent design system with Tailwind:

```css
/* Custom color variables */
:root {
  --color-primary: #f97316;
  --color-primary-light: #fb923c;
  --bg-secondary: #f8fafc;
  --bg-card: #ffffff;
  --text-primary: #1e293b;
  --text-secondary: #64748b;
}
```

### Common Patterns

```tsx
// Card component pattern
<div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6 hover:shadow-shadow-lg transition-shadow duration-200">
    {/* Content */}
</div>

// Button pattern
<button className="bg-color-primary text-white px-6 py-3 rounded-lg hover:bg-primary-light transition-colors duration-200">
    Click me
</button>
```

## 🔄 Common Patterns

### 1. Loading States

```tsx
{loading ? (
    <div className="text-center py-12">
        <div className="animate-spin w-16 h-16 border-4 border-color-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-text-secondary">Loading...</p>
    </div>
) : (
    <div>{/* Content */}</div>
)}
```

### 2. Empty States

```tsx
{items.length === 0 ? (
    <div className="text-center py-12">
        <Icon icon="mdi:food-off-outline" className="w-16 h-16 text-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-bold text-text-primary mb-2">No items found</h3>
        <p className="text-text-secondary">Try browsing our restaurants</p>
    </div>
) : (
    <div>{/* Items list */}</div>
)}
```

### 3. Conditional Rendering

```tsx
// Show different content based on authentication
{!isAuthenticated ? (
    <WelcomeScreen />
) : (
    <CustomerDashboard />
)}
```

### 4. Error Handling

```tsx
const fetchData = async () => {
    try {
        const response = await api.get('/endpoint');
        setData(response.data);
    } catch (error) {
        console.error("Error:", error);
        // Show error message to user
    } finally {
        setLoading(false);
    }
};
```

## 🐛 Troubleshooting

### Common Issues

1. **"useAuth must be used within an AuthProvider"**

   - Make sure component is wrapped in `<AuthProvider>`
2. **API calls failing**

   - Check if backend is running
   - Verify API endpoints
   - Check network tab in browser dev tools
3. **TypeScript errors**

   - Make sure interfaces match API responses
   - Check for missing imports
4. **Styling not working**

   - Verify Tailwind classes are correct
   - Check if custom CSS variables are defined

### Debugging Tips

1. **Use React Developer Tools**

   - Install browser extension
   - Inspect component state and props
2. **Console Debugging**

   ```typescript
   console.log("Current user:", user);
   console.log("Cart state:", carts);
   ```
3. **Network Debugging**

   - Open browser dev tools → Network tab
   - Check API requests and responses

## 📚 Learning Resources

### React & TypeScript

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Tailwind CSS

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

### Tools

- [Vite Documentation](https://vitejs.dev/)
- [Axios Documentation](https://axios-http.com/docs/intro)

## 🎯 Next Steps

As a junior developer, focus on:

1. **Understanding React Hooks** - useState, useEffect, useContext
2. **TypeScript Basics** - Interfaces, types, proper typing
3. **Component Composition** - How components work together
4. **State Management** - Context API and prop drilling
5. **API Integration** - Making HTTP requests and handling responses

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

---

Happy coding!
