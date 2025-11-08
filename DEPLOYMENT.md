# CalendarApp - Deployment Guide

## 🚀 Production Deployment

### Prerequisites
- Node.js v18+ installed on server
- MongoDB instance (Atlas cloud or self-hosted)
- Git for version control

## Deployment Options

### Option 1: Heroku Deployment

#### Backend
1. Create Heroku account at https://www.heroku.com/
2. Install Heroku CLI
3. Navigate to backend directory:
   ```bash
   cd backend
   heroku create your-calendar-backend
   heroku config:set MONGODB_URI=your_mongodb_connection_string
   git push heroku main
   ```

#### Frontend
1. In Angular build output, create Procfile in root:
   ```
   web: npm run start
   ```
2. Update backend `.env` with deployed URL:
   ```
   NODE_ENV=production
   ```

### Option 2: AWS Deployment

#### Using Elastic Beanstalk
1. Install AWS CLI
2. Initialize EB:
   ```bash
   eb init -p node.js-18 calendar-app
   eb create production
   ```
3. Set environment variables:
   ```bash
   eb setenv MONGODB_URI=your_mongodb_uri NODE_ENV=production
   ```
4. Deploy:
   ```bash
   eb deploy
   ```

#### Using EC2
1. Launch Ubuntu 20.04 instance
2. Connect and run:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   git clone your-repo
   cd calendar-app
   npm install
   npm run build
   npm start
   ```

### Option 3: Docker Deployment

1. Create Dockerfile in root:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY backend ./backend
COPY frontend ./frontend

WORKDIR /app/backend
RUN npm install
RUN npm run build

WORKDIR /app
ENV NODE_ENV=production
EXPOSE 5000

CMD ["npm", "start"]
```

2. Build and run:
```bash
docker build -t calendar-app .
docker run -p 5000:5000 -e MONGODB_URI=your_uri calendar-app
```

### Option 4: Manual Server Deployment

1. SSH into server
2. Install dependencies:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs git
   ```

3. Clone repository:
   ```bash
   git clone your-repo
   cd calendar-app
   ```

4. Install and build:
   ```bash
   npm install
   cd backend && npm install && npm run build && cd ..
   cd frontend && npm install && npm run build && cd ..
   ```

5. Create systemd service:
   ```bash
   sudo nano /etc/systemd/system/calendar-app.service
   ```
   
   Add:
   ```ini
   [Unit]
   Description=Calendar App
   After=network.target
   
   [Service]
   Type=simple
   User=www-data
   WorkingDirectory=/home/username/calendar-app
   ExecStart=/usr/bin/node /home/username/calendar-app/dist/server.js
   Restart=on-failure
   RestartSec=10
   Environment="NODE_ENV=production"
   Environment="MONGODB_URI=your_mongodb_uri"
   Environment="PORT=5000"
   
   [Install]
   WantedBy=multi-user.target
   ```

6. Start service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable calendar-app
   sudo systemctl start calendar-app
   ```

## Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/calendar_app
BUFFER_TIME=15
WORKING_HOURS_START=9
WORKING_HOURS_END=17
```

## SSL/TLS Setup

### Using Let's Encrypt with Nginx
1. Install Nginx:
   ```bash
   sudo apt-get install nginx
   ```

2. Create config:
   ```bash
   sudo nano /etc/nginx/sites-available/calendar-app
   ```
   
   Add:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

3. Enable and install SSL:
   ```bash
   sudo ln -s /etc/nginx/sites-available/calendar-app /etc/nginx/sites-enabled/
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

## Performance Optimization

### Frontend Build
```bash
cd frontend
npm run build -- --optimization --aot --prod
```

### Backend Optimization
1. Enable compression:
   ```typescript
   import compression from 'compression';
   app.use(compression());
   ```

2. Use database indexes:
   - Already configured in Event model

3. Add caching headers:
   ```typescript
   app.use(express.static('dist', {
     maxAge: '1d',
     etag: false
   }));
   ```

## Monitoring

### Error Tracking
- Sentry: Add to backend for error tracking
- New Relic: Monitor application performance

### Logging
```bash
# View logs (systemd)
sudo journalctl -u calendar-app -f
```

## Database Backup

### MongoDB Atlas
- Automatic backups enabled by default
- Manual backup:
  ```bash
  mongodump --uri "mongodb+srv://..." --out backup/
  ```

## Scaling

1. **Horizontal Scaling**: Deploy multiple instances behind load balancer
2. **Database**: Upgrade MongoDB tier if needed
3. **CDN**: Use CloudFront for static assets
4. **Caching**: Implement Redis for session management

## Troubleshooting

### Application Won't Start
```bash
# Check logs
sudo journalctl -u calendar-app -n 50
npm start  # Run directly to see errors
```

### MongoDB Connection Error
- Verify connection string
- Check IP whitelist in MongoDB Atlas
- Ensure network connectivity

### High Memory Usage
- Check for memory leaks: `npm install clinic`
- Monitor with: `clinic doctor -- node dist/server.js`

## Rollback Strategy

1. Keep previous builds tagged:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. Rollback to previous version:
   ```bash
   git checkout v1.0.0
   npm run build
   npm start
   ```

## Health Checks

Endpoint for monitoring:
```
GET /health
```

Returns:
```json
{
  "status": "OK"
}
```

Use in load balancer health check configuration.

---

**Ready to deploy? Follow one of the options above and your calendar app will be live! 🎉**
