import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Exchange credentials for a JWT' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Current admin user' })
  me(@Req() req: { user: { id: string } }) {
    return this.auth.me(req.user.id);
  }

  @Get('session')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Session check used by the admin shell' })
  session(@Req() req: { user: { id: string; name: string; email: string; role: string } }) {
    return { user: req.user };
  }
}
