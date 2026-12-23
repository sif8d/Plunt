import type { ErrorRequestHandler, RequestHandler } from "express";
import { Error, mongo } from "mongoose";
import { ZodError } from "zod";
import { AppError } from "../errors/appError.ts";

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    name: "not_found",
    message: "The requested resource was not found.",
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ name: err.name, message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const message = err.issues.map(issue => issue.message).join(", ");
    res.status(400).json({ name: "validation_error", message });
    return;
  }

  if (err instanceof Error.ValidationError) {
    const message = Object.values(err.errors)
      .map(error => error.message)
      .join(", ");
    res.status(400).json({ name: "validation_error", message });
    return;
  }

  if (err instanceof mongo.MongoServerError && err.code === 11000) {
    res.status(409).json({
      name: "duplicate_key",
      message: "A record with the same unique value already exists.",
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    name: "internal_server_error",
    message: "Something went wrong.",
  });
};
