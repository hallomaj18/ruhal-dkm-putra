export const onRequestGet = ({ env }) => Response.json({ publishableKey: env.CLERK_PUBLISHABLE_KEY || null });
