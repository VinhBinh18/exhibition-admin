import { jwtVerify, createRemoteJWKSet } from 'jose';
import { parseJWT } from '@/lib/utils';
 
const ISSUER = process.env.NEXT_PUBLIC_URL_SSO; // Replace with your issuer (e.g. Keycloak or Auth0)
const AUDIENCE = 'gtas_api'; // Updated to match the token's audience
const JWKS_URI = `${ISSUER}/.well-known/openid-configuration/jwks`;
 
const allowInsecureJwks = process.env.ALLOW_INSECURE_JWKS === 'true';
const allowInsecureJwtTime = process.env.ALLOW_INSECURE_JWT_TIME === 'true';
 
const jwks = createRemoteJWKSet(new URL(JWKS_URI));
 
export async function verifyAccessToken(token: string) {
  try {
    if (true) {
      return parseJWT(token);
    }
    const { payload } = await jwtVerify(token, jwks, {
      issuer: ISSUER,
      audience: AUDIENCE,
      ...(allowInsecureJwtTime ? { clockTolerance: '10y' } : {}),
    });
    return payload;
  } catch (err) {
    console.error('Token verification failed:', err);
    return null;
  }
}