import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { AllExceptionsFilter } from './common/aspects/filters/all-exceptions.filter';
import { AuditInterceptor } from './common/aspects/interceptors/audit.interceptor';
import { LoggingInterceptor } from './common/aspects/interceptors/logging.interceptor';
import { getAppConfig } from './config/env.config';
import { SamplesModule } from './samples/samples.module';

const config = getAppConfig();

/**
 * Módulo raíz de la aplicación NestJS.
 * Configura el servidor GraphQL (enfoque *code-first*) y registra de forma global
 * los aspectos transversales (AOP): logging, auditoría, filtro de excepciones y validación.
 */
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      path: config.graphqlPath,
      autoSchemaFile: true,
      sortSchema: true,
      playground: false,
      introspection: config.graphqlIntrospection,
      plugins: [ApolloServerPluginLandingPageLocalDefault({ embed: true })],
    }),
    SamplesModule,
  ],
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
