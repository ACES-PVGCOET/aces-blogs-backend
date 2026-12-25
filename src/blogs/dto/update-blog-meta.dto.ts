import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

export class UpdateBlogMetaDto {
  @ApiPropertyOptional({ example: 'Building Scalable APIs with NestJS', description: 'Blog title (max 200 chars)' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({
    example: 'A deep dive into high-performance backend patterns with NestJS and PostgreSQL.',
    description: 'Brief blog excerpt (max 500 chars)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  excerpt?: string;

  @ApiPropertyOptional({
    example: 'https://res.cloudinary.com/test-cloud/image/upload/v1/thumbnail.png',
    description: 'Image URL for blog thumbnail (or null to clear)',
    nullable: true,
  })
  @IsOptional()
  @IsUrl({ require_protocol: true })
  thumbnailUrl?: string | null;

  @ApiPropertyOptional({ example: 'Technology', description: 'Category name (max 100 chars)' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @ApiPropertyOptional({ example: ['nestjs', 'typescript', 'backend'], description: 'List of tags (max 20 tags)' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  tags?: string[];
}
