// Post Controller with REST endpoints
import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { GetPostsQueryDto } from './dto/query-post.dto';
import {
  PostResponseDto,
  PostsListResponseDto,
  MessageResponseDto,
} from './dto/post-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Posts')
@Controller('post')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('accessToken')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new post',
    description: 'Create an image, video, text, or carousel post with optional location and tagged users',
  })
  @ApiResponse({
    status: 201,
    description: 'Post created successfully',
    type: PostResponseDto,
  })
  async createPost(@Request() req, @Body() createPostDto: CreatePostDto) {
    return this.postService.createPost(req.user.userId, createPostDto);
  }

  @Get('feed')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get posts feed',
    description: 'Get paginated posts with optional filtering by hashtag, user, or post type',
  })
  @ApiResponse({
    status: 200,
    description: 'Posts retrieved successfully',
    type: PostsListResponseDto,
  })
  async getPosts(@Query() queryDto: GetPostsQueryDto) {
    return this.postService.getPosts(queryDto);
  }

  @Get('my-posts')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get my posts',
    description: 'Get all posts created by the authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'User posts retrieved successfully',
    type: PostsListResponseDto,
  })
  async getMyPosts(@Request() req, @Query() queryDto: GetPostsQueryDto) {
    return this.postService.getUserPosts(req.user.userId, queryDto);
  }

  @Get('user/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get posts by user ID',
    description: 'Get all posts created by a specific user',
  })
  @ApiParam({
    name: 'userId',
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'User posts retrieved successfully',
    type: PostsListResponseDto,
  })
  async getUserPosts(
    @Param('userId') userId: string,
    @Query() queryDto: GetPostsQueryDto,
  ) {
    return this.postService.getUserPosts(userId, queryDto);
  }

  @Get('hashtag/:hashtag')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get posts by hashtag',
    description: 'Get all posts containing a specific hashtag (without # symbol)',
  })
  @ApiParam({
    name: 'hashtag',
    description: 'Hashtag without # symbol',
    example: 'nature',
  })
  @ApiResponse({
    status: 200,
    description: 'Posts with hashtag retrieved successfully',
    type: PostsListResponseDto,
  })
  async getPostsByHashtag(
    @Param('hashtag') hashtag: string,
    @Query() queryDto: GetPostsQueryDto,
  ) {
    return this.postService.getPostsByHashtag(hashtag, queryDto);
  }

  @Get(':postId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get post by ID',
    description: 'Get a single post by its ID',
  })
  @ApiParam({
    name: 'postId',
    description: 'Post ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Post retrieved successfully',
    type: PostResponseDto,
  })
  async getPostById(@Param('postId') postId: string) {
    return this.postService.getPostById(postId);
  }

  @Put(':postId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update post',
    description: 'Update your own post (caption, media, location, tagged users, settings)',
  })
  @ApiParam({
    name: 'postId',
    description: 'Post ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Post updated successfully',
    type: MessageResponseDto,
  })
  async updatePost(
    @Request() req,
    @Param('postId') postId: string,
    @Body() updatePostDto: UpdatePostDto,
  ) {
    return this.postService.updatePost(req.user.userId, postId, updatePostDto);
  }

  @Delete(':postId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete post',
    description: 'Soft delete your own post',
  })
  @ApiParam({
    name: 'postId',
    description: 'Post ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Post deleted successfully',
    type: MessageResponseDto,
  })
  async deletePost(@Request() req, @Param('postId') postId: string) {
    return this.postService.deletePost(req.user.userId, postId);
  }
}
