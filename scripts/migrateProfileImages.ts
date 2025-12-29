import mongoose from 'mongoose';
import User from '../models/User';

// This script will migrate all users with a string profileImage to an array of objects
async function migrateProfileImages() {
  await mongoose.connect(process.env.MONGODB_URI || '', { useNewUrlParser: true, useUnifiedTopology: true });
  const users = await User.find({ profileImage: { $type: 'string' } });
  let updated = 0;
  for (const user of users) {
    user.profileImage = [{
      imageUrl: user.profileImage,
      thumbUrl: '',
      type: '',
      width: '',
      height: '',
      orientation: '',
      format: ''
    }];
    await user.save();
    updated++;
  }
  console.log(`Migrated ${updated} users.`);
  await mongoose.disconnect();
}

migrateProfileImages().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
