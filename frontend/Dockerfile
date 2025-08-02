FROM node:20

WORKDIR /app

# Copie tudo antes de instalar
COPY . .

# Agora sim: instalar dependências
RUN npm install

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
