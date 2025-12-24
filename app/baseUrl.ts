// This file defines the base API URL for the application.
// Update the value as needed for different environments.


const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api';

export const ROUTES = {
  // Auth
  authVerify: '/auth/verify',
  authResend: '/auth/resend',
  authRefresh: '/auth/refresh',
  authLogout: '/auth/logout',
  authLogin: '/auth/login',
  authCompleteProfile: '/auth/completeProfile',
  authDemoLogin: '/auth/demoLogin',
  authAadhar: '/auth/aadhar',

  // Admin
  adminVerify: '/admin/verify',
  adminGetProfile: '/admin/getProfile',
  adminRefresh: '/admin/refresh',
  adminUpdateProfile: '/admin/updateProfile',
  adminUserList: '/admin/userList',
  adminLogout: '/admin/logout',
  adminLogin: '/admin/login',

  // User
  userGetProfile: '/user/getProfile',
  userUpdateProfile: '/user/updateProfile',

  // Post
  postVote: '/post/vote',
  postList: '/post/list',
  postEdit: '/post/edit',
  postCreate: '/post/create',
  postDelete: '/post/delete',

  // Follow
  followFollowing: '/follow/following',
  followRequest: '/follow/request',
  followFollowers: '/follow/followers',
  followCounts: '/follow/counts',
  followFollow: '/follow/follow',
  followBlocked: '/follow/blocked',

  // Cloudinary
  cloudinaryUpload: '/cloudinary/upload',
  cloudinaryDelete: '/cloudinary/delete',

  // Docs
  docs: '/docs',
  docsMergeSwagger: '/docs/merge-swagger',
};

export default BASE_URL;
