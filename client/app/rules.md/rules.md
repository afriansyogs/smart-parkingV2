# Smart Parking - Development Rules & Guidelines

## 1. Tech Stack

- **Framework**: Next.js
- **Language**: TypeScript (with generics, no `any` type)
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **Component Pattern**: Functional components only

---

## 2. Code Conventions

### Variable & Function Naming
- Variables and functions: `camelCase`
- Types and Interfaces: `PascalCase`
- Constants: `UPPER_SNAKE_CASE` (optional)

**Examples:**
```typescript
// ✅ Correct
const parkingSlot: ParkingSlot;
function calculateDistance() {}
interface UserProfile {}
type VehicleStatus = 'active' | 'inactive';

// ❌ Avoid
const ParkingSlot = ...;
function CalculateDistance() {}
```

### TypeScript Rules
- **No `any` type** - Always use proper typing
- Use **generics** for reusable components and utilities
- Prefer `interface` for object types, `type` for unions/primitives

**Example:**
```typescript
// ✅ Good
interface ApiResponse<T> {
  data: T;
  status: number;
}

function fetchData<T>(endpoint: string): Promise<ApiResponse<T>> {}

// ❌ Avoid
function fetchData(endpoint: string): any {}
```

---

## 3. Folder Structure

### Component-Based Structure
```
app/
├── components/
│   ├── ui/              # Reusable UI components
│   ├── features/        # Feature-specific components
│   └── common/          # Common/shared components
├── pages/               # Page components (Next.js routes)
├── hooks/               # Custom React hooks
├── utils/               # Utility functions
├── types/               # TypeScript type definitions
├── constants/           # Constants and configs
└── services/            # API calls, external services
```

---

## 4. Color Palette

### Base Colors
| Name | Hex | Purpose |
|------|-----|---------|
| Background | `#F4F6F8` | Main background |
| Card Background | `#FFFFFF` | Card/container backgrounds |
| Sidebar Background | `#FCFCFD` | Sidebar background |
| Border | `#E6E8EC` | Borders and dividers |
| Primary Text | `#1F2937` | Main text color |
| Secondary Text | `#6B7280` | Secondary/muted text |

### Accent Colors
| Name | Hex | Purpose |
|------|-----|---------|
| Primary Accent | `#2563EB` | Primary action/emphasis |
| Primary Hover | `#1D4ED8` | Hover state for primary |
| Soft Accent BG | `#EFF6FF` | Light accent background |

### Status Colors
| Status | Hex | Purpose |
|--------|-----|---------|
| Available Slot | `#22C55E` | Available parking spot (green) |
| Occupied Slot | `#EF4444` | Occupied parking spot (red) |
| Warning | `#F59E0B` | Warning alerts (amber) |
| Realtime Indicator | `#06B6D4` | Live/realtime status (cyan) |
| Paid Status | `#10B981` | Payment confirmed (teal) |
| Pending Status | `#F59E0B` | Pending action (amber) |

### Tailwind Configuration
```javascript
// Add to tailwind.config.ts
colors: {
  primary: '#2563EB',
  'primary-hover': '#1D4ED8',
  'surface-bg': '#F4F6F8',
  'card-bg': '#FFFFFF',
  'sidebar-bg': '#FCFCFD',
  'border': '#E6E8EC',
  'text-primary': '#1F2937',
  'text-secondary': '#6B7280',
  'status-available': '#22C55E',
  'status-occupied': '#EF4444',
  'status-warning': '#F59E0B',
  'status-realtime': '#06B6D4',
  'status-paid': '#10B981',
  'status-pending': '#F59E0B',
}
```

---

## 5. Component Guidelines

### Functional Components
- Use only functional components with React hooks
- Prefer custom hooks for reusable logic
- Keep components focused and single-responsibility

**Example:**
```typescript
// ✅ Good
interface ParkingCardProps {
  slotId: string;
  isAvailable: boolean;
}

export const ParkingCard: React.FC<ParkingCardProps> = ({ slotId, isAvailable }) => {
  const [details, setDetails] = React.useState<ParkingDetails | null>(null);

  return (
    <div className="bg-white rounded-lg p-4">
      {/* Component content */}
    </div>
  );
};
```

### Hooks
- Custom hooks should start with `use` prefix
- Keep hooks logic separate from component files if reusable

```typescript
// hooks/useParkingSlot.ts
export function useParkingSlot(slotId: string) {
  const [slot, setSlot] = React.useState<ParkingSlot | null>(null);
  // Hook logic
  return { slot, updateSlot };
}
```

---

## 6. Styling

- Use **Tailwind CSS** for all styling
- Avoid inline styles and CSS modules unless necessary
- Use consistent spacing, sizing, and color tokens

**Example:**
```typescript
// ✅ Good
<div className="bg-card-bg border border-border rounded-lg p-4 shadow-sm">
  <h3 className="text-text-primary font-semibold">Slot A1</h3>
</div>

// ❌ Avoid
<div style={{ backgroundColor: '#fff', padding: '1rem' }}>
```

---

## 7. Best Practices

### Type Safety
- Always define prop types for components
- Use utility types (Pick, Omit, Partial, etc.)
- Define response types for API calls

### Performance
- Use React.memo for expensive components if needed
- Implement proper error boundaries
- Lazy load components when necessary

### Code Organization
- Keep files small and focused
- Separate UI logic from business logic
- Use barrel exports (index.ts) for cleaner imports

---

## 8. File Naming

- **Components**: Use the component name (flexible naming)
- **Utilities**: Descriptive names (e.g., `formatDate.ts`, `calculateDistance.ts`)
- **Types/Interfaces**: Group in `types/` folder or near usage

---

## 9. Imports Organization

```typescript
// Order:
// 1. External imports (React, third-party)
// 2. Internal components
// 3. Internal utilities/types
// 4. Styles/assets

import React from 'react';
import { useRouter } from 'next/navigation';

import { ParkingCard } from '@/components/ParkingCard';
import { useParkingSlot } from '@/hooks/useParkingSlot';
import type { ParkingSlot } from '@/types/parking';
import { calculateDistance } from '@/utils/distance';
```

---

## 10. Environment & Configuration

- Use `.env.local` for local environment variables
- Prefix all env variables with `NEXT_PUBLIC_` if used in browser
- Store sensitive data in server-side only variables

---

## Last Updated
May 24, 2026

---

**Remember**: This is a living document. Update it as project needs evolve!
