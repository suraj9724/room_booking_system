import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  if (error instanceof ZodError) {
    response.status(400).json({
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join(".") || "request",
        message: issue.message,
      })),
    });
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.statusCode).json({ message: error.message });
    return;
  }
  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    response
      .status(400)
      .json({ message: "Request body must contain valid JSON" });
    return;
  }
  const isStandaloneMongoError =
    (error instanceof Error &&
      error.message.includes("does not support retryable writes")) ||
    (typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 20);
  if (isStandaloneMongoError) {
    response
      .status(503)
      .json({
        message: "Booking transactions require MongoDB Atlas or a replica set",
      });
    return;
  }
  console.error(error);
  response.status(500).json({ message: "Internal server error" });
};
