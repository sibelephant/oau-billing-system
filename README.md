# OAU Automated Electricity Billing System

A comprehensive full-stack electricity billing management system designed for Obafemi Awolowo University (OAU) with AI-powered consumption prediction and automated billing features.

## 🚀 Features

### Core Functionality
- **Automated Billing**: Smart meter reading collection and automatic bill generation
- **AI-Powered Predictions**: Deep learning models for consumption forecasting and anomaly detection
- **Multi-Payment Support**: Integration with Nigerian payment gateways (Paystack, bank transfers, USSD, mobile money)
- **Role-Based Access**: Separate interfaces for users and administrators
- **Real-Time Analytics**: Live consumption monitoring and usage insights

### User Features
- Personal dashboard with consumption analytics
- Bill history and payment tracking
- AI-powered usage recommendations
- Multiple payment methods
- Mobile-responsive interface

### Admin Features
- System-wide analytics and reporting
- User management and meter assignment
- AI model performance monitoring
- Revenue tracking and financial reports
- Bulk operations and data export

## 🛠 Technologies Used

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS v4** - Utility-first styling with dark theme
- **Shadcn/ui** - Modern component library
- **Recharts** - Data visualization and charts
- **SWR** - Data fetching and caching

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **PostgreSQL** - Primary database (Neon)
- **JWT** - Authentication and authorization
- **bcrypt** - Password hashing
- **Middleware** - Route protection and request handling

### AI/ML Integration
- **TensorFlow.js** - Client-side machine learning
- **Python/TensorFlow** - Model training and development
- **LSTM Networks** - Time series prediction
- **Anomaly Detection** - Usage pattern analysis

### Payment Processing
- **Paystack** - Nigerian payment gateway
- **Multiple Methods** - Cards, bank transfers, USSD, mobile money, POS

### Infrastructure
- **Vercel** - Deployment and hosting
- **Neon** - Serverless PostgreSQL database
- **Environment Variables** - Secure configuration management

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database (Neon recommended)
- Paystack account for payment processing
- Python 3.8+ (for AI model training)

## 🚀 Quick Start

### 1. Clone and Install
\`\`\`bash
git clone <repository-url>
cd oau-billing-system
npm install
\`\`\`

### 2. Environment Setup
Create a `.env.local` file with:
\`\`\`env
DATABASE_URL=your_neon_database_url
JWT_SECRET=your_jwt_secret_key
PAYSTACK_SECRET_KEY=your_paystack_secret_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

### 3. Database Setup
Run the SQL scripts in order:
\`\`\`bash
# Execute these scripts in your database
scripts/01-create-tables.sql
scripts/02-seed-data.sql
scripts/03-generate-monthly-bills.sql
\`\`\`

### 4. AI Model Training (Optional)
\`\`\`bash
python scripts/ai_model_training.py
\`\`\`

### 5. Start Development Server
\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000` to access the application.

## 📱 Usage

### For Users
1. **Register/Login**: Create account or sign in
2. **Dashboard**: View consumption analytics and recent bills
3. **Pay Bills**: Use multiple payment methods
4. **AI Insights**: Get personalized usage recommendations
5. **Meter Management**: Monitor connected electricity meters

### For Administrators
1. **Admin Panel**: Access via `/admin` route
2. **User Management**: Create, edit, and manage user accounts
3. **System Analytics**: Monitor system-wide performance
4. **AI Model Status**: Track prediction accuracy and model health
5. **Financial Reports**: Generate revenue and payment reports

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Billing
- `GET /api/bills` - Get user bills
- `POST /api/bills/generate` - Generate new bills (admin)
- `GET /api/bills/[id]` - Get specific bill
- `PUT /api/bills/[id]` - Update bill status

### Payments
- `POST /api/payments/initialize` - Initialize payment
- `POST /api/payments/verify` - Verify payment status
- `GET /api/payments/history` - Get payment history

### AI/ML
- `POST /api/ai/predict` - Get consumption predictions
- `GET /api/ai/anomalies` - Detect usage anomalies
- `GET /api/ai/models/performance` - Model performance metrics

### Readings
- `GET /api/readings` - Get meter readings
- `POST /api/readings` - Submit new reading

## 🎨 Design System

The application uses a sophisticated dark theme with purple accents:
- **Primary Colors**: Purple (#8B5CF6, #A855F7)
- **Background**: Dark (#0A0A0A, #1A1A1A)
- **Text**: White and gray variants
- **Accents**: Blue and green for status indicators

## 🔒 Security Features

- JWT-based authentication with HTTP-only cookies
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Protected API routes with middleware
- Input validation and sanitization
- CORS protection

## 🤖 AI/ML Features

### Consumption Prediction
- LSTM neural networks for time series forecasting
- Historical usage pattern analysis
- Seasonal and trend decomposition
- Multi-step ahead predictions

### Anomaly Detection
- Statistical outlier detection
- Pattern deviation analysis
- Real-time monitoring alerts
- Automated notification system

## 📊 Database Schema

Key tables:
- `users` - User accounts and profiles
- `meters` - Electricity meter information
- `readings` - Consumption data points
- `bills` - Generated bills and status
- `payments` - Payment transactions
- `consumption_predictions` - AI model outputs

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Database Migration
Ensure all SQL scripts are executed in your production database before deployment.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation for common solutions

## 🔮 Future Enhancements

- Mobile app development (React Native)
- IoT integration for smart meters
- Advanced ML models for demand forecasting
- Integration with renewable energy sources
- Multi-tenant support for other universities
- Blockchain-based payment verification
