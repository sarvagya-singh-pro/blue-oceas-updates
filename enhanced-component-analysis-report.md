# Enhanced Component Analysis Report
Generated: 2026-07-18T20:32:31.585Z

## Summary
- **Total Components**: 25
- **Using Design Tokens**: 0
- **Using Tailwind**: 22
- **Components with Variants**: 0

## UI Component Patterns


### Button
- **Variants**: 14
- **Consistency Score**: 48/100
- **Design Token Usage**: 0%
- **Has Size Variants**: No
- **Has State Variants**: No
- **Has Intent Variants**: No
- **Common Props**: none
- **Recommended Props**: className, children, onClick, disabled
- **Files**:
  - app/(app)/notifications/page.tsx
  - app/(app)/reports/page.tsx
  - app/(app)/search/page.tsx
  - app/(app)/settings/billing/page.tsx
  - app/(app)/settings/integrations/page.tsx
  - app/(app)/settings/notifications/page.tsx
  - app/(app)/settings/organization/page.tsx
  - app/(app)/settings/profile/page.tsx
  - app/(app)/settings/security/page.tsx
  - app/(auth)/forgot-password/page.tsx
  - app/(auth)/login/page.tsx
  - app/(auth)/register/page.tsx
  - app/(marketing)/page/page.tsx
  - components/layout/sidebar.tsx


### Input
- **Variants**: 8
- **Consistency Score**: 58/100
- **Design Token Usage**: 0%
- **Has Size Variants**: No
- **Has State Variants**: No
- **Has Intent Variants**: No
- **Common Props**: none
- **Recommended Props**: className, children, onClick, disabled, value, onChange, placeholder, name, id
- **Files**:
  - app/(app)/search/page.tsx
  - app/(app)/settings/notifications/page.tsx
  - app/(app)/settings/organization/page.tsx
  - app/(app)/settings/profile/page.tsx
  - app/(app)/settings/security/page.tsx
  - app/(auth)/forgot-password/page.tsx
  - app/(auth)/login/page.tsx
  - app/(auth)/register/page.tsx


### Checkbox
- **Variants**: 2
- **Consistency Score**: 27/100
- **Design Token Usage**: 0%
- **Has Size Variants**: No
- **Has State Variants**: No
- **Has Intent Variants**: No
- **Common Props**: none
- **Recommended Props**: className, children, onClick, disabled, value, onChange, placeholder, name, id
- **Files**:
  - app/(app)/settings/notifications/page.tsx
  - app/(auth)/login/page.tsx


### Textarea
- **Variants**: 1
- **Consistency Score**: 100/100
- **Design Token Usage**: 0%
- **Has Size Variants**: No
- **Has State Variants**: No
- **Has Intent Variants**: No
- **Common Props**: none
- **Recommended Props**: className, children, onClick, disabled, value, onChange, placeholder, name, id
- **Files**:
  - app/(app)/settings/profile/page.tsx


### Card
- **Variants**: 17
- **Consistency Score**: 48/100
- **Design Token Usage**: 0%
- **Has Size Variants**: No
- **Has State Variants**: No
- **Has Intent Variants**: No
- **Common Props**: none
- **Recommended Props**: className, children, onClick, disabled, title, subtitle, footer, padding
- **Files**:
  - app/(app)/company-workspace/page.tsx
  - app/(app)/notifications/page.tsx
  - app/(app)/reports/page.tsx
  - app/(app)/search/page.tsx
  - app/(app)/settings/billing/page.tsx
  - app/(app)/settings/integrations/page.tsx
  - app/(app)/settings/notifications/page.tsx
  - app/(app)/settings/organization/page.tsx
  - app/(app)/settings/profile/page.tsx
  - app/(app)/settings/security/page.tsx
  - app/(auth)/forgot-password/page.tsx
  - app/(auth)/login/page.tsx
  - app/(auth)/register/page.tsx
  - app/(marketing)/faq/page.tsx
  - app/(marketing)/page/page.tsx
  - app/(marketing)/pricing/page.tsx
  - components/layout/sidebar.tsx


