import { UserRole } from "@prisma/client";
import { Multer } from "multer";

declare global {
  namespace Express {
    interface Request {
      file?: Express.Multer.File;
      user?: {
        userId: string;
        role: UserRole;
      };
    }
  }
}

export {};