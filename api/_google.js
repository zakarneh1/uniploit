import jwt from 'jsonwebtoken';
let certificates;
let expiresAt=0;
export async function verifyGoogle(credential) {
 const audience=process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
 if (!audience) throw Object.assign(new Error('Google sign-in is not configured. Use email sign-in.'),{status:503});
 if (typeof credential !== 'string' || credential.length > 10000) throw Object.assign(new Error('Invalid Google credential'),{status:401});
 try {
  const header=jwt.decode(credential,{complete:true})?.header;
  if(header?.alg!=='RS256' || !header.kid) throw new Error('Invalid signing algorithm');
  if(!certificates || Date.now()>=expiresAt){
   const response=await fetch('https://www.googleapis.com/oauth2/v1/certs',{signal:AbortSignal.timeout(10000)});
   if(!response.ok) throw new Error('Identity service unavailable');
   certificates=await response.json();
   expiresAt=Date.now()+Math.min(Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] || 60),3600)*1000;
  }
  if(!Object.hasOwn(certificates,header.kid)) throw new Error('Unknown signing key');
  const p=jwt.verify(credential,certificates[header.kid],{algorithms:['RS256'],audience,issuer:['accounts.google.com','https://accounts.google.com']});
  if(!p.sub || !p.email || p.email_verified!==true) throw new Error('Unverified email');
  return {email:p.email,oauthId:p.sub,name:p.name || p.email.split('@')[0],avatarUrl:p.picture};
 } catch { throw Object.assign(new Error('Google sign-in could not be verified. Please try again.'),{status:401}); }
}
