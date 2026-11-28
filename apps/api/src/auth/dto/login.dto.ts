import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'admin@pinnaclemart.com', description: 'Admin account email' })
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(180)
  email!: string;

  @ApiProperty({ example: 'Sup3rSecret!', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters.' })
  @MaxLength(72)
  password!: string;
}
