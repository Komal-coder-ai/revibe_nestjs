import mongoose, { Schema } from 'mongoose';

const AdminSchema = new Schema(
  {
    username: { type: String, default: '' },
    password: { type: String, default: '' },
    email: { type: String, default: '' },
    role: { type: String, default: 'admin' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Admin = (mongoose.models.Admin as mongoose.Model<any>) || mongoose.model('Admin', AdminSchema);
export default Admin;
