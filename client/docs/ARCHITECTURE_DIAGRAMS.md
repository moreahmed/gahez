# 🏗 System Architecture Visualization

This document provides visual representations of the Gahez system architecture to help junior developers understand how everything fits together.

## 📋 Table of Contents
- [High-Level Architecture](#-high-level-architecture)
- [Frontend Architecture](#-frontend-architecture)
- [Component Relationships](#-component-relationships)
- [Data Flow Diagrams](#-data-flow-diagrams)
- [State Management Flow](#-state-management-flow)
- [User Journey Maps](#-user-journey-maps)
- [API Integration Flow](#-api-integration-flow)

## 🏛 High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend (React + TypeScript)"
        A[User Interface]
        B[Components]
        C[State Management]
        D[API Client]
    end
    
    subgraph "Backend Services"
        E[REST API]
        F[Authentication]
        G[Database]
    end
    
    subgraph "External Services"
        H[Google OAuth]
        I[Payment Gateway]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    E --> G
    B --> H
    E --> I
    
    style A fill:#e1f5fe
    style E fill:#f3e5f5
    style H fill:#fff3e0
```

## 🖥 Frontend Architecture

### Overall Structure
```mermaid
graph TD
    subgraph "Public Assets"
        PA[logo.png, favicon.ico]
    end
    
    subgraph "Source Code (src/)"
        subgraph "Entry Points"
            EP1[main.tsx]
            EP2[App.tsx]
        end
        
        subgraph "Features"
            F1[auth/]
            F2[cart/]
            F3[branch/]
            F4[home/]
            F5[order/]
        end
        
        subgraph "Routes"
            R1[Home.tsx]
            R2[Login.tsx]
            R3[Branch.tsx]
            R4[CartOverview.tsx]
        end
        
        subgraph "Utilities"
            U1[api.ts]
            U2[constants.ts]
        end
        
        subgraph "Styles"
            S1[index.css]
            S2[App.css]
        end
    end
    
    EP1 --> EP2
    EP2 --> F1
    EP2 --> F2
    EP2 --> R1
    F1 --> R2
    F2 --> R4
    F3 --> R3
    R1 --> F4
    U1 --> F1
    U1 --> F2
    S1 --> EP1
    
    style EP1 fill:#ffebee
    style F1 fill:#e8f5e8
    style R1 fill:#fff3e0
    style U1 fill:#f3e5f5
```

### Technology Stack Layers
```mermaid
graph LR
    subgraph "Layer 1: Build Tools"
        L1A[Vite]
        L1B[TypeScript]
        L1C[PostCSS]
    end
    
    subgraph "Layer 2: Framework"
        L2A[React 18]
        L2B[React Router]
        L2C[React Hooks]
    end
    
    subgraph "Layer 3: State & Data"
        L3A[Context API]
        L3B[useState/useEffect]
        L3C[Axios HTTP Client]
    end
    
    subgraph "Layer 4: UI & Styling"
        L4A[Tailwind CSS]
        L4B[Iconify React]
        L4C[Responsive Design]
    end
    
    subgraph "Layer 5: Type Safety"
        L5A[TypeScript Interfaces]
        L5B[API Type Definitions]
        L5C[Component Props Types]
    end
    
    L1A --> L2A
    L1B --> L5A
    L2A --> L3A
    L3C --> L5B
    L4A --> L4C
    L5A --> L5C
    
    style L1A fill:#ff9800
    style L2A fill:#4caf50
    style L3A fill:#2196f3
    style L4A fill:#9c27b0
    style L5A fill:#f44336
```

## 🧩 Component Relationships

### Authentication Flow Components
```mermaid
graph TD
    A[App.tsx] --> B[AuthProvider]
    B --> C{User Authenticated?}
    C -->|No| D[Login.tsx]
    C -->|Yes| E[Home.tsx]
    
    D --> F[GoogleLoginButton.tsx]
    F --> G[AuthContext.login()]
    G --> H[API: /auth/login]
    H --> I[Store token & user]
    I --> E
    
    E --> J[ProtectedRoute wrapper]
    J --> K[Dashboard components]
    
    style A fill:#ffebee
    style B fill:#e8f5e8
    style D fill:#fff3e0
    style E fill:#e1f5fe
```

### Cart System Components
```mermaid
graph TD
    A[CartProvider] --> B[CartContext]
    
    subgraph "Cart State"
        C[Branch Cart 1]
        D[Branch Cart 2]
        E[Branch Cart N...]
    end
    
    B --> C
    B --> D
    B --> E
    
    subgraph "Components Using Cart"
        F[Home.tsx - Cart Button]
        G[BranchDetail.tsx - Add Items]
        H[CartOverview.tsx - View All]
        I[BranchCart.tsx - Individual Cart]
    end
    
    B --> F
    B --> G
    B --> H
    B --> I
    
    subgraph "Cart Actions"
        J[addToCart]
        K[removeFromCart]
        L[updateQuantity]
        M[clearBranchCart]
    end
    
    B --> J
    B --> K
    B --> L
    B --> M
    
    style A fill:#f3e5f5
    style B fill:#e1f5fe
    style C fill:#fff3e0
    style F fill:#e8f5e8
```

### Home Dashboard Structure
```mermaid
graph TD
    A[Home.tsx] --> B{isAuthenticated?}
    
    B -->|false| C[WelcomeScreen.tsx]
    B -->|true| D[CustomerDashboard.tsx]
    
    C --> C1[App Logo & Branding]
    C --> C2[Feature Cards]
    C --> C3[Sign In Button]
    
    D --> D1[Welcome Section]
    D --> D2[Quick Actions]
    D --> D3[Tab Navigation]
    
    D2 --> D2A[View Cart Button]
    D2 --> D2B[Order Food Button]
    
    D3 --> D3A[Orders Tab]
    D3 --> D3B[Restaurants Tab]
    D3 --> D3C[Profile Tab]
    
    D3A --> D3A1[OrderCard Components]
    D3B --> D3B1[BranchCard Components]
    D3C --> D3C1[Profile Information]
    
    style A fill:#ffebee
    style C fill:#fff3e0
    style D fill:#e1f5fe
    style D3A1 fill:#e8f5e8
    style D3B1 fill:#f3e5f5
```

## 🔄 Data Flow Diagrams

### User Login Flow
```mermaid
sequenceDiagram
    participant U as User
    participant L as Login Component
    participant AC as AuthContext
    participant API as Backend API
    participant LS as localStorage
    
    U->>L: Enter credentials
    L->>AC: login(email, password)
    AC->>API: POST /auth/login
    API-->>AC: {user, token}
    AC->>LS: Store user & token
    AC->>AC: Update context state
    AC-->>L: Success
    L-->>U: Redirect to Home
    
    Note over U,LS: Authentication Complete
```

### Cart Operations Flow
```mermaid
sequenceDiagram
    participant U as User
    participant BD as Branch Detail
    participant CC as CartContext
    participant LS as localStorage
    participant CO as CartOverview
    
    U->>BD: Click "Add to Cart"
    BD->>CC: addToCart(branchId, item)
    CC->>CC: Update cart state
    CC->>LS: Persist cart data
    CC-->>BD: State updated
    BD-->>U: Show success message
    
    U->>CO: Navigate to cart
    CO->>CC: Get cart data
    CC-->>CO: Return all branch carts
    CO-->>U: Display cart overview
```

### API Data Fetching Flow
```mermaid
sequenceDiagram
    participant C as Component
    participant H as Custom Hook
    participant A as API Client
    participant S as Backend Server
    
    C->>H: Call useApiCall()
    H->>H: Set loading = true
    H->>A: Make HTTP request
    A->>S: Send request with auth
    S-->>A: Return response
    A-->>H: Process response
    H->>H: Set loading = false
    H->>H: Update data state
    H-->>C: Return {data, loading, error}
    C-->>User: Render updated UI
```

## 🗂 State Management Flow

### Context Providers Hierarchy
```mermaid
graph TD
    A[App.tsx] --> B[AuthProvider]
    B --> C[CartProvider]
    C --> D[Router]
    D --> E[Route Components]
    
    subgraph "AuthProvider State"
        F[user: User | null]
        G[token: string | null]
        H[isAuthenticated: boolean]
    end
    
    subgraph "CartProvider State"
        I[carts: BranchCarts]
        J[totalItems: number]
        K[cart methods]
    end
    
    B --> F
    B --> G
    B --> H
    
    C --> I
    C --> J
    C --> K
    
    E --> L[useAuth()]
    E --> M[useCart()]
    
    L --> F
    L --> G
    L --> H
    
    M --> I
    M --> J
    M --> K
    
    style A fill:#ffebee
    style B fill:#e8f5e8
    style C fill:#fff3e0
    style E fill:#e1f5fe
```

### Component State vs Global State
```mermaid
graph LR
    subgraph "Global State (Context)"
        GS1[User Authentication]
        GS2[Shopping Cart]
        GS3[Theme Settings]
    end
    
    subgraph "Component State (useState)"
        CS1[Form Inputs]
        CS2[Loading States]
        CS3[Modal Open/Close]
        CS4[Tab Selection]
        CS5[Error Messages]
    end
    
    subgraph "Server State (API)"
        SS1[Orders List]
        SS2[Branches List]
        SS3[Menu Items]
        SS4[User Profile]
    end
    
    GS1 --> CS1
    GS2 --> CS2
    SS1 --> CS2
    SS2 --> CS2
    
    style GS1 fill:#4caf50
    style CS1 fill:#2196f3
    style SS1 fill:#ff9800
```

## 🗺 User Journey Maps

### New User Journey
```mermaid
journey
    title New User First Visit
    section Discovery
      Visit homepage: 3: User
      See welcome screen: 4: User
      Read app features: 3: User
    section Registration
      Click "Get Started": 5: User
      Choose login method: 4: User
      Complete authentication: 3: User
    section First Use
      See dashboard: 5: User
      Explore restaurants: 4: User
      Browse menu: 4: User
      Add items to cart: 5: User
      Place first order: 5: User
```

### Returning User Journey
```mermaid
journey
    title Returning User Experience
    section Login
      Open app: 5: User
      Auto-login with token: 5: User
    section Dashboard
      View active orders: 4: User
      Check order status: 4: User
    section New Order
      Browse restaurants: 5: User
      Add to existing cart: 4: User
      Checkout quickly: 5: User
```

### Cart Management Journey
```mermaid
journey
    title Multi-Restaurant Cart Experience
    section Restaurant A
      Browse menu: 4: User
      Add items to cart: 5: User
    section Restaurant B
      Switch restaurant: 3: User
      Add different items: 4: User
    section Cart Overview
      View all carts: 5: User
      Manage quantities: 4: User
      Checkout separately: 4: User
```

## 🌐 API Integration Flow

### Frontend-Backend Communication
```mermaid
graph LR
    subgraph "Frontend"
        A[React Components]
        B[API Client (Axios)]
        C[Auth Token Storage]
    end
    
    subgraph "Network"
        D[HTTP Requests]
        E[JSON Responses]
    end
    
    subgraph "Backend"
        F[REST API Endpoints]
        G[Authentication Middleware]
        H[Database]
    end
    
    A --> B
    B --> C
    B --> D
    D --> F
    F --> G
    G --> H
    H --> G
    G --> F
    F --> E
    E --> B
    B --> A
    
    style A fill:#4caf50
    style D fill:#ff9800
    style F fill:#2196f3
```

### API Request Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Loading: API Call Started
    Loading --> Success: Response OK
    Loading --> Error: Response Failed
    Success --> Idle: Data Processed
    Error --> Idle: Error Handled
    Error --> Loading: Retry Request
    
    Success --> CacheData: Cache Response
    CacheData --> Idle
    
    note right of Loading
        Show loading spinner
        Disable user interactions
    end note
    
    note right of Error
        Log error
        Show user message
        Offer retry option
    end note
```

## 📱 Responsive Design Architecture

### Breakpoint Strategy
```mermaid
graph TD
    A[Mobile First Design] --> B[Base Styles]
    B --> C[Mobile: 320px+]
    C --> D[Tablet: 768px+]
    D --> E[Desktop: 1024px+]
    E --> F[Large: 1280px+]
    
    subgraph "Component Adaptations"
        G[Navigation: Tabs → Sidebar]
        H[Cards: Stack → Grid]
        I[Cart: Float → Inline]
        J[Forms: Full → Centered]
    end
    
    C --> G
    D --> H
    D --> I
    E --> J
    
    style A fill:#4caf50
    style C fill:#2196f3
    style D fill:#ff9800
    style E fill:#9c27b0
```

### Component Responsive Behavior
```mermaid
graph LR
    subgraph "Mobile (< 768px)"
        M1[Stack Layout]
        M2[Full Width Buttons]
        M3[Floating Cart]
        M4[Collapsible Menu]
    end
    
    subgraph "Tablet (768px - 1024px)"
        T1[2-Column Grid]
        T2[Inline Actions]
        T3[Side Navigation]
        T4[Modal Dialogs]
    end
    
    subgraph "Desktop (> 1024px)"
        D1[3-Column Grid]
        D2[Hover States]
        D3[Fixed Sidebar]
        D4[Keyboard Navigation]
    end
    
    M1 --> T1
    T1 --> D1
    M2 --> T2
    T2 --> D2
    M3 --> T3
    T3 --> D3
    
    style M1 fill:#4caf50
    style T1 fill:#ff9800
    style D1 fill:#2196f3
```

This visual architecture guide provides junior developers with clear diagrams and flowcharts to understand how the Gahez system works at different levels - from high-level architecture down to specific component interactions and user flows. The visual representations make complex concepts easier to grasp and serve as reference material during development.
