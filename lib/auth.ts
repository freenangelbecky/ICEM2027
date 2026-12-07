import jwt from "jsonwebtoken"

export type AuthenticatedUser = jwt.JwtPayload & {
  userId: string
  email: string
  role: string
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error("JWT_SECRET is not configured")
  }
  return secret
}

export function verifyToken(token: string): AuthenticatedUser | null {
  const secret = getJwtSecret()
  try {
    const decoded = jwt.verify(token, secret)
    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string" ||
      typeof decoded.email !== "string" ||
      typeof decoded.role !== "string"
    ) {
      return null
    }
    return decoded as AuthenticatedUser
  } catch {
    return null
  }
}

export function getRequestUser(request: Request): AuthenticatedUser | null {
  const authHeader = request.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) {
    return null
  }
  return verifyToken(authHeader.slice(7))
}

export function signToken(payload: jwt.JwtPayload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" })
}
