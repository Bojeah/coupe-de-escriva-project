import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import mongoose, { Model } from 'mongoose';
import { User, UserSchema } from '@/modules/users/schemas/user.schema';

const LEGACY_SHARED_GOOGLE_PASSWORD = 'GeneralPassword123';

export interface MigrationResult {
  dryRun: boolean;
  scanned: number;
  matched: number;
  updated: number;
  matchedUserIds: string[];
}

/**
 * Finds users whose password hash matches the legacy hardcoded Google password
 * and (when dryRun is false) removes the password hash and marks authProvider as 'google'.
 */
export async function migrateGooglePasswords(
  userModel: Pick<Model<User>, 'find' | 'updateOne'>,
  options: { dryRun: boolean } = { dryRun: true },
): Promise<MigrationResult> {
  const candidates = await userModel
    .find({ password: { $exists: true, $nin: [null, ''] } })
    .select('_id password roles')
    .exec();

  const matchedUserIds: string[] = [];
  let updated = 0;

  for (const user of candidates) {
    if (!user.password) continue;
    const matchesLegacy = await bcrypt.compare(
      LEGACY_SHARED_GOOGLE_PASSWORD,
      user.password,
    );
    if (!matchesLegacy) continue;

    matchedUserIds.push(String(user._id));
    if (!options.dryRun) {
      await userModel
        .updateOne(
          { _id: user._id },
          {
            $unset: { password: '' },
            $set: { authProvider: 'google' },
          },
        )
        .exec();
      updated += 1;
    }
  }

  return {
    dryRun: options.dryRun,
    scanned: candidates.length,
    matched: matchedUserIds.length,
    updated,
    matchedUserIds,
  };
}

async function runCli() {
  dotenv.config();
  const dryRun = !process.argv.includes('--apply');
  const uri = process.env.DB_URI;
  if (!uri) {
    throw new Error('DB_URI is required to run migrate-google-passwords');
  }

  await mongoose.connect(uri);
  try {
    const UserModel = mongoose.model(User.name, UserSchema);
    const result = await migrateGooglePasswords(UserModel, { dryRun });
    console.log(
      JSON.stringify(
        {
          mode: result.dryRun ? 'dry-run' : 'apply',
          scanned: result.scanned,
          matched: result.matched,
          updated: result.updated,
          matchedUserIds: result.matchedUserIds,
        },
        null,
        2,
      ),
    );
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
