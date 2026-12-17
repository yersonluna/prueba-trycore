import { INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const API_PREFIX = 'api/v1';
const API_DOCUMENTATION_PATH = 'api-docs';

export function configureApp(app: INestApplication): void {
  app.use(helmet());
  app.enableCors({ origin: true });
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const openApiConfig = new DocumentBuilder()
    .setTitle('EVM Service')
    .setDescription(
      'Contrato HTTP para consultar y calcular indicadores de valor ganado',
    )
    .setVersion('1.0')
    .build();
  const openApiDocument = SwaggerModule.createDocument(app, openApiConfig);
  SwaggerModule.setup(API_DOCUMENTATION_PATH, app, openApiDocument);
}
