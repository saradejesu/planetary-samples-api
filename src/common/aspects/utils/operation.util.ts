import { ExecutionContext } from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import type { Request } from 'express';

/**
 * Descripción uniforme de una operación entrante, independiente del protocolo.
 */
export interface OperationInfo {
  /** Protocolo utilizado para invocar la operación (`rest` o `graphql`). */
  transport: 'rest' | 'graphql';
  /** Nombre legible de la operación, por ejemplo `GET /api/samples` o `Query.samples`. */
  name: string;
}

/**
 * Extrae el protocolo y el nombre de la operación desde el contexto de ejecución de NestJS,
 * permitiendo que los aspectos traten por igual las peticiones REST y GraphQL.
 *
 * @param {ExecutionContext} context Contexto de ejecución actual de NestJS.
 * @returns {OperationInfo} Información resumida del transporte y la operación.
 */
export function describeOperation(context: ExecutionContext): OperationInfo {
  if (context.getType<GqlContextType>() === 'graphql') {
    const info = GqlExecutionContext.create(context).getInfo();
    return {
      transport: 'graphql',
      name: `${info.parentType.name}.${info.fieldName}`,
    };
  }
  const request = context.switchToHttp().getRequest<Request>();
  return {
    transport: 'rest',
    name: `${request.method} ${request.originalUrl}`,
  };
}
