# 🔧 Configuration Guide — Replace These Before Running

## server/.env
```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_here

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password

CLIENT_URL=http://localhost:5173
```

## client/.env
```
VITE_API_URL=http://localhost:5000/api
```

## Services to Set Up
1. **MongoDB Atlas** → https://cloud.mongodb.com → Create cluster → Copy connection string
2. **Cloudinary** → https://cloudinary.com → Free account → Dashboard for keys
3. **Gmail App Password** → Google Account → Security → App Passwords

## Run the App
```bash
# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install

# Run both (from root)
cd .. && npm run dev
```
