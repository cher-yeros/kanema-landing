import { gql } from "@apollo/client";

import { USER_FIELDS } from "@/lib/auth-graphql";

export const MY_PROFILE_QUERY = gql`
  query MyProfile {
    me {
      ...UserFields
    }
    myCommunityJoin {
      id
      slug
      username
      status
      full_name
      email
      gender
      phone
      city
      role
      interests
      portfolio_url
      message
      avatar_url
      cover_url
      is_featured
      createdAt
      updatedAt
    }
  }
  ${USER_FIELDS}
`;

export const UPDATE_MY_IDENTITY = gql`
  mutation UpdateMyIdentity($input: UpdateMyIdentityInput!) {
    updateMyIdentity(input: $input) {
      me {
        ...UserFields
      }
      communityJoin {
        id
        slug
        username
        status
        full_name
        email
        gender
        phone
        city
        role
        interests
        portfolio_url
        message
        avatar_url
        cover_url
        is_featured
        createdAt
        updatedAt
      }
    }
  }
  ${USER_FIELDS}
`;
