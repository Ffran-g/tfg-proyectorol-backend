FROM node:20-alpine
WORKDIR /app

# Necesario para que el motor de Prisma funcione en Alpine
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma

RUN npm install
RUN npx prisma generate

COPY . .

EXPOSE 3000

# Ejecuta migraciones y arranca en modo desarrollo con hot-reload
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx watch src/index.ts"]
