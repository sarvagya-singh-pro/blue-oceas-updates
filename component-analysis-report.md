
# Component Analysis Report
Generated: 2026-07-18T20:24:22.056Z

## Summary
- **Total Components**: 25
- **Using Design Tokens**: 0
- **Using Tailwind**: 22

## UI Component Patterns


### Button
- **Variants**: 14
- **Consistency Score**: NaN/100
- **Common Props**: none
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


### FormInput
- **Variants**: 8
- **Consistency Score**: NaN/100
- **Common Props**: none
- **Files**:
  - app/(app)/search/page.tsx
  - app/(app)/settings/notifications/page.tsx
  - app/(app)/settings/organization/page.tsx
  - app/(app)/settings/profile/page.tsx
  - app/(app)/settings/security/page.tsx
  - app/(auth)/forgot-password/page.tsx
  - app/(auth)/login/page.tsx
  - app/(auth)/register/page.tsx


## All Components


### CompanyWorkspacePage
- **Path**: app/(app)/company-workspace/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: Briefcase, h2, p, h3, span, Bookmark, Eye


### AppLayout
- **Path**: app/(app)/layout.tsx
- **Type**: functional
- **Props**: children
- **Complexity**: low
- **DOM Elements**: FirebaseAuthProvider, Sidebar, AppHeader, main


### NotificationsPage
- **Path**: app/(app)/notifications/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: h2, button, Icon, p, span


### ReportsPage
- **Path**: app/(app)/reports/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: h3, FileText, p, span, Calendar, button, Download


### SearchPage
- **Path**: app/(app)/search/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: Search, input, kbd, h3, button, p, ArrowRight


### BillingSettingsPage
- **Path**: app/(app)/settings/billing/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: h2, span, p, button, h3, table, thead, tr, th, tbody, td


### IntegrationsSettingsPage
- **Path**: app/(app)/settings/integrations/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: low
- **DOM Elements**: h2, span, button


### NotificationSettingsPage
- **Path**: app/(app)/settings/notifications/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: h2, table, thead, tr, th, tbody, td, p, input, button


### OrganizationSettingsPage
- **Path**: app/(app)/settings/organization/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: h2, form, label, input, button, h3, p, span, Trash2


### ProfileSettingsPage
- **Path**: app/(app)/settings/profile/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: low
- **DOM Elements**: h2, form, label, input, textarea, button


### SecuritySettingsPage
- **Path**: app/(app)/settings/security/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: h2, h3, input, button, p, span, Trash2, Copy


### ForgotPasswordPage
- **Path**: app/(auth)/forgot-password/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: Link, Fish, span, h1, p, form, label, input, button, svg, path, h2


### AuthLayout
- **Path**: app/(auth)/layout.tsx
- **Type**: functional
- **Props**: children
- **Complexity**: low
- **DOM Elements**: FirebaseAuthProvider


### LoginPage
- **Path**: app/(auth)/login/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: high
- **DOM Elements**: Link, Fish, span, h1, p, form, label, input, button, EyeOff, Eye, svg, path, Search


### RegisterPage
- **Path**: app/(auth)/register/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: high
- **DOM Elements**: Link, Fish, span, h1, p, form, label, input, button, EyeOff, Eye, svg, path


### FAQPage
- **Path**: app/(marketing)/faq/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: low
- **DOM Elements**: nav, Link, DollarSign, span, h1, p, h3


### MarketingLayout
- **Path**: app/(marketing)/layout.tsx
- **Type**: functional
- **Props**: children
- **Complexity**: low
- **DOM Elements**: none


### LandingPage
- **Path**: app/(marketing)/page/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: high
- **DOM Elements**: nav, Link, FishSymbol, span, section, h1, p, Bot, h3, Shield, TrendingUp, DollarSign, Briefcase, h2, button, footer, h4


### PricingPage
- **Path**: app/(marketing)/pricing/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: medium
- **DOM Elements**: nav, Link, DollarSign, span, h1, p, table, thead, tr, th, tbody, td


### RootLayout
- **Path**: app/layout.tsx
- **Type**: functional
- **Props**: children
- **Complexity**: low
- **DOM Elements**: html, head, link, body


### Home
- **Path**: app/page.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: low
- **DOM Elements**: none


### AuthProvider
- **Path**: components/auth/auth-provider.tsx
- **Type**: functional
- **Props**: children
- **Complexity**: medium
- **DOM Elements**: void, AuthContextType, User, AuthContext


### FirebaseAuthProvider
- **Path**: components/auth/firebase-auth-provider.tsx
- **Type**: functional
- **Props**: children
- **Complexity**: medium
- **DOM Elements**: void, AuthContextType, User, FirebaseUser, AuthContext


### AppHeader
- **Path**: components/layout/app-header.tsx
- **Type**: functional
- **Props**: action
- **Complexity**: medium
- **DOM Elements**: string, header, nav, Link, span, ChevronRight, h1


### Sidebar
- **Path**: components/layout/sidebar.tsx
- **Type**: functional
- **Props**: none
- **Complexity**: high
- **DOM Elements**: Record, string, aside, Link, Fish, span, button, Search, kbd, nav, Icon, ChevronDown, ChevronRight, LogOut, p


## Recommendations



## Refactoring Priority

1. **Button** (consistency: NaN/100, variants: 14)
2. **FormInput** (consistency: NaN/100, variants: 8)