### Avatar
- **Variants**: 1
- **Consistency Score**: 100/100
- **Design Token Usage**: 0%
- **Has Size Variants**: No
- **Has State Variants**: No
- **Has Intent Variants**: No
- **Common Props**: children
- **Recommended Props**: className, children, onClick, disabled
- **Files**:
  - components/auth/firebase-auth-provider.tsx


### Table
- **Variants**: 3
- **Consistency Score**: 72/100
- **Design Token Usage**: 0%
- **Has Size Variants**: No
- **Has State Variants**: No
- **Has Intent Variants**: No
- **Common Props**: none
- **Recommended Props**: className, children, onClick, disabled
- **Files**:
  - app/(app)/settings/billing/page.tsx
  - app/(app)/settings/notifications/page.tsx
  - app/(marketing)/pricing/page.tsx


## All Components


### CompanyWorkspacePage
- **Path**: app/(app)/company-workspace/page.tsx
- **Type**: functional
- **Lines**: 96
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### AppLayout
- **Path**: app/(app)/layout.tsx
- **Type**: functional
- **Lines**: 22
- **Props**: children
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: none
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### NotificationsPage
- **Path**: app/(app)/notifications/page.tsx
- **Type**: functional
- **Lines**: 69
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### ReportsPage
- **Path**: app/(app)/reports/page.tsx
- **Type**: functional
- **Lines**: 68
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### SearchPage
- **Path**: app/(app)/search/page.tsx
- **Type**: functional
- **Lines**: 73
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Input, Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### BillingSettingsPage
- **Path**: app/(app)/settings/billing/page.tsx
- **Type**: functional
- **Lines**: 66
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Button, Table, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### IntegrationsSettingsPage
- **Path**: app/(app)/settings/integrations/page.tsx
- **Type**: functional
- **Lines**: 42
- **Props**: none
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### NotificationSettingsPage
- **Path**: app/(app)/settings/notifications/page.tsx
- **Type**: functional
- **Lines**: 51
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Table, Input, Button, Checkbox, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### OrganizationSettingsPage
- **Path**: app/(app)/settings/organization/page.tsx
- **Type**: functional
- **Lines**: 65
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Input, Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### ProfileSettingsPage
- **Path**: app/(app)/settings/profile/page.tsx
- **Type**: functional
- **Lines**: 35
- **Props**: none
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: Input, Textarea, Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### SecuritySettingsPage
- **Path**: app/(app)/settings/security/page.tsx
- **Type**: functional
- **Lines**: 97
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Input, Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### ForgotPasswordPage
- **Path**: app/(auth)/forgot-password/page.tsx
- **Type**: functional
- **Lines**: 77
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Input, Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### AuthLayout
- **Path**: app/(auth)/layout.tsx
- **Type**: functional
- **Lines**: 14
- **Props**: children
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: none
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### LoginPage
- **Path**: app/(auth)/login/page.tsx
- **Type**: functional
- **Lines**: 152
- **Props**: none
- **Variants**: none
- **Complexity**: high
- **UI Primitives**: Input, Button, Checkbox, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### RegisterPage
- **Path**: app/(auth)/register/page.tsx
- **Type**: functional
- **Lines**: 161
- **Props**: none
- **Variants**: none
- **Complexity**: high
- **UI Primitives**: Input, Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### FAQPage
- **Path**: app/(marketing)/faq/page.tsx
- **Type**: functional
- **Lines**: 46
- **Props**: none
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### MarketingLayout
- **Path**: app/(marketing)/layout.tsx
- **Type**: functional
- **Lines**: 8
- **Props**: children
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: none
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### LandingPage
- **Path**: app/(marketing)/page/page.tsx
- **Type**: functional
- **Lines**: 278
- **Props**: none
- **Variants**: none
- **Complexity**: high
- **UI Primitives**: Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### PricingPage
- **Path**: app/(marketing)/pricing/page.tsx
- **Type**: functional
- **Lines**: 78
- **Props**: none
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Table, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### RootLayout
- **Path**: app/layout.tsx
- **Type**: functional
- **Lines**: 30
- **Props**: children
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: none
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### Home
- **Path**: app/page.tsx
- **Type**: functional
- **Lines**: 6
- **Props**: none
- **Variants**: none
- **Complexity**: low
- **UI Primitives**: none
- **Uses Design Tokens**: No
- **Uses Tailwind**: No


