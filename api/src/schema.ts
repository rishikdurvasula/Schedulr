import { gql } from "apollo-server";

export const typeDefs = gql`
  type Section { id: ID!, courseId: ID!, days: Int!, start: String!, end: String!, building: String, room: String }
  type Schedule { id: ID!, name: String!, sections: [Section!]! }
  type GenerateResult { schedules: [Schedule!]!, tookMs: Int! }

  input PrefsInput { earliestStart: String, latestEnd: String, noFridays: Boolean }
  input GenerateInput { courseIds: [ID!]!, prefs: PrefsInput }

  type Query {
    sections(courseId: ID!): [Section!]!
  }

  type Mutation {
    generate(input: GenerateInput!): GenerateResult!
    saveSchedule(name: String!, sectionIds: [ID!]!): Schedule!
  }
`;
