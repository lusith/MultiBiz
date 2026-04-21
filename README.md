# MultiBiz - Business Management Dashboard

A comprehensive multi-business management platform built with Next.js, React, Firebase, and WhatsApp integration. Manage orders, inventory, customers, and analytics all in one place.

## Features

### 📊 Dashboard

- Real-time sales and order analytics
- Key Performance Indicators (KPIs)
- Recent orders overview
- Sales trend charts

### 📦 Order Management

- Complete order list with filtering
- Order details and status tracking
- **WhatsApp Integration** - Send order updates directly to customers
- Payment method tracking
- Order history

### 📋 Inventory Management

- Product catalog with SKU management
- Real-time stock level tracking
- Low stock alerts
- Supplier information
- Add/Edit/Delete products

### 👥 Customer Management

- Customer database with contact information
- Order history per customer
- Spending analytics
- **WhatsApp messaging** - Direct customer communication
- Customer status tracking

### 📈 Analytics

- Sales trends over time
- Revenue and order analysis
- Top products performance
- Sales by category (pie charts)
- Customer metrics and conversion rates

### ⚙️ Settings

- Business information management
- WhatsApp integration configuration
- Notification preferences
- Tax rate and invoice settings
- Currency selection

### 🔐 Authentication

- Email/password login
- Google OAuth integration ready
- Session management

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: React Icons
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Messaging**: Twilio WhatsApp API
- **File Storage**: Firebase Storage

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- Firebase project with Firestore enabled
- Twilio account with WhatsApp sandbox or production number

### Installation

1. **Clone or extract the project**

```bash
cd multibiz
pnpm install
```

2. **Set up environment variables**
   Create a `.env.local` file with your credentials:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=+1234567890
TWILIO_API_KEY=your_api_key
```

3. **Run the development server**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Login Routes

- Business admin login: [http://localhost:3000/login](http://localhost:3000/login)
- Super admin login: [http://localhost:3000/super-admin/login](http://localhost:3000/super-admin/login)

### Default Login

- Email: `admin@example.com`
- Password: `password`

(Note: Customize these in production with Firebase authentication)

## Project Structure

```
├── app/
│   ├── api/
│   │   └── whatsapp/send/route.ts    # WhatsApp API endpoint
│   ├── dashboard/page.tsx             # Main dashboard
│   ├── orders/page.tsx                # Orders management
│   ├── inventory/page.tsx             # Inventory management
│   ├── customers/page.tsx             # Customer management
│   ├── analytics/page.tsx             # Analytics dashboard
│   ├── settings/page.tsx              # Settings page
│   ├── login/page.tsx                 # Login page
│   ├── layout.tsx                     # Root layout
│   ├── page.tsx                       # Root redirect
│   └── globals.css                    # Global styles
├── components/
│   ├── sidebar.tsx                    # Navigation sidebar
│   ├── header.tsx                     # Header with search
│   └── ui/                            # shadcn/ui components
├── lib/
│   ├── firebase.ts                    # Firebase configuration
│   ├── twilio.ts                      # Twilio/WhatsApp helper
│   └── utils.ts                       # Utility functions
└── package.json
```

## Integration Setup Guide

### Firebase Setup

1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Enable Firestore Database
3. Enable Firebase Authentication (Email/Password + Google)
4. Create web app credentials
5. Copy your config and add to `.env.local`

### Firestore Database Schema

```
businesses/
├── {businessId}
│   ├── name: string
│   ├── email: string
│   ├── createdAt: timestamp
│   └── settings: object

orders/
├── {orderId}
│   ├── businessId: string
│   ├── customerId: string
│   ├── amount: number
│   ├── status: string
│   ├── items: array
│   ├── createdAt: timestamp
│   └── whatsappSent: boolean

customers/
├── {customerId}
│   ├── businessId: string
│   ├── name: string
│   ├── email: string
│   ├── phone: string
│   ├── totalOrders: number
│   └── createdAt: timestamp

inventory/
├── {productId}
│   ├── businessId: string
│   ├── name: string
│   ├── sku: string
│   ├── stock: number
│   ├── price: number
│   └── category: string

