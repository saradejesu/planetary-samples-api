import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AllExceptionsFilter } from './common/aspects/filters/all-exceptions.filter';
import { AuditInterceptor } from './common/aspects/interceptors/audit.interceptor';
import { LoggingInterceptor } from './common/aspects/interceptors/logging.interceptor';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz de la aplicación NestJS.
 * Registra de forma global los aspectos transversales (AOP).
 */
@Module({
  imports: [SamplesModule],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    },
  ],
})
export class AppModule {}
