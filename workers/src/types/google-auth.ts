export interface JwkKey {
  kid: string;
  n: string;
  e: string;
  kty: string;
  alg: string;
  use: string;
}

export interface JwkKeySet {
  keys: JwkKey[];
}

export interface IdTokenHeader {
  kid: string;
  alg: string;
}

export interface IdTokenPayload {
  sub: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
}

export interface OAuth2TokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

export interface OAuth2ErrorResponse {
  error: string;
  error_description?: string;
}

export interface FirebaseAuthUser {
  localId: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
}

export interface FirebaseAuthLookupResponse {
  users?: FirebaseAuthUser[];
}
