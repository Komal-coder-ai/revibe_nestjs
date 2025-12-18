// Post Service with business logic
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post } from './schemas/post.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { GetPostsQueryDto, SortOrder } from './dto/query-post.dto';
import {
  PostResponseDto,
  PostsListResponseDto,
  MessageResponseDto,
} from './dto/post-response.dto';

@Injectable()
export class PostService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<Post>,
  ) {}

  // Create a new post
  async createPost(
    userId: string,
    createPostDto: CreatePostDto,
  ): Promise<{ data: PostResponseDto }> {
    try {
      // Validate post type and media
      this.validatePostTypeAndMedia(createPostDto);

      // Extract hashtags from caption
      const hashtags = this.extractHashtags(createPostDto.caption || '');

      // Create post
      const post = await this.postModel.create({
        userId: new Types.ObjectId(userId),
        type: createPostDto.type,   
        caption: createPostDto.caption || '',
        hashtags,
        media: createPostDto.media || [],
        location: createPostDto.location,
        taggedUsers: createPostDto.taggedUsers?.map((id) => new Types.ObjectId(id)) || [],
        commentsDisabled: createPostDto.commentsDisabled || false,
        likesHidden: createPostDto.likesHidden || false,
        options: createPostDto.options || [],
        correctOptionIndex: createPostDto.correctOptionIndex,
      });

      return {
        data: {
          status: true,
          message: 'Post created successfully',
          postId: post._id.toString(),
          type: post.type,
          caption: post.caption,
          hashtags: post.hashtags,
          media: post.media,
          location: post.location,
          taggedUsers: post.taggedUsers.map((id) => id.toString()),
          likesCount: post.likesCount,
          commentsCount: post.commentsCount,
          commentsDisabled: post.commentsDisabled,
          likesHidden: post.likesHidden,
          createdAt: post.createdAt,
          user: {
            userId: userId,
            username: '',
            name: '',
            profileImage: undefined,
          },
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
          user: {
            userId: userId || '',
            username: '',
            name: '',
            profileImage: undefined,
          },
        },
      };
    }
  }

  // Get posts with pagination and filtering
  async getPosts(
    queryDto: GetPostsQueryDto,
  ): Promise<{ data: PostsListResponseDto }> {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', order = SortOrder.DESC, hashtag, userId, type } = queryDto;

      // Build filter query
      const filter: any = { isDeleted: false };

      if (hashtag) {
        filter.hashtags = hashtag.toLowerCase();
      }

      if (userId) {
        filter.userId = new Types.ObjectId(userId);
      }

      if (type) {
        filter.type = type;
      }

      // Build sort
      const sort: any = {};
      sort[sortBy] = order === SortOrder.DESC ? -1 : 1;

      // Get total count
      const total = await this.postModel.countDocuments(filter);

      // Get posts with pagination

      const posts = await this.postModel
        .find(filter)
        .populate('userId', 'username name profileImage')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

      const postsResponse = posts.map((post) => {
        let user: any = {
          userId: '',
          username: '',
          name: '',
          profileImage: undefined,
        };
        if (
          post.userId &&
          typeof post.userId === 'object' &&
          'username' in post.userId &&
          'name' in post.userId &&
          '_id' in post.userId
        ) {
          const u = post.userId as {
            _id: any;
            username?: string;
            name?: string;
            profileImage?: { imageUrl?: string; thumbUrl?: string };
          };
          user = {
            userId: u._id?.toString?.() || '',
            username: u.username || '',
            name: u.name || '',
            profileImage: u.profileImage
              ? {
                  imageUrl: u.profileImage.imageUrl || '',
                  thumbUrl: u.profileImage.thumbUrl || '',
                }
              : undefined,
          };
        }
        return {
          status: true,
          message: 'Post retrieved',
          postId: post._id.toString(),
          type: post.type,
          caption: post.caption,
          hashtags: post.hashtags,
          media: post.media,
          location: post.location,
          taggedUsers: post.taggedUsers.map((id: Types.ObjectId) => id.toString()),
          likesCount: post.likesCount,
          commentsCount: post.commentsCount,
          sharesCount: post.sharesCount,
          viewsCount: post.viewsCount,
          commentsDisabled: post.commentsDisabled,
          likesHidden: post.likesHidden,
          isEdited: post.isEdited,
          editedAt: post.editedAt,
          createdAt: post.createdAt,
          updatedAt: post.updatedAt,
          user,
        };
      });

      const totalPages = Math.ceil(total / limit);

      return {
        data: {
          status: true,
          message: 'Posts retrieved successfully',
          posts: postsResponse,
          total,
          page,
          limit,
          totalPages,
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
          posts: [],
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      };
    }
  }

  // Get single post by ID
  async getPostById(postId: string): Promise<{ data: PostResponseDto }> {
    try {
      const post = await this.postModel.findOne({
        _id: new Types.ObjectId(postId),
        isDeleted: false,
      }).populate('userId', 'username name profileImage');

      if (!post) {
        // Always return a valid user summary object
        return {
          data: {
            status: false,
            message: 'Post not found',
            user: {
              userId: '',
              username: '',
              name: '',
              profileImage: undefined,
            },
          },
        };
      }

      let user: any = {
        userId: '',
        username: '',
        name: '',
        profileImage: undefined,
      };
      if (
        post.userId &&
        typeof post.userId === 'object' &&
        'username' in post.userId &&
        'name' in post.userId &&
        '_id' in post.userId
      ) {
        const u = post.userId as {
          _id: any;
          username?: string;
          name?: string;
          profileImage?: { imageUrl?: string; thumbUrl?: string };
        };
        user = {
          userId: u._id?.toString?.() || '',
          username: u.username || '',
          name: u.name || '',
          profileImage: u.profileImage
            ? {
                imageUrl: u.profileImage.imageUrl || '',
                thumbUrl: u.profileImage.thumbUrl || '',
              }
            : undefined,
        };
      }

      return {
        data: {
          status: true,
          message: 'Post retrieved successfully',
          postId: post._id.toString(),
          type: post.type,
          caption: post.caption,
          hashtags: post.hashtags,
          media: post.media,
          location: post.location,
          taggedUsers: post.taggedUsers.map((id) => id.toString()),
          likesCount: post.likesCount,
          commentsCount: post.commentsCount,
          sharesCount: post.sharesCount,
          viewsCount: post.viewsCount,
          commentsDisabled: post.commentsDisabled,
          likesHidden: post.likesHidden,
          isEdited: post.isEdited,
          editedAt: post.editedAt,
          createdAt: post.createdAt,
          updatedAt: post.updatedAt,
          user,
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
          user: {
            userId: '',
            username: '',
            name: '',
            profileImage: undefined,
          },
        },
      };
    }
  }

  // Update post
  async updatePost(
    userId: string,
    postId: string,
    updatePostDto: UpdatePostDto,
  ): Promise<{ data: MessageResponseDto }> {
    try {
      const post = await this.postModel.findOne({
        _id: new Types.ObjectId(postId),
        isDeleted: false,
      });

      if (!post) {
        throw new NotFoundException('Post not found');
      }

      // Check ownership
      if (post.userId.toString() !== userId) {
        throw new ForbiddenException('You can only edit your own posts');
      }

      // Extract hashtags if caption is updated
      const updateData: any = { ...updatePostDto };
      if (updatePostDto.caption !== undefined) {
        updateData.hashtags = this.extractHashtags(updatePostDto.caption);
      }

      // Convert taggedUsers to ObjectIds
      if (updatePostDto.taggedUsers) {
        updateData.taggedUsers = updatePostDto.taggedUsers.map(
          (id) => new Types.ObjectId(id),
        );
      }

      // Quiz/Poll: update options and correctOptionIndex if provided
      if (updatePostDto.options) {
        updateData.options = updatePostDto.options;
      }
      if (typeof updatePostDto.correctOptionIndex === 'number') {
        updateData.correctOptionIndex = updatePostDto.correctOptionIndex;
      }

      // Mark as edited
      updateData.isEdited = true;
      updateData.editedAt = new Date();

      await this.postModel.findByIdAndUpdate(postId, updateData);

      return {
        data: {
          status: true,
          message: 'Post updated successfully',
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Soft delete post
  async deletePost(
    userId: string,
    postId: string,
  ): Promise<{ data: MessageResponseDto }> {
    try {
      const post = await this.postModel.findOne({
        _id: new Types.ObjectId(postId),
        isDeleted: false,
      });

      if (!post) {
        throw new NotFoundException('Post not found');
      }

      // Check ownership
      if (post.userId.toString() !== userId) {
        throw new ForbiddenException('You can only delete your own posts');
      }

      await this.postModel.findByIdAndUpdate(postId, {
        isDeleted: true,
        deletedAt: new Date(),
      });

      return {
        data: {
          status: true,
          message: 'Post deleted successfully',
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Get user's posts
  async getUserPosts(
    targetUserId: string,
    queryDto: GetPostsQueryDto,
  ): Promise<{ data: PostsListResponseDto }> {
    return this.getPosts({ ...queryDto, userId: targetUserId });
  }

  // Get posts by hashtag
  async getPostsByHashtag(
    hashtag: string,
    queryDto: GetPostsQueryDto,
  ): Promise<{ data: PostsListResponseDto }> {
    return this.getPosts({ ...queryDto, hashtag });
  }

  // Helper: Extract hashtags from text
  private extractHashtags(text: string): string[] {
    if (!text) return [];

    const hashtagRegex = /#[\w]+/g;
    const matches = text.match(hashtagRegex);

    if (!matches) return [];

    // Remove # symbol and convert to lowercase, remove duplicates
    return [...new Set(matches.map((tag) => tag.substring(1).toLowerCase()))];
  }

  // Helper: Validate post type and media
  private validatePostTypeAndMedia(createPostDto: CreatePostDto): void {
    const { type, media, caption, options, correctOptionIndex } = createPostDto;

    if (type === 'image' || type === 'video') {
      if (!media || media.length === 0) {
        throw new BadRequestException(`${type} post must have at least one media item`);
      }
      if (media.length > 1) {
        throw new BadRequestException(`${type} post can only have one media item. Use carousel for multiple items.`);
      }
    }

    if (type === 'carousel') {
      if (!media || media.length < 2) {
        throw new BadRequestException('Carousel post must have at least 2 media items');
      }
      if (media.length > 10) {
        throw new BadRequestException('Carousel post can have maximum 10 media items');
      }
    }

    if (type === 'text') {
      if (!caption || caption.trim().length === 0) {
        throw new BadRequestException('Text post must have a caption');
      }
    }

    if (type === 'quiz') {
      if (!options || options.length < 2 || options.length > 4) {
        throw new BadRequestException('Quiz post must have 2-4 options');
      }
      if (typeof correctOptionIndex !== 'number' || correctOptionIndex < 0 || correctOptionIndex >= options.length) {
        throw new BadRequestException('Quiz post must have a valid correctOptionIndex');
      }
    }

    if (type === 'poll') {
      if (!options || options.length < 2 || options.length > 4) {
        throw new BadRequestException('Poll post must have 2-4 options');
      }
    }
  }
}
