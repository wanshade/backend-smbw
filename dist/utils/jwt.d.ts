import { Role } from '@prisma/client';
interface JWTPayload {
    id: string;
    email: string;
    username: string;
    role: Role;
}
export declare const generateToken: (payload: JWTPayload) => string;
export declare const verifyToken: (token: string) => JWTPayload;
export declare const generateRefreshToken: (payload: JWTPayload) => string;
export {};
//# sourceMappingURL=jwt.d.ts.map