FROM node:22
WORKDIR /usr/local/app
COPY package*.json ./
COPY patches ./patches
RUN npm install
COPY . .
EXPOSE 3001
CMD ["npm", "start"]