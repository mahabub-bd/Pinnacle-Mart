import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { CreatePostDto, UpdatePostDto } from './dto';
import { PostsService } from './posts.service';

@ApiTags('public')
@Public()
@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'List published posts' })
  findAll() {
    return this.posts.findPublished();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get a published post by slug' })
  findOne(@Param('slug') slug: string) {
    return this.posts.findBySlug(slug);
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/posts')
export class AdminPostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'List all posts (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.posts.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a post (admin)' })
  create(@Body() dto: CreatePostDto) {
    return this.posts.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a post (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdatePostDto) {
    return this.posts.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a post (admin)' })
  remove(@Param('id') id: string) {
    return this.posts.remove(id);
  }
}
