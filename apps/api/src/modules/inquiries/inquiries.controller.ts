import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import { CreateInquiryDto, ListInquiriesQuery, UpdateInquiryDto } from './dto';
import { InquiriesService } from './inquiries.service';

@ApiTags('public')
@Controller('inquiries')
export class PublicInquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Submit a project enquiry from the website' })
  create(@Body() dto: CreateInquiryDto) {
    return this.inquiries.create(dto);
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/inquiries')
export class AdminInquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Get()
  @ApiOperation({ summary: 'List inquiries with filters and pagination (admin)' })
  list(@Query() query: ListInquiriesQuery) {
    return this.inquiries.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single inquiry (admin)' })
  findOne(@Param('id') id: string) {
    return this.inquiries.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update inquiry status or notes (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateInquiryDto) {
    return this.inquiries.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an inquiry (admin)' })
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.inquiries.remove(id);
  }
}
