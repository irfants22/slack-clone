import { applyDecorators, HttpStatus, Type } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiResponse,
  ApiResponseOptions,
  getSchemaPath,
} from '@nestjs/swagger';
import { PagingDto } from '../dtos/api-response.dto';

type Primitive = 'string' | 'boolean' | 'number';

interface Options {
  status?: number;
  model: Type<unknown> | Primitive;
  isArray?: boolean;
  paginated?: boolean;
  description?: string;
  headers?: ApiResponseOptions['headers'];
}

export function ApiSuccessResponse(options: Options) {
  const {
    status = HttpStatus.OK,
    model,
    isArray = false,
    paginated = false,
    description,
    headers,
  } = options;

  const itemSchema =
    typeof model === 'string'
      ? { type: model }
      : { $ref: getSchemaPath(model) };

  const extraModels: Type<unknown>[] = [PagingDto];
  if (typeof model !== 'string') extraModels.push(model);

  return applyDecorators(
    ApiExtraModels(...extraModels),
    ApiResponse({
      status,
      description,
      headers,
      schema: {
        type: 'object',
        required: paginated ? ['data', 'pagination'] : ['data'],
        properties: {
          data: isArray ? { type: 'array', items: itemSchema } : itemSchema,
          ...(paginated && { pagination: { $ref: getSchemaPath(PagingDto) } }),
        },
      },
    }),
  );
}
