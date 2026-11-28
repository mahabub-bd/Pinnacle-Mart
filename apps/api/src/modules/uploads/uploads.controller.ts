import { BadRequestException, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Role } from '@prisma/client';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/roles.decorator';
import { S3Service, UploadedImage } from './s3.service';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/uploads')
export class UploadsController {
  constructor(private readonly s3: S3Service) {}

  @Post()
  @ApiOperation({ summary: 'Upload an image to S3 storage (admin)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES },
    }),
  )
  async upload(@UploadedFile() file?: UploadedImage) {
    if (!file) {
      throw new BadRequestException('No file received. Attach an image in the "file" form field.');
    }
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed.');
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new BadRequestException('Images are limited to 5 MB.');
    }
    return this.s3.uploadImage(file);
  }
}
