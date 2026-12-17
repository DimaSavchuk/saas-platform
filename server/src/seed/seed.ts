import bcrypt from 'bcryptjs';
import { ENV } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/connectDB.js';
import {
  MembershipModel,
  OrganizationModel,
  UserModel,
} from '../models/index.js';
import {
  SEED_MEMBERSHIPS,
  SEED_ORGANIZATIONS,
  SEED_PASSWORD,
  SEED_USERS,
} from './seedData.js';

const seed = async () => {
  // Захист: seed видаляє дані, у проді його запускати не можна
  if (ENV.NODE_ENV === 'production') {
    throw new Error('Seed is disabled in production');
  }

  await connectDB();

  // Створюємо/оновлюємо індекси з моделей
  await Promise.all([
    UserModel.syncIndexes(),
    OrganizationModel.syncIndexes(),
    MembershipModel.syncIndexes(),
  ]);

  // Чистимо, щоб seed можна було запускати повторно
  await Promise.all([
    MembershipModel.deleteMany({}),
    OrganizationModel.deleteMany({}),
    UserModel.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

  const users = await UserModel.insertMany(
    SEED_USERS.map(user => ({ ...user, passwordHash }))
  );
  const organizations = await OrganizationModel.insertMany(SEED_ORGANIZATIONS);

  const userIdByEmail = new Map(users.map(user => [user.email, user._id]));
  const orgIdBySlug = new Map(organizations.map(org => [org.slug, org._id]));

  await MembershipModel.insertMany(
    SEED_MEMBERSHIPS.map(({ email, slug, role }) => {
      const userId = userIdByEmail.get(email);
      const organizationId = orgIdBySlug.get(slug);

      if (!userId || !organizationId) {
        throw new Error(`Invalid seed membership: ${email} -> ${slug}`);
      }
      return { userId, organizationId, role };
    })
  );

  console.log('Seed completed:');
  console.table(
    SEED_MEMBERSHIPS.map(({ email, slug, role }) => ({ email, slug, role }))
  );
  console.log(`Password for all users: ${SEED_PASSWORD}`);
};

seed()
  .catch(error => {
    console.error('Seed failed:', (error as Error).message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
