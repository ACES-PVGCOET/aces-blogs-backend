import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { WriterApplicationStatus } from '../../generated/prisma/client.js';

export class ListWriterApplicationsQueryDto {
  @ApiPropertyOptional({ enum: WriterApplicationStatus })
  @IsOptional()
  @IsEnum(WriterApplicationStatus)
  status?: WriterApplicationStatus;

  @ApiPropertyOptional({ description: 'Search by applicant name, email, or topics' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}
