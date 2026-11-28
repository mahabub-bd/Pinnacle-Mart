import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PrismaErrorFilter } from './common/prisma-error.filter';
import { applyDatabaseUrl } from './env/database-url';

async function bootstrap() {
  applyDatabaseUrl();
  const app = await NestFactory.create(AppModule, { cors: false });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.enableCors({
    origin: (process.env.CORS_ORIGINS ?? 'http://localhost:3000').split(',').map((o) => o.trim()),
    credentials: true,
  });
  app.useGlobalFilters(new PrismaErrorFilter());
  app.enableShutdownHooks();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Pinnacle Mart API')
    .setDescription(
      'REST API for the Pinnacle Mart website and admin panel. Authenticate with POST /api/auth/login and send the token as a Bearer header.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('public')
    .addTag('admin')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig), {
    swaggerOptions: { persistAuthorization: true },
  });

  const host = process.env.HOST ?? '0.0.0.0';
  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port, host);
  // eslint-disable-next-line no-console
  console.log(`API listening on http://${host}:${port}/api  |  docs at http://${host}:${port}/docs`);
}

void bootstrap();
