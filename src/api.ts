import { type TypedDocumentNode, gql } from '@apollo/client';

export interface User {
  _id: string;
  email: string;
}

interface AuthPayload {
  token: string;
  user: User;
}

interface Credentials {
  email: string;
  password: string;
}

type NoVariables = Record<string, never>;

export const LOG_IN: TypedDocumentNode<
  { tokenCreate: AuthPayload },
  Credentials
> = gql`
  mutation LogIn($email: String!, $password: String!) {
    tokenCreate(email: $email, password: $password) {
      token
      user {
        _id
        email
      }
    }
  }
`;

export const SIGN_UP: TypedDocumentNode<{ userCreateOne: User }, Credentials> =
  gql`
    mutation SignUp($email: String!, $password: String!) {
      userCreateOne(email: $email, password: $password) {
        _id
        email
      }
    }
  `;

/** Relies on the httpOnly refresh cookie. Null when nobody is signed in. */
export const REFRESH: TypedDocumentNode<
  { tokenRefresh: AuthPayload | null },
  NoVariables
> = gql`
  mutation Refresh {
    tokenRefresh {
      token
      user {
        _id
        email
      }
    }
  }
`;

export const LOG_OUT: TypedDocumentNode<{ tokenRevoke: boolean }, NoVariables> =
  gql`
    mutation LogOut {
      tokenRevoke
    }
  `;

export const CURRENT_USER: TypedDocumentNode<
  { userCurrent: User & { createdAt: number | null } },
  NoVariables
> = gql`
  query CurrentUser {
    userCurrent {
      _id
      email
      createdAt
    }
  }
`;
