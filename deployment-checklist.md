
# Deployment Checklist

## Pre-Deployment Setup

### Environment Variables (Replit Secrets)
- [ ] Set `VITE_SUPABASE_URL` in Replit Secrets
- [ ] Set `VITE_SUPABASE_ANON_KEY` in Replit Secrets
- [ ] Set `VITE_ENVIRONMENT=production` in Replit Secrets
- [ ] Set `VITE_API_URL` to your Supabase project URL
- [ ] (Optional) Set `VITE_SENTRY_DSN` for error monitoring
- [ ] (Optional) Set `VITE_GOOGLE_ANALYTICS_ID` for usage analytics
- [ ] (Optional) Set AI API keys if using real AI integration

### Replit Deployment Configuration
- [ ] Verify development workflow is working (`npm run dev`)
- [ ] Build command configured: `npm install && npm run build`
- [ ] Run command configured: `npm run preview -- --host 0.0.0.0 --port 5000`

### Supabase Configuration
- [ ] Run `supabase-setup.sql` in your Supabase SQL editor
- [ ] Verify Row Level Security is enabled
- [ ] Test authentication with a sample account
- [ ] Confirm all tables are created with proper indexes

### Code Review
- [ ] Run `npm run lint` to check for code issues
- [ ] Run `npm run test` to ensure all tests pass
- [ ] Verify all API endpoints are working
- [ ] Test error handling flows

## Deployment Process

### Replit Deployment
1. Open the Deployments tab in Replit
2. Select "Autoscale" deployment type
3. Configure machine power (Start with 0.5 vCPU, 1GB RAM)
4. Set maximum instances to 3 for production
5. Deploy and get the live URL
6. Add the live URL as `VITE_APP_URL` in Replit Secrets
7. Redeploy to include the new environment variable

### Post-Deployment Verification
- [ ] Test user authentication
- [ ] Verify dashboard loads with real data
- [ ] Test prompt analysis functionality
- [ ] Check compatibility matrix updates
- [ ] Verify admin user management works
- [ ] Test error monitoring (check Sentry dashboard)
- [ ] Confirm analytics tracking (check Google Analytics)

## Monitoring Setup

### Error Monitoring
- [ ] Sentry dashboard setup and alerts configured
- [ ] Error logs flowing to database
- [ ] Email notifications for critical errors

### Performance Monitoring
- [ ] Performance metrics collecting
- [ ] Dashboard load times monitored
- [ ] Database query performance tracked

### Analytics
- [ ] Google Analytics tracking page views
- [ ] User actions being tracked
- [ ] Conversion funnels set up

## Maintenance

### Daily Checks
- [ ] Review error logs in admin dashboard
- [ ] Check system health status
- [ ] Monitor user activity metrics

### Weekly Tasks
- [ ] Review performance metrics
- [ ] Analyze user behavior data
- [ ] Update dependencies if needed

### Monthly Tasks
- [ ] Database cleanup (old logs)
- [ ] Security review
- [ ] Performance optimization review
- [ ] User feedback analysis

## Scaling Considerations

### Performance Optimization
- Implement caching for API responses
- Optimize database queries with proper indexing
- Use CDN for static assets
- Implement lazy loading for components

### Monitoring Alerts
- Set up alerts for high error rates
- Monitor response time thresholds
- Track database connection issues
- Alert on high memory/CPU usage

### Backup Strategy
- Daily automated Supabase backups
- Weekly full database exports
- Code repository backups
- Configuration backups
