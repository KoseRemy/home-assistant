FROM node

WORKDIR /app

COPY . /app

# dockerignore exluded node_modules, so does all necessary downloads, it refers to package.json
RUN npm install 

# ligther version of npm run dev
RUN npm run build

# Does nothing, just a note
EXPOSE 3000

CMD ["npm", "start"]
