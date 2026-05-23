import mongoose from 'mongoose'

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  var mongoose: { conn: mongoose.Connection | null; promise: Promise<mongoose.Connection> | null }
}

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

/**
 * Returns a cached Mongoose connection, creating one if it doesn't exist yet.
 *
 * The cache lives on `global` so Next.js hot-reload doesn't open a new connection
 * on every module evaluation. In serverless environments each cold-start gets one
 * connection that is reused for the lifetime of the function instance.
 *
 * @throws {Error} If `MONGODB_URI` is not defined in the environment.
 */
export async function connectDB(): Promise<mongoose.Connection> {
  // Checked here (not at module level) so Next.js build doesn't fail without env
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable in .env.local')
  }

  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5_000,
        connectTimeoutMS: 5_000,
        socketTimeoutMS: 30_000,
      })
      .then((m) => m.connection)
      .catch((err) => {
        // Clear so the next call gets a fresh attempt instead of the cached rejection
        cached.promise = null
        throw err
      })
  }

  cached.conn = await cached.promise
  return cached.conn
}
