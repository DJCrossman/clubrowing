import z from "zod";

// if window exists it should be undefined or the passed in value
const zServerOnly = <T extends z.ZodTypeAny>(schema: T) =>
	z.union([schema, z.undefined()]).refine((val) => {
		if (typeof window === "undefined") {
			return val !== undefined;
		}
		return true;
	}, "This variable is only available on the server");

export const envVars = z
	.object({
		NEXT_PUBLIC_HOME_URL: z.url().default("https://www.reginarowing.com/"),
		C2_CLIENT_ID: z.string().optional(),
		C2_CLIENT_SECRET: z.string().optional(),
		OLLAMA_HOST: z.url().default("http://localhost:11434/api"),
		OLLAMA_MODEL: z.string().default("llava:13b"),
		OLLAMA_API_KEY: z.string().optional(),
		AI_GATEWAY_MODEL: z.string().optional(),
		SIGNUP_CODE: z.string().optional(),
		NEXT_PUBLIC_DEFAULT_ORGANIZATION_ID: z.string(),
		DATABASE_URL: zServerOnly(z.string()),
		INTEGRATION_TOKEN_ENCRYPTION_KEY: zServerOnly(z.string()),
		NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY: z.string().optional(),
		WEB_PUSH_PRIVATE_KEY: z.string().optional(),
		WEB_PUSH_SUBJECT: z.string().default("mailto:reginarowing@crossman.io"),
		REGINA_ROWING_FEEDBACK_TOKEN: z.string().optional(),
		BLOB_READ_WRITE_TOKEN: z.string().optional(),
		NEXT_PUBLIC_GIPHY_API_KEY: z.string().optional(),
		MEMBER_DAILY_UPLOAD_LIMIT: z.coerce.number().default(30),
		OPEN_METEO_URL: z.url().default("https://api.open-meteo.com"),
	})
	/**
	 * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
	 * middlewares) or client-side so we need to destruct manually.
	 */
	.parse({
		NEXT_PUBLIC_HOME_URL: process.env.NEXT_PUBLIC_HOME_URL,
		C2_CLIENT_ID: process.env.C2_CLIENT_ID,
		C2_CLIENT_SECRET: process.env.C2_CLIENT_SECRET,
		OLLAMA_HOST: process.env.OLLAMA_HOST,
		OLLAMA_MODEL: process.env.OLLAMA_MODEL,
		OLLAMA_API_KEY: process.env.OLLAMA_API_KEY,
		AI_GATEWAY_MODEL: process.env.AI_GATEWAY_MODEL,
		SIGNUP_CODE: process.env.SIGNUP_CODE,
		NEXT_PUBLIC_DEFAULT_ORGANIZATION_ID:
			process.env.NEXT_PUBLIC_DEFAULT_ORGANIZATION_ID,
		DATABASE_URL: process.env.DATABASE_URL,
		INTEGRATION_TOKEN_ENCRYPTION_KEY:
			process.env.INTEGRATION_TOKEN_ENCRYPTION_KEY,
		NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY:
			process.env.NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY,
		WEB_PUSH_PRIVATE_KEY: process.env.WEB_PUSH_PRIVATE_KEY,
		WEB_PUSH_SUBJECT: process.env.WEB_PUSH_SUBJECT,
		REGINA_ROWING_FEEDBACK_TOKEN: process.env.REGINA_ROWING_FEEDBACK_TOKEN,
		BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
		NEXT_PUBLIC_GIPHY_API_KEY: process.env.NEXT_PUBLIC_GIPHY_API_KEY,
		MEMBER_DAILY_UPLOAD_LIMIT: process.env.MEMBER_DAILY_UPLOAD_LIMIT,
		OPEN_METEO_URL: process.env.OPEN_METEO_URL,
	});