### AuthProvider
- **Path**: components/auth/auth-provider.tsx
- **Type**: functional
- **Lines**: 98
- **Props**: children
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: none
- **Uses Design Tokens**: No
- **Uses Tailwind**: No


### FirebaseAuthProvider
- **Path**: components/auth/firebase-auth-provider.tsx
- **Type**: functional
- **Lines**: 140
- **Props**: children
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: Avatar
- **Uses Design Tokens**: No
- **Uses Tailwind**: No


### AppHeader
- **Path**: components/layout/app-header.tsx
- **Type**: functional
- **Lines**: 84
- **Props**: action
- **Variants**: none
- **Complexity**: medium
- **UI Primitives**: none
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


### Sidebar
- **Path**: components/layout/sidebar.tsx
- **Type**: functional
- **Lines**: 234
- **Props**: none
- **Variants**: none
- **Complexity**: high
- **UI Primitives**: Button, Card
- **Uses Design Tokens**: No
- **Uses Tailwind**: Yes


## Recommendations

- **Button** has low consistency (48/100). Create unified component with props: className, children, onClick, disabled
- **Input** has low consistency (58/100). Create unified component with props: className, children, onClick, disabled, value, onChange, placeholder, name, id
- **Checkbox** has low consistency (27/100). Create unified component with props: className, children, onClick, disabled, value, onChange, placeholder, name, id
- **Card** has low consistency (48/100). Create unified component with props: className, children, onClick, disabled, title, subtitle, footer, padding

## Refactoring Priority

1. **Checkbox** (consistency: 27/100, variants: 2)
2. **Button** (consistency: 48/100, variants: 14)
3. **Card** (consistency: 48/100, variants: 17)
4. **Input** (consistency: 58/100, variants: 8)
5. **Table** (consistency: 72/100, variants: 3)
6. **Textarea** (consistency: 100/100, variants: 1)
7. **Avatar** (consistency: 100/100, variants: 1)

## Refactoring Plan


### Checkbox
1. Create unified Checkbox component in `components/ui/checkbox.tsx`
2. Implement props: className, children, onClick, disabled, value, onChange, placeholder, name, id
3. Add TypeScript interfaces for all configurations
7. Replace 2 existing variants with unified component


### Button
1. Create unified Button component in `components/ui/button.tsx`
2. Implement props: className, children, onClick, disabled
3. Add TypeScript interfaces for all configurations
7. Replace 14 existing variants with unified component


### Card
1. Create unified Card component in `components/ui/card.tsx`
2. Implement props: className, children, onClick, disabled, title, subtitle, footer, padding
3. Add TypeScript interfaces for all configurations
7. Replace 17 existing variants with unified component


### Input
1. Create unified Input component in `components/ui/input.tsx`
2. Implement props: className, children, onClick, disabled, value, onChange, placeholder, name, id
3. Add TypeScript interfaces for all configurations
7. Replace 8 existing variants with unified component


### Table
1. Create unified Table component in `components/ui/table.tsx`
2. Implement props: className, children, onClick, disabled
3. Add TypeScript interfaces for all configurations
7. Replace 3 existing variants with unified component


### Textarea
1. Create unified Textarea component in `components/ui/textarea.tsx`
2. Implement props: className, children, onClick, disabled, value, onChange, placeholder, name, id
3. Add TypeScript interfaces for all configurations
7. Replace 1 existing variants with unified component


### Avatar
1. Create unified Avatar component in `components/ui/avatar.tsx`
2. Implement props: className, children, onClick, disabled
3. Add TypeScript interfaces for all configurations
7. Replace 1 existing variants with unified component

