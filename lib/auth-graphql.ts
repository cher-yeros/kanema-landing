import { gql } from "@apollo/client";

export const USER_FIELDS = gql`
  fragment UserFields on CanmaUser {
    id
    full_name
    email
    gender
    phone
    role
    is_verified
    createdAt
    updatedAt
  }
`;

export const ME_QUERY = gql`
  query Me {
    me {
      ...UserFields
    }
  }
  ${USER_FIELDS}
`;

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      success
      message
      token
      user {
        ...UserFields
      }
    }
  }
  ${USER_FIELDS}
`;

export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      success
      message
      dev_code
      user {
        ...UserFields
      }
    }
  }
  ${USER_FIELDS}
`;

export const REQUEST_VERIFICATION_OTP_MUTATION = gql`
  mutation RequestVerificationOtp($input: RequestOtpInput!) {
    requestVerificationOtp(input: $input) {
      success
      message
      dev_code
    }
  }
`;

export const VERIFY_OTP_MUTATION = gql`
  mutation VerifyOtp($input: VerifyOtpInput!) {
    verifyOtp(input: $input) {
      success
      message
      user {
        ...UserFields
      }
    }
  }
  ${USER_FIELDS}
`;
