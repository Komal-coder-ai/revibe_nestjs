# Installation script for Revibe Instagram Clone
# Run this script to install all required dependencies

Write-Host "🚀 Installing Revibe - Instagram Clone Dependencies" -ForegroundColor Cyan
Write-Host ""

# Install production dependencies
Write-Host "📦 Installing production dependencies..." -ForegroundColor Yellow
npm install @nestjs/mongoose mongoose @nestjs/jwt @nestjs/passport passport passport-jwt @nestjs/config @nestjs/swagger bcrypt class-validator class-transformer

# Install development dependencies
Write-Host ""
Write-Host "🔧 Installing development dependencies..." -ForegroundColor Yellow
npm install -D @types/bcrypt @types/passport-jwt

Write-Host ""
Write-Host "✅ All dependencies installed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Cyan
Write-Host "1. Copy .env.example to .env: cp .env.example .env" -ForegroundColor White
Write-Host "2. Update .env with your configuration" -ForegroundColor White
Write-Host "3. Start MongoDB: docker run -d -p 27017:27017 --name mongodb mongo:latest" -ForegroundColor White
Write-Host "4. Run the app: npm run start:dev" -ForegroundColor White
Write-Host "5. Access Swagger docs: http://localhost:3000/api/docs" -ForegroundColor White
Write-Host ""
