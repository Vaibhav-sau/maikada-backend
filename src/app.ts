import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import errorHandler from "./middlewares/error.middleware";
import healthRoutes from "./routes/health.routes";
import authRouter from "./modules/auth/auth.routes";
import blogRouter from "./modules/blog/blog.routes";
import categoryRouter from "./modules/category/category.routes";
dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(helmet());

app.use(morgan("dev"));

app.use(cookieParser());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use("/api/health", healthRoutes);

app.use("/api/v1/auth", authRouter);

app.use("/api/v1/blogs", blogRouter);

app.use(
  "/api/v1/categories",
  categoryRouter
);

app.use(errorHandler);



export default app;