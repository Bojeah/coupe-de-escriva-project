import * as dotenv from 'dotenv';
import mongoose from 'mongoose';
import { User, UserSchema } from '@/modules/users/schemas/user.schema';

async function run() {
  dotenv.config();
  const uri = process.env.DB_URI;
  if (!uri) {
    throw new Error('DB_URI is required');
  }

  await mongoose.connect(uri);
  try {
    const UserModel = mongoose.model(User.name, UserSchema);
    const [totalUsers, unverifiedUsers] = await Promise.all([
      UserModel.countDocuments({}).exec(),
      UserModel.countDocuments({ isVerified: false }).exec(),
    ]);
    console.log(
      JSON.stringify(
        {
          totalUsers,
          verifiedUsers: totalUsers - unverifiedUsers,
          unverifiedUsers,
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
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
