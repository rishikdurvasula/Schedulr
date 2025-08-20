import { ApolloServer } from "apollo-server";
import { typeDefs } from "./schema";
import { resolvers } from "./resolvers";
import "dotenv/config";

const server = new ApolloServer({ typeDefs, resolvers });
const port = Number(process.env.PORT || 4000);
server.listen({ port }).then(({ url }) => console.log(`GraphQL ready at ${url}`));
