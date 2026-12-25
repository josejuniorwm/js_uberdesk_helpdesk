# ==========================================
# IMAGEM BASE (Node.js 20 LTS)
# ==========================================
# A variante "alpine" é uma distribuição Linux ultraleve,
# ideal para manter o container rápido e pequeno.
FROM node:20-alpine

# Define a pasta padrão de trabalho dentro do container
WORKDIR /app

# ==========================================
# INSTALAÇÃO DE DEPENDÊNCIAS (COM CACHE)
# ==========================================
# Copiamos primeiro apenas os arquivos de manifesto de pacotes.
# Assim, o Docker reaproveita o cache do "npm install" nos próximos builds
# enquanto você não instalar nenhuma biblioteca nova.
COPY package*.json ./

# Instala todas as dependências do NestJS dentro do container
RUN npm install

# ==========================================
# CÓDIGO-FONTE E EXECUÇÃO
# ==========================================
# Copia o restante do código da pasta backend/ para dentro de /app
COPY . .

# Documenta que a API NestJS escuta na porta 3000
EXPOSE 3000

# Sobe o NestJS em modo de desenvolvimento com watch (Hot Reload):
# toda vez que você salvar um arquivo no VS Code, a API reinicia sozinha
CMD ["npm", "run", "start:dev"]