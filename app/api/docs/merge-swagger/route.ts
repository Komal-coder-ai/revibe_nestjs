import { swagger as likeTargetSwagger } from '../../like/target/route';
import { swagger as cloudinaryUploadSwagger } from '../../cloudinary/upload/route';
import { swagger as cloudinaryDeleteSwagger } from '../../cloudinary/delete/route';
import { swagger as postCreateSwagger } from '../../post/create/route';
import { swagger as postEditSwagger } from '../../post/edit/route';
import { swagger as postDeleteSwagger } from '../../post/delete/route';
import { swagger as postListSwagger } from '../../post/list/route';
import { swagger as postDetailSwagger } from '../../post/detail/route';
import { NextResponse } from 'next/server';
import { swagger as loginSwagger } from '../../auth/login/route';
import { swaggerDoc as demoLoginSwagger } from '../../auth/demoLogin/route';
import { swagger as verifySwagger } from '../../auth/verify/route';
import { swagger as resendSwagger } from '../../auth/resend/route';
import { swagger as refreshSwagger } from '../../auth/refresh/route';
import { swagger as logoutSwagger } from '../../auth/logout/route';
import { swagger as completeProfileSwagger } from '../../auth/completeProfile/route';
import { swagger as aadharSwagger } from '../../auth/aadhar/route';
import { swagger as getProfileSwagger } from '../../user/getProfile/route';
import { swagger as updateProfileSwagger } from '../../user/updateProfile/route';
import { swaggerDoc as adminLoginSwagger } from '../../admin/login/route';
import { swaggerDoc as adminGetProfileSwagger } from '../../admin/getProfile/route';
import { swaggerDoc as adminUpdateProfileSwagger } from '../../admin/updateProfile/route';
import { swaggerDoc as adminRefreshSwagger } from '../../admin/refresh/route';
import { swaggerDoc as adminLogoutSwagger } from '../../admin/logout/route';
import { swaggerDoc as adminVerifySwagger } from '../../admin/verify/route';

import { swagger as followSwagger } from '../../follow/follow/route';
import { swagger as followRequestSwagger } from '../../follow/request/route';
import { swagger as followersSwagger } from '../../follow/followers/route';
import { swagger as followCountsSwagger } from '../../follow/counts/route';
import { swagger as followBlockedSwagger } from '../../follow/blocked/route';
import { swagger as followingSwagger } from '../../follow/following/route';
import { swagger as postVoteSwagger } from '../../post/vote/route';
import { swagger as commentSwagger } from '../../comment/add/route';
import { swagger as commentListSwagger } from '../../comment/list/route';
import { swagger as commentUpdateSwagger } from '../../comment/update/route';
import { swagger as commentDeleteSwagger } from '../../comment/delete/route';

function mergeSpecs(specs: any[]) {
  const base = {
    openapi: '3.0.0',
    info: { title: 'Revibe API', version: '1.0.0' },
    paths: {},
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {},
    },
    security: [{ bearerAuth: [] }],
  };
  for (const spec of specs) {
    Object.assign(base.paths, spec.paths);
    if (spec.components && spec.components.schemas) {
      Object.assign(base.components.schemas, spec.components.schemas);
    }
  }
  return base;
}

export async function GET() {
  const specs = [
    loginSwagger,
    resendSwagger,
    verifySwagger,
    aadharSwagger,
    completeProfileSwagger,
    refreshSwagger,
    demoLoginSwagger,
    logoutSwagger,
    getProfileSwagger,
    updateProfileSwagger,
    adminLoginSwagger,
    adminVerifySwagger,
    adminGetProfileSwagger,
    adminUpdateProfileSwagger,
    adminRefreshSwagger,
    adminLogoutSwagger,
    followSwagger,
    followRequestSwagger,
    followersSwagger,
    followCountsSwagger,
    followBlockedSwagger,
    followingSwagger,
    postCreateSwagger,
    postEditSwagger,
    postDeleteSwagger,
    postListSwagger,
    postVoteSwagger,
    postDetailSwagger,
    cloudinaryUploadSwagger,
    cloudinaryDeleteSwagger,
    commentSwagger,
    commentListSwagger,
    commentUpdateSwagger,
    commentDeleteSwagger,
    likeTargetSwagger
  ];
  const merged = mergeSpecs(specs);
  return NextResponse.json(merged);
}
