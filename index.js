import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import usuarios from "./models/Usuario.js";

const app = express();



// Esquema GraphQL
const typeDefs = `#graphql
  type Usuario {
    id: ID!
    nombre: String!
    apellido: String!
    correo: String!
  }

  type Query {
    usuarios: [Usuario]
    usuario(id: ID!): Usuario
  }

  type Mutation {
    crearUsuario(nombre: String!, apellido: String!, correo: String!): Usuario
    eliminarUsuario(id: ID!): String
  }
`;

// Funciones que responden las consultas
const resolvers = {
  Query: {
    usuarios: () => usuarios,

    usuario: (_, { id }) => {
      return usuarios.find((usuario) => usuario.id === id);
    },
  },

  Mutation: {
    crearUsuario: (_, { nombre, apellido, correo }) => {
      const nuevoUsuario = {
        id: String(usuarios.length + 1),
        nombre,
        apellido,
        correo,
      };

      usuarios.push(nuevoUsuario);
      return nuevoUsuario;
    },

    eliminarUsuario: (_, { id }) => {
      const index = usuarios.findIndex((usuario) => usuario.id === id);

      if (index === -1) {
        return "Usuario no encontrado";
      }

      usuarios.splice(index, 1);
      return "Usuario eliminado correctamente";
    },
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

await server.start();

app.use(
  "/graphql",
  cors(),
  express.json(),
  expressMiddleware(server)
);

app.listen(4000, () => {
  console.log("Servidor listo en http://localhost:4000/graphql");
});