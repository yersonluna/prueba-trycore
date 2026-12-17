import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const messages =
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
        ? exceptionResponse.message
        : undefined;
    const detail = Array.isArray(messages)
      ? messages.join('; ')
      : typeof messages === 'string'
        ? messages
        : exception instanceof HttpException
          ? exception.message
          : 'Ocurrió un error inesperado';

    if (!(exception instanceof HttpException)) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json({
      type: 'https://tools.ietf.org/html/rfc9457',
      title: HttpStatus[status]
        .split('_')
        .map((word) => word[0] + word.slice(1).toLowerCase())
        .join(' '),
      status,
      detail,
      instance: request.originalUrl,
    });
  }
}
