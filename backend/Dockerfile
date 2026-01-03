FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

RUN apt-get update && apt-get install -y curl

COPY . .

EXPOSE 5000

CMD ["sh", "-c", "npm run migrate && npm run seed && npm start"]