analytics/
├── {analyticsId}
│   ├── businessId: string
│   ├── date: timestamp
│   ├── sales: number
│   ├── orders: number
│   └── revenue: number
```

### Twilio WhatsApp Setup

1. Create Twilio account at [twilio.com](https://twilio.com)
2. Set up WhatsApp integration (Sandbox or Business Account)
3. Get your Account SID, Auth Token, and WhatsApp number
4. Add to `.env.local`

### Security Rules (Firestore)

````

### Apply Firestore Rules

```bash
firebase deploy --only firestore:rules
````

If needed, target your project explicitly:

```bash
firebase deploy --only firestore:rules --project multibiz-f4474
```

rules_version = '2';
service cloud.firestore {
match /databases/{database}/documents {
// Users can only access their own business data
match /businesses/{businessId} {
allow read, write: if request.auth.uid != null &&
get(/databases/$(database)/documents/businesses/$(businessId)).data.userId == request.auth.uid;
}

    match /orders/{orderId} {
      allow read, write: if request.auth.uid != null;
    }

    match /customers/{customerId} {
      allow read, write: if request.auth.uid != null;
    }

    match /inventory/{productId} {
      allow read, write: if request.auth.uid != null;
    }

}
}

````

## Features Breakdown

### Mobile Responsive
- Fully responsive design
- Mobile-first approach
- Collapsible sidebar on small screens
- Touch-friendly buttons and inputs

### Real-time Updates (Ready for Implementation)
- Firestore listeners for live data
- Real-time analytics updates
- Instant order notifications

### WhatsApp Integration Features
- Send order status updates
- Customer notifications
- Marketing messages
- Support through WhatsApp

## Next Steps for Full Integration

1. **Connect Firebase**
   - Replace mock data with Firestore queries
   - Implement real authentication
   - Set up security rules

2. **Implement WhatsApp API**
   - Configure Twilio credentials
   - Implement actual message sending
   - Track message delivery

3. **Add More Features**
   - Customer segments
   - Email campaigns
   - Automated order processing
   - Inventory forecasting

4. **Deployment**
   - Deploy to Vercel
   - Set up production database
   - Configure environment variables

## Customization

### Changing Colors
Edit the Tailwind classes in components to match your brand:
- Primary: Blue (`bg-blue-600`, `text-blue-600`)
- Success: Green (`bg-green-600`)
- Danger: Red (`bg-red-600`)

### Adding New Pages
1. Create new folder in `app/` directory
2. Add `page.tsx` component
3. Import Sidebar and Header components
4. Update navigation in `components/sidebar.tsx`

### Database Queries
Replace mock data by implementing Firestore queries:

```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const ordersRef = collection(db, 'orders');
const q = query(ordersRef, where('businessId', '==', businessId));
const snapshot = await getDocs(q);
````

## API Routes

### WhatsApp Send Message

- **Endpoint**: `POST /api/whatsapp/send`
- **Body**:
  ```json
  {
    "phoneNumber": "+1234567890",
    "message": "Your order has been shipped!",
    "orderId": "001",
    "customerId": "cust_123"
  }
  ```

## Troubleshooting

### WhatsApp Messages Not Sending

1. Check Twilio credentials in `.env.local`
2. Verify phone number format (include country code)
3. Check Twilio console for error logs
4. Ensure WhatsApp is enabled on Twilio account

### Firebase Connection Issues

1. Verify Firebase project ID and API key
2. Check Firestore security rules
3. Ensure Firebase SDK is properly initialized
4. Check browser console for detailed errors

### Performance Optimization

- Images are optimized with Next.js Image component
- Data fetching uses SWR (to be implemented)
- Charts use Recharts for performance
- Mobile sidebar uses CSS transitions

## Support & Contributing

For issues or questions:

1. Check existing documentation
2. Review Firebase and Twilio docs
3. Check browser console for error messages

## License

MIT License - feel free to use this project for your business.

## Future Enhancements

- [ ] Multi-language support
- [ ] Dark mode toggle
- [ ] Advanced reporting
- [ ] Inventory forecasting
- [ ] Email marketing integration
- [ ] Payment gateway integration
- [ ] Team management
- [ ] API for third-party integrations
