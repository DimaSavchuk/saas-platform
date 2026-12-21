import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, inject } from 'vitest';

const buildUri = (baseUri: string, dbName: string) => {
  const url = new URL(baseUri);
  url.pathname = `/${dbName}`;
  return url.toString();
};

process.env.MONGO_URI = buildUri(
  inject('mongoUri'),
  `test_${process.env.VITEST_POOL_ID ?? '0'}`
);

beforeAll(async () => {
  const { connectDB } = await import('../src/config/connectDB.js');
  await connectDB();
  await mongoose.connection.syncIndexes();
});

beforeEach(async () => {
  const collections = await mongoose.connection.db!.collections();
  await Promise.all(collections.map(collection => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
