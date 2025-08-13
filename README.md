
# AI Performance Analytics Platform

An advanced platform for real-time evaluation and visualization of AI tool performance metrics, emphasizing prompt effectiveness, sentiment trend analysis, and dynamic cross-platform compatibility.

## 🚀 Features

- **Real-Time Prompt Performance Metrics**: Live tracking of effectiveness, token usage, and response quality
- **Advanced Sentiment Analysis**: ML-powered sentiment trends and insights
- **Dynamic Compatibility Matrix**: Interactive AI model comparison and compatibility
- **Customizable Dashboards**: Personalized analytics widgets and views
- **Enhanced User Management**: Role-based access control with team management
- **Responsive Design**: Modern UI built with Tailwind CSS

## 🛠 Tech Stack

- **Frontend**: Vite + React + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React
- **Routing**: React Router
- **State Management**: React Hooks + Supabase

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd ai-performance-analytics
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your Supabase credentials:

   ```env
   VITE_SUPABASE_URL=your-supabase-project-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Set up Supabase database**

   - Create a new Supabase project
   - Run the SQL commands from `supabase-setup.sql` in your Supabase SQL editor
   - Enable Row Level Security in your database settings

5. **Start the development server**

   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## 🗄 Database Schema

### Tables

- **users**: User profiles with roles and team associations
- **prompts**: Prompt data with performance metrics and sentiment scores
- **ai_models**: AI model information and compatibility data
- **teams**: Team management and member organization

### Features

- Row Level Security (RLS) enabled
- Real-time subscriptions for live updates
- Automatic user profile creation on signup
- Role-based access control (free, premium, admin)

## 🎯 User Roles

- **Free User**: Basic analytics and limited features
- **Premium User**: Advanced analytics and extended features
- **Admin**: Full platform access, user management, and system configuration

## 📊 Key Components

### Dashboard
- Real-time metrics overview
- Interactive charts and visualizations
- Performance statistics cards
- Customizable widget layout

### Prompt Analysis
- Individual prompt performance tracking
- Historical data and trends
- Effectiveness scoring

### Sentiment Analysis
- ML-powered sentiment classification
- Trend analysis over time
- Visual sentiment distribution

### Compatibility Matrix
- AI model comparison grid
- Real-time compatibility updates
- Effectiveness ratings

## 🔐 Security Features

- Email-based authentication via Supabase Auth
- Row-level security policies
- Role-based access control
- Secure API endpoints
- Environment variable protection

## 🚀 Deployment

### Replit Deployment

This project is optimized for Replit deployment:

1. Import your repository to Replit
2. Set up environment variables in Replit Secrets
3. The project will automatically install dependencies
4. Use the Run button to start the development server

### Production Deployment

For production deployment:

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to your hosting platform
3. Ensure environment variables are properly configured
4. Set up your Supabase project for production

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build


### Project Structure

```plaintext
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   ├── charts/         # Chart components
│   └── ...
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
├── types/              # TypeScript type definitions
└── ...
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request


## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, please open an issue on GitHub or contact the development team.

---

Built with ❤️ using React, TypeScript, and Supabase

