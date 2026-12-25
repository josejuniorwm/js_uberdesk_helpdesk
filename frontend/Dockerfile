# ==========================================
# IMAGEM BASE (Node.js 20 LTS Alpine)
# ==========================================
FROM node:20-alpine

# Define a pasta padrão de trabalho dentro do container
WORKDIR /app

# ==========================================
# INSTALAÇÃO DE DEPENDÊNCIAS (COM CACHE)
# ==========================================
# Copia os manifestos primeiro para o Docker reaproveitar o cache do npm install
COPY package*.json ./
RUN npm install

# ==========================================
# CÓDIGO-FONTE E EXECUÇÃO
# ==========================================
COPY . .

# Documenta que o servidor de desenvolvimento do Vite usa a porta 5173
EXPOSE 5173

# O parâmetro "-- --host" é OBRIGATÓRIO dentro do Docker:
# Por padrão, o Vite só aceita conexões de dentro do próprio container (127.0.0.1).
# Com "--host", ele escuta em 0.0.0.0 e libera o acesso para o seu navegador em localhost:5173.
CMD ["npm", "run", "dev", "--", "--host"]