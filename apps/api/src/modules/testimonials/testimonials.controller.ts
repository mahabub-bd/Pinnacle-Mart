import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { CreateTestimonialDto, UpdateTestimonialDto } from './dto';
import { TestimonialsService } from './testimonials.service';

@ApiTags('public')
@Public()
@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}

  @Get()
  @ApiOperation({ summary: 'List published testimonials' })
  findAll() {
    return this.testimonials.findPublished();
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/testimonials')
export class AdminTestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}

  @Get()
  @ApiOperation({ summary: 'List all testimonials (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.testimonials.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a testimonial (admin)' })
  create(@Body() dto: CreateTestimonialDto) {
    return this.testimonials.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a testimonial (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateTestimonialDto) {
    return this.testimonials.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a testimonial (admin)' })
  remove(@Param('id') id: string) {
    return this.testimonials.remove(id);
  }
}

